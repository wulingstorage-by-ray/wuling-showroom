import React, { useState, useEffect, useRef } from "react";
import {
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  ArrowLeftRight,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  supabase,
  isSupabaseConfigured,
  INITIAL_CARS,
  INITIAL_BOOKINGS,
} from "./lib/supabaseClient";
import {
  detectRoleFromEmail,
  detectDivisionFromEmail,
} from "./lib/roleUtils";
import WelcomePage from "./components/WelcomePage";
import DashboardPage from "./components/DashboardPage";
import AdminPage from "./components/AdminPage";
import UserPage from "./components/UserPage";
import EmployeePage from "./components/EmployeePage";
import WulingLogo from "./components/WulingLogo";
import { AppBootSkeleton } from "./components/Skeletons";

export default function App() {
  const [activePage, setActivePage] = useState("welcome");
  const [cars, setCars] = useState(INITIAL_CARS);
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
  const [currentUser, setCurrentUser] = useState(null);
  const [adminPreviewDivision, setAdminPreviewDivision] = useState(null);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);
  const [isAppLoading, setIsAppLoading] = useState(isSupabaseConfigured);
  const [isAuthSubmitting, setIsAuthSubmitting] = useState(false);
  const [stockSyncTick, setStockSyncTick] = useState(0);
  const [toast, setToast] = useState(null);

  const skipAuthEventsRef = useRef(false);
  const currentUserRef = useRef(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    currentUserRef.current = currentUser;
  }, [currentUser]);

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
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 4000);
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

  const hydrateSessionUser = async (sessionUser) => {
    if (!sessionUser) return null;

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", sessionUser.id)
      .maybeSingle();

    const email = sessionUser.email || "";
    const role = profile?.role || detectRoleFromEmail(email);
    const division = profile?.division || detectDivisionFromEmail(email);
    const workEmail =
      profile?.work_email ||
      (role !== "user" && detectDivisionFromEmail(email) ? email : "");
    const name =
      profile?.full_name ||
      sessionUser.user_metadata?.full_name ||
      sessionUser.user_metadata?.name ||
      email.split("@")[0];

    const userObj = {
      id: sessionUser.id,
      name,
      email,
      workEmail,
      division,
      role,
    };

    setCurrentUser(userObj);
    const targetPage =
      role === "admin" ? "admin" : role === "karyawan" ? "karyawan" : "user";
    setActivePage(targetPage);
    return userObj;
  };

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    const initAppData = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (session?.user) {
          await hydrateSessionUser(session.user);
        }

        await fetchSharedData();
      } catch (err) {
        console.error("Supabase init error:", err);
      } finally {
        setIsAppLoading(false);
      }
    };

    initAppData();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (skipAuthEventsRef.current) return;

      if (event === "SIGNED_IN" && session?.user) {
        if (currentUserRef.current?.id === session.user.id) return;
        await hydrateSessionUser(session.user);
        await fetchSharedData();
      } else if (event === "SIGNED_OUT") {
        setCurrentUser(null);
        setAdminPreviewDivision(null);
        setBookings([]);
        setActivePage("welcome");
      }
    });

    return () => subscription.unsubscribe();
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

    const registeredEmail = authForm.email.trim();
    const assignedRole = detectRoleFromEmail(registeredEmail);
    const assignedDivision = detectDivisionFromEmail(registeredEmail);
    setIsAuthSubmitting(true);

    try {
      if (isSupabaseConfigured) {
        skipAuthEventsRef.current = true;
        const { data, error } = await supabase.auth.signUp({
          email: registeredEmail,
          password: authForm.password,
          options: {
            data: {
              full_name: authForm.fullName.trim(),
              role: assignedRole,
            },
          },
        });

        if (error) {
          showToast("Gagal daftar: " + error.message, "error");
          return;
        }

        if (data?.user && data?.session) {
          const { error: profileError } = await supabase
            .from("profiles")
            .upsert({
              id: data.user.id,
              full_name: authForm.fullName.trim(),
              email: registeredEmail,
              role: assignedRole,
              division: assignedDivision,
              work_email: assignedRole !== "user" ? registeredEmail : null,
            });
          if (profileError) {
            console.error("Error simpan profile:", profileError);
          }

          await supabase.auth.signOut();
        }
      }

      setCurrentUser(null);
      setAuthForm({ fullName: "", email: registeredEmail, password: "" });
      setShowPassword(false);
      showToast("Registrasi berhasil! Silakan login dengan akun Anda.");
      setActivePage("login");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      skipAuthEventsRef.current = false;
      setIsAuthSubmitting(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!authForm.email || !authForm.password) {
      showToast("Masukkan email dan password kamu!", "error");
      return;
    }

    let resolvedRole = detectRoleFromEmail(authForm.email);
    let resolvedDivision = detectDivisionFromEmail(authForm.email);
    let resolvedWorkEmail = resolvedRole !== "user" ? authForm.email : "";
    let resolvedName = authForm.email.split("@")[0];
    let resolvedId = null;
    setIsAuthSubmitting(true);

    try {
      if (isSupabaseConfigured) {
        skipAuthEventsRef.current = true;
        const { data, error } = await supabase.auth.signInWithPassword({
          email: authForm.email,
          password: authForm.password,
        });

        if (error) {
          showToast("Login gagal: " + error.message, "error");
          return;
        }

        if (data?.user) {
          resolvedId = data.user.id;
          const { data: profile } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", data.user.id)
            .maybeSingle();

          if (profile) {
            resolvedRole = profile.role || resolvedRole;
            resolvedDivision = profile.division || resolvedDivision;
            resolvedWorkEmail = profile.work_email || resolvedWorkEmail;
            resolvedName = profile.full_name || resolvedName;
          }
          await fetchSharedData();
        }
      }

      const userObj = {
        id: resolvedId,
        name: resolvedName,
        email: authForm.email,
        workEmail: resolvedWorkEmail,
        division: resolvedDivision,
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
    } finally {
      skipAuthEventsRef.current = false;
      setIsAuthSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (!isSupabaseConfigured) {
      showToast(
        "Supabase belum terkonfigurasi untuk Google OAuth.",
        "error",
      );
      return;
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin,
      },
    });

    if (error) {
      showToast("Gagal login Google: " + error.message, "error");
    }
  };

  const handleRedeemToken = async (tokenCode) => {
    if (!isSupabaseConfigured) {
      showToast("Promo Sale Code belum tersedia saat ini.", "error");
      return false;
    }

    const { data, error } = await supabase.rpc("redeem_role_token", {
      p_token: tokenCode,
    });

    if (error) {
      showToast(
        "Promo Sale Code tidak ditemukan atau tidak berlaku untuk akun ini.",
        "error",
      );
      return false;
    }

    if (data) {
      setCurrentUser((prev) => ({
        ...prev,
        role: data.role,
        division: data.division,
        workEmail: data.work_email,
        name: prev?.name || data.employee_name,
      }));
      await fetchSharedData();
      showToast(
        `Akun berhasil di-switch ke ${data.division} (${data.work_email})!`,
      );
      setActivePage(data.role === "admin" ? "admin" : "karyawan");
      return true;
    }
    return false;
  };

  const handleSwitchPreviewRole = (targetRole, previewDivision = "") => {
    setAdminPreviewDivision(previewDivision || targetRole);
    setActivePage(targetRole);
    showToast(`Mode Preview: melihat tampilan ${targetRole}.`);
  };

  const handleLogout = async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
      setBookings([]);
    }
    setCurrentUser(null);
    setAdminPreviewDivision(null);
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
    setStockSyncTick((v) => v + 1);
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
    if (!targetCar || delta === 0) return;
    const nextStock = Number(targetCar.stock || 0) + delta;
    if (nextStock < 0) {
      showToast(
        `Stok mobil tidak mencukupi. Tersedia: ${targetCar.stock} unit.`,
        "error",
      );
      return;
    }

    let finalStock = nextStock;

    if (isSupabaseConfigured) {
      const { data, error } = await supabase.rpc("adjust_inventory_stock", {
        p_item_type: "Mobil",
        p_item_id: id,
        p_delta: delta,
        p_note:
          delta > 0 ? "Penambahan stok manual" : "Pengurangan stok unit",
      });

      if (error) {
        showToast("Gagal memperbarui stok mobil: " + error.message, "error");
        return;
      }
      if (data?.new_stock !== undefined && data?.new_stock !== null) {
        finalStock = data.new_stock;
      }
    }

    setCars(cars.map((c) => (c.id === id ? { ...c, stock: finalStock } : c)));
    setStockSyncTick((v) => v + 1);
  };

  const handleDeleteCar = async (id) => {
    if (!window.confirm("Hapus unit mobil ini dari daftar showroom?")) return;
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
          <WulingLogo className="h-5 sm:h-6 w-auto object-contain shrink-0" />
        </div>

        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            {mode === "login" ? "Masuk ke Akun" : "Buat Akun Baru"}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {mode === "login"
              ? "Masukkan email dan password terdaftar atau gunakan akun Google Anda."
              : "Lengkapi data di bawah ini untuk membuat akun Wuling Motors."}
          </p>
        </div>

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

          <p className="text-[11px] text-slate-500 leading-relaxed">
            Dengan {mode === "login" ? "masuk" : "mendaftar"}, Anda menyetujui{" "}
            <button
              type="button"
              onClick={() => setIsPrivacyModalOpen(true)}
              className="text-red-600 font-semibold underline hover:text-red-700"
            >
              Kebijakan Privasi
            </button>{" "}
            layanan Wuling Motors Jakarta Timur.
          </p>

          <button
            type="submit"
            disabled={isAuthSubmitting}
            className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-semibold text-sm transition"
          >
            {isAuthSubmitting
              ? "Memproses..."
              : mode === "login"
                ? "Login"
                : "Daftar Sekarang"}
          </button>
        </form>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-slate-200" />
          <span className="shrink mx-3 text-[11px] font-medium text-slate-400">
            atau
          </span>
          <div className="flex-grow border-t border-slate-200" />
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-stone-50 border border-slate-300 text-slate-800 font-semibold text-xs flex items-center justify-center gap-2.5 transition"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.3 0 6.08-1.09 8.11-2.96l-3.88-3.05c-1.08.72-2.46 1.16-4.23 1.16-3.25 0-6.01-2.19-7-5.15H1.01v3.14C3.05 21.2 7.21 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5 14c-.25-.72-.39-1.49-.39-2.28s.14-1.56.39-2.28V6.3H1.01C.37 7.57 0 9.01 0 11.72c0 2.71.37 4.15 1.01 5.42L5 14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.8 1.01 6.86L5 9.99c.99-2.96 3.75-5.24 7-5.24Z"
            />
          </svg>
          <span>Masuk dengan Akun Google</span>
        </button>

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

  if (isAppLoading) {
    return <AppBootSkeleton />;
  }

  return (
    <div className="font-sans antialiased selection:bg-red-600 selection:text-white">
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg text-xs font-semibold flex items-center gap-2 text-white animate-enter ${
            toast.type === "error" ? "bg-red-600" : "bg-slate-900"
          }`}
        >
          {toast.type === "error" ? (
            <AlertCircle className="w-4 h-4 text-red-100 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {currentUser?.role === "admin" && activePage !== "admin" && activePage !== "welcome" && activePage !== "dashboard" && (
        <div className="bg-slate-900 text-white px-4 py-2 text-xs flex items-center justify-center gap-3 sticky top-0 z-40">
          <span>
            Mode Preview Admin ({adminPreviewDivision || activePage})
          </span>
          <button
            type="button"
            onClick={() => {
              setAdminPreviewDivision(null);
              setActivePage("admin");
            }}
            className="px-3 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold inline-flex items-center gap-1.5 transition"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>Kembali ke Panel Admin</span>
          </button>
        </div>
      )}

      <div key={activePage} className="animate-enter">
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
            onRedeemToken={handleRedeemToken}
            onRefreshCatalog={fetchSharedData}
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
            onSwitchPreviewRole={handleSwitchPreviewRole}
            stockSyncTick={stockSyncTick}
            showToast={showToast}
          />
        )}
      </div>

      {isPrivacyModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto border border-slate-200 shadow-xl animate-modal">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">
                    Kebijakan Privasi
                  </h3>
                  <span className="text-[11px] text-slate-500 block">
                    Wuling Motors Jakarta Timur
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPrivacyModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs text-slate-600 leading-relaxed">
              <div>
                <h4 className="font-bold text-slate-900 mb-1">
                  1. Data yang Kami Kumpulkan
                </h4>
                <p>
                  Kami mengumpulkan informasi akun dasar seperti nama lengkap,
                  alamat email (termasuk melalui login Google OAuth), serta
                  nomor WhatsApp/telepon saat Anda mengajukan jadwal Test Drive
                  atau permintaan produk showroom.
                </p>
              </div>
              <div>
                <h4 className="font-bold text-slate-900 mb-1">
                  2. Tujuan Penggunaan Data
                </h4>
                <p>
                  Data digunakan semata-mata untuk autentikasi akun, konfirmasi
                  jadwal Test Drive, pemrosesan pengajuan unit mobil maupun
                  sparepart, serta pengelolaan hak akses internal showroom.
                </p>
              </div>
              <div>
                <h4 className="font-bold text-slate-900 mb-1">
                  3. Keamanan & Penyimpanan
                </h4>
                <p>
                  Seluruh data autentikasi dan transaksi disimpan secara
                  terenkripsi dengan pembatasan akses berbasis peran (Row Level
                  Security). Kami tidak pernah menjual atau membagikan data
                  pribadi Anda kepada pihak ketiga di luar kebutuhan layanan
                  resmi showroom.
                </p>
              </div>
              <div>
                <h4 className="font-bold text-slate-900 mb-1">
                  4. Hak Pengguna
                </h4>
                <p>
                  Anda dapat memperbarui profil atau menghubungi Admin cabang
                  Jakarta Timur kapan saja untuk permintaan penghapusan data
                  akun Anda.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsPrivacyModalOpen(false)}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-red-600 text-white font-semibold transition"
              >
                Saya Mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
  