import React, { useState, useEffect } from "react";
import { CheckCircle2, Eye, EyeOff } from "lucide-react";
import {
  supabase,
  isSupabaseConfigured,
  INITIAL_CARS,
  INITIAL_BOOKINGS,
} from "./lib/supabaseClient";
import WelcomePage from "./components/WelcomePage";
import DashboardPage from "./components/DashboardPage";
import AdminPage from "./components/AdminPage";
import UserPage from "./components/UserPage";
import EmployeePage from "./components/EmployeePage";
import WulingLogo from "./components/WulingLogo";

// Helper penentu role otomatis berdasarkan domain email
function detectRoleFromEmail(email) {
  const lower = email.trim().toLowerCase();
  if (lower.endsWith("@admin.wuling.id") || lower.endsWith("@admin.com")) {
    return "admin";
  }
  if (
    lower.endsWith("@karyawan.wuling.id") ||
    lower.endsWith("@karyawan.com")
  ) {
    return "karyawan";
  }
  return "user";
}

export default function App() {
  const [activePage, setActivePage] = useState("welcome");
  const [cars, setCars] = useState(INITIAL_CARS);
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
  const [currentUser, setCurrentUser] = useState(null);
  const [toast, setToast] = useState(null);

  const [authForm, setAuthForm] = useState({
    fullName: "",
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);

  const [newCarForm, setNewCarForm] = useState({
    name: "",
    category: "Electric Vehicle",
    price: "",
    range_or_engine: "",
    transmission: "Automatic EV",
    seats: "5 Penumpang",
    stock: 5,
    badge: "Unit Baru",
    image:
      "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=1000&q=80",
    description: "",
  });

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchSharedData = async () => {
    if (!isSupabaseConfigured) return;
    try {
      const { data: carsData, error: carsError } = await supabase
        .from("cars")
        .select("*")
        .order("id", { ascending: true });
      if (!carsError && carsData) {
        setCars(carsData);
      }

      const { data: bookingsData, error: bookingsError } = await supabase
        .from("bookings")
        .select("*")
        .order("id", { ascending: false });
      if (!bookingsError && bookingsData) {
        setBookings(bookingsData);
      }
    } catch (err) {
      console.error("Supabase fetch error:", err);
    }
  };

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    const initAppData = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (session?.user) {
          const { data: profile } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", session.user.id)
            .maybeSingle();

          const role =
            profile?.role || detectRoleFromEmail(session.user.email || "");
          const name =
            profile?.full_name ||
            session.user.user_metadata?.full_name ||
            session.user.email.split("@")[0];

          setCurrentUser({
            name,
            email: session.user.email,
            role,
          });

          const targetPage =
            role === "admin"
              ? "admin"
              : role === "karyawan"
                ? "karyawan"
                : "user";
          setActivePage(targetPage);
        }

        await fetchSharedData();
      } catch (err) {
        console.error("Supabase init error:", err);
      }
    };

    initAppData();
  }, []);

  const navigateTo = (page) => {
    if (page === "dashboard" && currentUser) {
      const rolePage =
        currentUser.role === "admin"
          ? "admin"
          : currentUser.role === "karyawan"
            ? "karyawan"
            : "user";
      setActivePage(rolePage);
    } else {
      setActivePage(page);
    }
    setShowPassword(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!authForm.fullName || !authForm.email || !authForm.password) {
      showToast("Mohon lengkapi semua kolom pendaftaran!", "error");
      return;
    }

    const assignedRole = detectRoleFromEmail(authForm.email);

    if (isSupabaseConfigured) {
      const { data, error } = await supabase.auth.signUp({
        email: authForm.email,
        password: authForm.password,
        options: {
          data: {
            full_name: authForm.fullName,
            role: assignedRole,
          },
        },
      });

      if (error) {
        showToast("Gagal daftar: " + error.message, "error");
        return;
      }

      if (data?.user && !data?.session) {
        setAuthForm({ fullName: "", email: "", password: "" });
        showToast(
          "Pendaftaran berhasil! Cek email Anda untuk verifikasi sebelum login.",
        );
        setActivePage("login");
        return;
      }

      if (data?.user && data?.session) {
        const { error: profileError } = await supabase.from("profiles").upsert({
          id: data.user.id,
          full_name: authForm.fullName,
          email: authForm.email,
          role: assignedRole,
        });
        if (profileError) {
          console.error("Error simpan profile:", profileError);
        }
        await fetchSharedData();
      }
    }

    const userObj = {
      name: authForm.fullName,
      email: authForm.email,
      role: assignedRole,
    };
    setCurrentUser(userObj);
    setAuthForm({ fullName: "", email: "", password: "" });

    const roleLabel =
      assignedRole === "admin"
        ? "Admin Showroom"
        : assignedRole === "karyawan"
          ? "Karyawan"
          : "Customer";
    showToast(`Registrasi berhasil sebagai ${roleLabel}!`);

    const targetPage =
      assignedRole === "admin"
        ? "admin"
        : assignedRole === "karyawan"
          ? "karyawan"
          : "user";
    setActivePage(targetPage);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!authForm.email || !authForm.password) {
      showToast("Masukkan email dan password kamu!", "error");
      return;
    }

    let resolvedRole = detectRoleFromEmail(authForm.email);
    let resolvedName = authForm.email.split("@")[0];

    if (isSupabaseConfigured) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: authForm.email,
        password: authForm.password,
      });

      if (error) {
        showToast("Login gagal: " + error.message, "error");
        return;
      }

      if (data?.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", data.user.id)
          .maybeSingle();

        if (profile) {
          resolvedRole = profile.role || resolvedRole;
          resolvedName = profile.full_name || resolvedName;
        }
        await fetchSharedData();
      }
    }

    const userObj = {
      name: resolvedName,
      email: authForm.email,
      role: resolvedRole,
    };
    setCurrentUser(userObj);
    setAuthForm({ fullName: "", email: "", password: "" });
    showToast(`Login berhasil! Selamat datang, ${resolvedName}.`);

    const targetPage =
      resolvedRole === "admin"
        ? "admin"
        : resolvedRole === "karyawan"
          ? "karyawan"
          : "user";
    setActivePage(targetPage);
  };

  const handleLogout = async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
      setBookings([]);
    }
    setCurrentUser(null);
    showToast("Kamu telah keluar dari akun.");
    setActivePage("welcome");
  };

  const handleCreateBooking = async ({
    car_name,
    phone,
    booking_date,
    booking_time,
  }) => {
    const newBooking = {
      id: Date.now(),
      customer_name: currentUser?.name || "Pelanggan Wuling",
      customer_email: currentUser?.email || "guest@wuling.id",
      phone,
      car_name,
      booking_date,
      booking_time,
      status: "Pending",
    };

    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from("bookings")
        .insert([
          {
            customer_name: newBooking.customer_name,
            customer_email: newBooking.customer_email,
            phone: newBooking.phone,
            car_name: newBooking.car_name,
            booking_date: newBooking.booking_date,
            booking_time: newBooking.booking_time,
            status: "Pending",
          },
        ])
        .select();

      if (error) {
        showToast("Gagal mengajukan Test Drive: " + error.message, "error");
        return;
      }
      if (data && data.length > 0) {
        newBooking.id = data[0].id;
      }
    }

    setBookings([newBooking, ...bookings]);
    showToast(`Jadwal Test Drive ${newBooking.car_name} berhasil diajukan!`);
  };

  const handleAddCar = async (e) => {
    e.preventDefault();
    if (!newCarForm.name || !newCarForm.price) {
      showToast("Nama mobil dan harga wajib diisi!", "error");
      return;
    }

    const carToAdd = {
      ...newCarForm,
      id: Date.now(),
      price: Number(newCarForm.price),
      stock: Number(newCarForm.stock),
    };

    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from("cars")
        .insert([
          {
            name: carToAdd.name,
            category: carToAdd.category,
            price: carToAdd.price,
            range_or_engine: carToAdd.range_or_engine,
            transmission: carToAdd.transmission,
            seats: carToAdd.seats,
            stock: carToAdd.stock,
            badge: carToAdd.badge,
            image: carToAdd.image,
            description: carToAdd.description,
          },
        ])
        .select();

      if (error) {
        showToast("Gagal menambahkan mobil: " + error.message, "error");
        return;
      }
      if (data && data.length > 0) {
        carToAdd.id = data[0].id;
      }

      // Catat ke riwayat barang masuk
      if (carToAdd.stock > 0) {
        await supabase.from("stock_transactions").insert([
          {
            item_type: "Mobil",
            item_code: `MBL-${carToAdd.id}`,
            item_name: carToAdd.name,
            transaction_type: "Masuk",
            quantity: carToAdd.stock,
            note: "Penambahan unit mobil baru",
          },
        ]);
      }
    }

    setCars([carToAdd, ...cars]);
    setNewCarForm({
      name: "",
      category: "Electric Vehicle",
      price: "",
      range_or_engine: "",
      transmission: "Automatic EV",
      seats: "5 Penumpang",
      stock: 5,
      badge: "Unit Baru",
      image:
        "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=1000&q=80",
      description: "",
    });
    showToast("Unit mobil baru berhasil ditambahkan ke showroom!");
  };

  const handleUpdateCarStock = async (id, delta) => {
    const targetCar = cars.find((c) => c.id === id);
    if (!targetCar) return;
    const updatedStock = Math.max(0, Number(targetCar.stock || 0) + delta);

    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from("cars")
        .update({ stock: updatedStock })
        .eq("id", id);

      if (error) {
        showToast("Gagal memperbarui stok mobil: " + error.message, "error");
        return;
      }

      if (delta !== 0) {
        await supabase.from("stock_transactions").insert([
          {
            item_type: "Mobil",
            item_code: `MBL-${targetCar.id}`,
            item_name: targetCar.name,
            transaction_type: delta > 0 ? "Masuk" : "Keluar",
            quantity: Math.abs(delta),
            note:
              delta > 0 ? "Penambahan stok manual" : "Pengurangan stok unit",
          },
        ]);
      }
    }

    setCars(cars.map((c) => (c.id === id ? { ...c, stock: updatedStock } : c)));
  };

  const handleDeleteCar = async (id) => {
    if (isSupabaseConfigured) {
      const { error } = await supabase.from("cars").delete().eq("id", id);
      if (error) {
        showToast("Gagal menghapus mobil: " + error.message, "error");
        return;
      }
    }
    setCars(cars.filter((c) => c.id !== id));
    showToast("Unit mobil dihapus dari daftar.");
  };

  const handleUpdateBookingStatus = async (id, newStatus) => {
    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from("bookings")
        .update({ status: newStatus })
        .eq("id", id);
      if (error) {
        showToast("Gagal memperbarui status booking: " + error.message, "error");
        return;
      }
    }
    setBookings(
      bookings.map((b) => (b.id === id ? { ...b, status: newStatus } : b)),
    );
    showToast(`Status booking diubah menjadi ${newStatus}.`);
  };

  const renderAuthPage = (mode) => (
    <div className="min-h-screen bg-stone-50 text-slate-800 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigateTo("welcome")}
            className="text-xs font-medium text-slate-500 hover:text-slate-900"
          >
            ← Kembali ke Welcome
          </button>
          <div className="w-10 h-9 rounded-lg bg-red-50 border border-red-100 flex items-center justify-center shrink-0">
            <WulingLogo className="w-7 h-4" />
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            {mode === "login" ? "Masuk ke Akun" : "Buat Akun Baru"}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {mode === "login"
              ? "Masukkan email dan password terdaftar untuk melanjutkan."
              : "Sistem otomatis mengenali peran akun Anda dari domain email."}
          </p>
        </div>

        {mode === "register" && (
          <div className="p-3.5 rounded-xl bg-stone-50 border border-slate-200 text-[11px] text-slate-600 space-y-1">
            <div className="font-bold text-slate-800">
              Ketentuan Domain Email Registrasi:
            </div>
            <div>
              • <strong>Customer:</strong> Email umum (<code>@gmail.com</code>,
              dll.)
            </div>
            <div>
              • <strong>Karyawan:</strong> Akhiran{" "}
              <code className="text-red-600 font-semibold">
                @karyawan.wuling.id
              </code>
            </div>
            <div>
              • <strong>Admin:</strong> Akhiran{" "}
              <code className="text-red-600 font-semibold">
                @admin.wuling.id
              </code>
            </div>
          </div>
        )}

        <form
          onSubmit={mode === "login" ? handleLogin : handleRegister}
          className="space-y-4"
        >
          {mode === "register" && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Nama Lengkap
              </label>
              <input
                type="text"
                required
                placeholder="Nama lengkap Anda"
                value={authForm.fullName}
                onChange={(e) =>
                  setAuthForm({ ...authForm, fullName: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-slate-300 text-sm focus:outline-none focus:border-red-600 focus:bg-white"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Alamat Email
            </label>
            <input
              type="email"
              required
              placeholder="nama@gmail.com"
              value={authForm.email}
              onChange={(e) =>
                setAuthForm({ ...authForm, email: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-slate-300 text-sm focus:outline-none focus:border-red-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                placeholder="Minimal 6 karakter"
                value={authForm.password}
                onChange={(e) =>
                  setAuthForm({ ...authForm, password: e.target.value })
                }
                className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-stone-50 border border-slate-300 text-sm focus:outline-none focus:border-red-600 focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition"
                title={showPassword ? "Sembunyikan password" : "Lihat password"}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm transition"
          >
            {mode === "login" ? "Login" : "Daftar Sekarang"}
          </button>
        </form>

        <div className="text-center text-xs text-slate-500">
          {mode === "login" ? (
            <>
              Belum punya akun?{" "}
              <button
                onClick={() => navigateTo("register")}
                className="text-red-600 font-semibold hover:underline"
              >
                Register di sini
              </button>
            </>
          ) : (
            <>
              Sudah punya akun?{" "}
              <button
                onClick={() => navigateTo("login")}
                className="text-red-600 font-semibold hover:underline"
              >
                Login di sini
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="font-sans antialiased selection:bg-red-600 selection:text-white">
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg text-xs font-semibold flex items-center gap-2 text-white ${
            toast.type === "error" ? "bg-red-600" : "bg-slate-900"
          }`}
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}

      {activePage === "welcome" && (
        <WelcomePage
          cars={cars}
          currentUser={currentUser}
          navigateTo={navigateTo}
          handleLogout={handleLogout}
        />
      )}
      {activePage === "dashboard" && (
        <DashboardPage cars={cars} navigateTo={navigateTo} />
      )}
      {activePage === "login" && renderAuthPage("login")}
      {activePage === "register" && renderAuthPage("register")}
      {activePage === "user" && (
        <UserPage
          cars={cars}
          bookings={bookings}
          currentUser={currentUser}
          handleLogout={handleLogout}
          onCreateBooking={handleCreateBooking}
          showToast={showToast}
        />
      )}
      {activePage === "karyawan" && (
        <EmployeePage
          currentUser={currentUser}
          handleLogout={handleLogout}
          showToast={showToast}
        />
      )}
      {activePage === "admin" && (
        <AdminPage
          cars={cars}
          setCars={setCars}
          bookings={bookings}
          currentUser={currentUser}
          handleLogout={handleLogout}
          handleAddCar={handleAddCar}
          handleDeleteCar={handleDeleteCar}
          handleUpdateBookingStatus={handleUpdateBookingStatus}
          newCarForm={newCarForm}
          setNewCarForm={setNewCarForm}
          onUpdateCarStock={handleUpdateCarStock}
          showToast={showToast}
        />
      )}
    </div>
  );
}
  