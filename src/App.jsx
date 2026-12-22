import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  supabase,
  isSupabaseConfigured,
  INITIAL_CARS,
  INITIAL_BOOKINGS,
} from "./lib/supabaseClient";
import { detectRoleFromEmail } from "./lib/roleUtils";
import { INITIAL_CONTACTS, normalizeContact } from "./lib/contactsData";
import {
  INITIAL_TEST_DRIVE_LOCATIONS,
  INITIAL_VOUCHERS,
  TEST_DRIVE_LOCATIONS_STORAGE_KEY,
  TEST_DRIVE_LOCATIONS_EVENT,
  VOUCHERS_STORAGE_KEY,
  VOUCHERS_EVENT,
  normalizeTestDriveLocation,
  normalizeVoucher,
  loadLocalList,
  saveLocalList,
  saveVoucherImageForCode,
} from "./lib/serviceVoucherData";
import WelcomePage from "./components/WelcomePage";
import DashboardPage from "./components/DashboardPage";
import AdminPage from "./components/AdminPage";
import UserPage from "./components/UserPage";
import FilmIntroOverlay from "./components/FilmIntroOverlay";
import WulingLogo from "./components/WulingLogo";
import ModalPortal from "./components/ModalPortal";
import { AppBootSkeleton } from "./components/Skeletons";

export default function App() {
  const [activePage, setActivePage] = useState("welcome");
  const [showFilmIntro, setShowFilmIntro] = useState(() => {
    try {
      return sessionStorage.getItem("wuling_intro_seen_v1") !== "1";
    } catch {
      return true;
    }
  });
  const [cars, setCars] = useState(INITIAL_CARS);
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
  const [contacts, setContacts] = useState(() => {
    try {
      const saved = localStorage.getItem("wuling_showroom_contacts");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map(normalizeContact);
        }
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_CONTACTS.map(normalizeContact);
  });
  const [testDriveLocations, setTestDriveLocations] = useState(() => {
    const saved = loadLocalList(
      TEST_DRIVE_LOCATIONS_STORAGE_KEY,
      INITIAL_TEST_DRIVE_LOCATIONS,
    );
    return (saved.length > 0 ? saved : INITIAL_TEST_DRIVE_LOCATIONS).map(
      normalizeTestDriveLocation,
    );
  });
  const [vouchers, setVouchers] = useState(() => {
    const saved = loadLocalList(VOUCHERS_STORAGE_KEY, INITIAL_VOUCHERS);
    return (saved.length > 0 ? saved : INITIAL_VOUCHERS).map(normalizeVoucher);
  });
  const [currentUser, setCurrentUser] = useState(null);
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
    transmission: "",
    seats: "",
    stock: "",
    badge: "",
    image: "",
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

      const { data: contactsData, error: contactsError } = await supabase
        .from("showroom_contacts")
        .select("*")
        .order("id", { ascending: true });
      if (!contactsError && Array.isArray(contactsData) && contactsData.length > 0) {
        const normalized = contactsData.map(normalizeContact);
        setContacts(normalized);
        try {
          localStorage.setItem(
            "wuling_showroom_contacts",
            JSON.stringify(normalized),
          );
        } catch {
          // ignore
        }
      }

      const [locRes, vchRes] = await Promise.all([
        supabase
          .from("test_drive_locations")
          .select("*")
          .order("id", { ascending: true }),
        supabase.from("vouchers").select("*").order("id", { ascending: true }),
      ]);
      if (!locRes.error && Array.isArray(locRes.data) && locRes.data.length > 0) {
        const normLocs = locRes.data.map(normalizeTestDriveLocation);
        setTestDriveLocations(normLocs);
        saveLocalList(
          TEST_DRIVE_LOCATIONS_STORAGE_KEY,
          TEST_DRIVE_LOCATIONS_EVENT,
          normLocs,
        );
      }
      if (!vchRes.error && Array.isArray(vchRes.data) && vchRes.data.length > 0) {
        const normVouchers = vchRes.data.map(normalizeVoucher);
        setVouchers(normVouchers);
        saveLocalList(VOUCHERS_STORAGE_KEY, VOUCHERS_EVENT, normVouchers);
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
    const emailRole = detectRoleFromEmail(email);
    const role = profile?.role === "admin" || emailRole === "admin" ? "admin" : "user";
    const name =
      profile?.full_name ||
      sessionUser.user_metadata?.full_name ||
      sessionUser.user_metadata?.name ||
      email.split("@")[0];

    const userObj = {
      id: sessionUser.id,
      name,
      email,
      role,
    };

    setCurrentUser(userObj);
    const targetPage = role === "admin" ? "admin" : "user";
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
        setBookings([]);
        setActivePage("welcome");
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const navigateTo = (page) => {
    if (page === "dashboard" && currentUser) {
      const rolePage = currentUser.role === "admin" ? "admin" : "user";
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
            resolvedRole =
              profile.role === "admin" || resolvedRole === "admin"
                ? "admin"
                : "user";
            resolvedName = profile.full_name || resolvedName;
          }
          await fetchSharedData();
        }
      }

      const userObj = {
        id: resolvedId,
        name: resolvedName,
        email: authForm.email,
        role: resolvedRole,
      };
      setCurrentUser(userObj);
      setAuthForm({ fullName: "", email: "", password: "" });
      showToast(`Login berhasil! Selamat datang, ${resolvedName}.`);

      const targetPage = resolvedRole === "admin" ? "admin" : "user";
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
    test_location = "",
  }) => {
    const newBooking = {
      id: Date.now(),
      customer_name: currentUser?.name || "Pelanggan Wuling",
      customer_email: currentUser?.email || "guest@wuling.id",
      phone,
      car_name,
      booking_date,
      booking_time,
      test_location,
      status: "Pending",
    };

    if (isSupabaseConfigured) {
      const insertPayload = {
        customer_name: newBooking.customer_name,
        customer_email: newBooking.customer_email,
        phone: newBooking.phone,
        car_name: newBooking.car_name,
        booking_date: newBooking.booking_date,
        booking_time: newBooking.booking_time,
        test_location: newBooking.test_location,
        status: "Pending",
      };

      let { data, error } = await supabase
        .from("bookings")
        .insert([insertPayload])
        .select();

      if (error && String(error.message || "").includes("test_location")) {
        const { test_location: _omit, ...legacyPayload } = insertPayload;
        const retry = await supabase
          .from("bookings")
          .insert([legacyPayload])
          .select();
        data = retry.data;
        error = retry.error;
      }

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
    e?.preventDefault?.();
    if (!newCarForm.name || !newCarForm.price) {
      showToast("Nama mobil dan harga wajib diisi!", "error");
      return false;
    }

    const carToAdd = {
      ...newCarForm,
      id: Date.now(),
      price: Number(newCarForm.price),
      stock: Math.max(0, Number(newCarForm.stock || 0)),
      image:
        newCarForm.image?.trim() ||
        "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=1000&q=80",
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
        return false;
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
      transmission: "",
      seats: "",
      stock: "",
      badge: "",
      image: "",
      description: "",
    });
    showToast("Unit mobil baru berhasil ditambahkan ke showroom!");
    return true;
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

  const persistContactsLocal = (nextContacts) => {
    try {
      localStorage.setItem(
        "wuling_showroom_contacts",
        JSON.stringify(nextContacts),
      );
    } catch {
      // ignore
    }
  };

  const handleAddContact = async (contactForm) => {
    const payload = {
      name: contactForm.name,
      role: contactForm.role,
      hours: contactForm.hours,
      phone_display: contactForm.phone_display,
      wa_number: contactForm.wa_number,
      photo_url: contactForm.photo_url || "",
      note: contactForm.note || "",
      default_message: contactForm.default_message || "",
    };

    let created = normalizeContact({ id: Date.now(), ...payload });

    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from("showroom_contacts")
        .insert([payload])
        .select()
        .single();
      if (!error && data) {
        created = normalizeContact(data);
      }
    }

    const next = [...contacts, created];
    setContacts(next);
    persistContactsLocal(next);
    showToast(`Contact "${created.name}" berhasil ditambahkan!`);
    return true;
  };

  const handleUpdateContact = async (contactForm) => {
    const updated = normalizeContact(contactForm);

    if (isSupabaseConfigured && typeof updated.id === "number") {
      await supabase
        .from("showroom_contacts")
        .update({
          name: updated.name,
          role: updated.role,
          hours: updated.hours,
          phone_display: updated.phone_display,
          wa_number: updated.wa_number,
          photo_url: updated.photo_url,
          note: updated.note,
          default_message: updated.default_message,
        })
        .eq("id", updated.id);
    }

    const next = contacts.map((c) =>
      String(c.id) === String(updated.id) ? updated : c,
    );
    setContacts(next);
    persistContactsLocal(next);
    showToast(`Contact "${updated.name}" berhasil diperbarui!`);
    return true;
  };

  const handleDeleteContact = async (id) => {
    if (isSupabaseConfigured && typeof id === "number") {
      await supabase.from("showroom_contacts").delete().eq("id", id);
    }

    const next = contacts.filter((c) => String(c.id) !== String(id));
    setContacts(next);
    persistContactsLocal(next);
    showToast("Contact person berhasil dihapus.");
  };

  // CRUD Lokasi Test Drive (diatur di Dashboard Admin)
  const handleAddTestLocation = async (locForm) => {
    const payload = {
      name: locForm.name,
      address: locForm.address || "",
      hours: locForm.hours || "08:30 - 17:00 WIB",
      note: locForm.note || "",
      is_active: locForm.is_active !== false,
    };
    let created = normalizeTestDriveLocation({ id: Date.now(), ...payload });
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from("test_drive_locations")
        .insert([payload])
        .select()
        .single();
      if (!error && data) {
        created = normalizeTestDriveLocation(data);
      }
    }
    const next = [...testDriveLocations, created];
    setTestDriveLocations(next);
    saveLocalList(
      TEST_DRIVE_LOCATIONS_STORAGE_KEY,
      TEST_DRIVE_LOCATIONS_EVENT,
      next,
    );
    showToast(`Lokasi Test Drive "${created.name}" berhasil ditambahkan!`);
    return true;
  };

  const handleUpdateTestLocation = async (locForm) => {
    const updated = normalizeTestDriveLocation(locForm);
    if (isSupabaseConfigured && typeof updated.id === "number") {
      await supabase
        .from("test_drive_locations")
        .update({
          name: updated.name,
          address: updated.address,
          hours: updated.hours,
          note: updated.note,
          is_active: updated.is_active,
        })
        .eq("id", updated.id);
    }
    const next = testDriveLocations.map((l) =>
      String(l.id) === String(updated.id) ? updated : l,
    );
    setTestDriveLocations(next);
    saveLocalList(
      TEST_DRIVE_LOCATIONS_STORAGE_KEY,
      TEST_DRIVE_LOCATIONS_EVENT,
      next,
    );
    showToast(`Lokasi Test Drive "${updated.name}" diperbarui!`);
    return true;
  };

  const handleDeleteTestLocation = async (id) => {
    if (isSupabaseConfigured && typeof id === "number") {
      await supabase.from("test_drive_locations").delete().eq("id", id);
    }
    const next = testDriveLocations.filter((l) => String(l.id) !== String(id));
    setTestDriveLocations(next);
    saveLocalList(
      TEST_DRIVE_LOCATIONS_STORAGE_KEY,
      TEST_DRIVE_LOCATIONS_EVENT,
      next,
    );
    showToast("Lokasi Test Drive dihapus.");
  };

  // CRUD Kupon & Voucher
  const handleAddVoucher = async (vForm) => {
    const cleanImage = String(vForm.image_url || "").trim();
    const payload = {
      code: vForm.code,
      title: vForm.title,
      category: vForm.category || "Umum",
      discount_label: vForm.discount_label || "",
      description: vForm.description || "",
      image_url: cleanImage,
      quota: Math.max(1, Number(vForm.quota || 50)),
      claimed_count: 0,
      valid_until: vForm.valid_until || "2026-12-31",
      is_active: true,
    };
    if (cleanImage) {
      saveVoucherImageForCode(payload.code, cleanImage);
    }
    let created = normalizeVoucher({ id: Date.now(), ...payload });
    if (isSupabaseConfigured) {
      let { data, error } = await supabase
        .from("vouchers")
        .insert([payload])
        .select()
        .single();
      if (error && String(error.message || "").includes("image_url")) {
        const { image_url: _omit, ...legacyPayload } = payload;
        const retry = await supabase
          .from("vouchers")
          .insert([legacyPayload])
          .select()
          .single();
        data = retry.data;
        error = retry.error;
      }
      if (error && String(error.message || "").includes("duplicate")) {
        showToast(`Kode kupon "${payload.code}" sudah terdaftar!`, "error");
        return false;
      }
      if (!error && data) {
        created = normalizeVoucher({
          ...data,
          image_url: data.image_url || cleanImage,
        });
      }
    }
    const next = [created, ...vouchers];
    setVouchers(next);
    saveLocalList(VOUCHERS_STORAGE_KEY, VOUCHERS_EVENT, next);
    showToast(`Voucher "${created.code}" berhasil ditambahkan!`);
    return true;
  };

  const handleUpdateVoucher = async (vForm) => {
    const cleanImage = String(vForm.image_url || "").trim();
    saveVoucherImageForCode(vForm.code, cleanImage);
    const updated = normalizeVoucher({ ...vForm, image_url: cleanImage });
    if (isSupabaseConfigured && typeof updated.id === "number") {
      const updatePayload = {
        code: updated.code,
        title: updated.title,
        category: updated.category,
        discount_label: updated.discount_label,
        description: updated.description,
        image_url: cleanImage,
        quota: updated.quota,
        valid_until: updated.valid_until,
        is_active: updated.is_active,
      };
      let { error } = await supabase
        .from("vouchers")
        .update(updatePayload)
        .eq("id", updated.id);
      if (error && String(error.message || "").includes("image_url")) {
        const { image_url: _omit, ...legacyPayload } = updatePayload;
        const retry = await supabase
          .from("vouchers")
          .update(legacyPayload)
          .eq("id", updated.id);
        error = retry.error;
      }
      if (error) {
        showToast("Gagal memperbarui voucher: " + error.message, "error");
        return false;
      }
    }
    const next = vouchers.map((v) =>
      String(v.id) === String(updated.id) ? updated : v,
    );
    setVouchers(next);
    saveLocalList(VOUCHERS_STORAGE_KEY, VOUCHERS_EVENT, next);
    showToast(`Voucher "${updated.code}" diperbarui!`);
    return true;
  };

  const handleDeleteVoucher = async (id) => {
    if (isSupabaseConfigured && typeof id === "number") {
      await supabase.from("vouchers").delete().eq("id", id);
    }
    const next = vouchers.filter((v) => String(v.id) !== String(id));
    setVouchers(next);
    saveLocalList(VOUCHERS_STORAGE_KEY, VOUCHERS_EVENT, next);
    showToast("Voucher dihapus.");
  };

  const handleVoucherClaimed = (voucherId) => {
    const next = vouchers.map((v) =>
      String(v.id) === String(voucherId)
        ? { ...v, claimed_count: Number(v.claimed_count || 0) + 1 }
        : v,
    );
    setVouchers(next);
    saveLocalList(VOUCHERS_STORAGE_KEY, VOUCHERS_EVENT, next);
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

  const authShowcaseCar =
    cars.find((c) => /binguo|cloud|almaz/i.test(c.name)) ||
    cars[1] ||
    cars[0] ||
    INITIAL_CARS[1];

  const renderAuthPage = (mode) => (
    <div className="min-h-screen wuling-shell-bg text-slate-800 flex items-center justify-center p-3.5 sm:p-6 overflow-x-clip">
      <div className="w-full max-w-4xl bg-[#f7f6f3] border border-black/10 rounded-[24px] sm:rounded-[28px] shadow-2xl shadow-black/15 overflow-hidden grid lg:grid-cols-12">
        <div className="lg:col-span-6 p-5 sm:p-8 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => navigateTo("welcome")}
                className="min-h-[44px] -ml-2 px-2.5 rounded-xl text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-black/5 inline-flex items-center transition"
              >
                ← Kembali ke Showroom
              </button>
              <WulingLogo className="h-5 sm:h-6 w-auto object-contain shrink-0" />
            </div>

            <div>
              <h2 className="font-display text-2xl font-semibold text-[#16171a]">
            {mode === "login" ? "Masuk ke Akun" : "Buat Akun Baru"}
          </h2>
          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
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
                className="w-full min-h-[46px] px-4 py-3 rounded-xl bg-white border border-black/15 text-base sm:text-sm focus:outline-none focus:border-[#141517]"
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
              className="w-full min-h-[46px] px-4 py-3 rounded-xl bg-white border border-black/15 text-base sm:text-sm focus:outline-none focus:border-[#141517]"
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
                className="w-full min-h-[46px] pl-4 pr-12 py-3 rounded-xl bg-white border border-black/15 text-base sm:text-sm focus:outline-none focus:border-[#141517]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 transition"
                title={showPassword ? "Sembunyikan password" : "Lihat password"}
                aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Dengan {mode === "login" ? "masuk" : "mendaftar"}, Anda menyetujui{" "}
            <button
              type="button"
              onClick={() => setIsPrivacyModalOpen(true)}
              className="py-1 text-red-600 font-semibold underline hover:text-red-700"
            >
              Kebijakan Privasi
            </button>{" "}
            layanan Wuling Motors Jakarta Timur.
          </p>

          <button
            type="submit"
            disabled={isAuthSubmitting}
            className="w-full min-h-[46px] py-3 rounded-full bg-[#141517] hover:bg-red-600 disabled:opacity-60 text-white font-semibold text-sm transition"
          >
            {isAuthSubmitting
              ? "Memproses..."
              : mode === "login"
                ? "Login"
                : "Daftar Sekarang"}
          </button>
        </form>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-black/10" />
          <span className="shrink mx-3 text-[11px] font-medium text-slate-500">
            atau
          </span>
          <div className="flex-grow border-t border-black/10" />
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          className="w-full min-h-[46px] py-3 px-4 rounded-full bg-white hover:bg-stone-100 border border-black/15 text-slate-800 font-semibold text-xs flex items-center justify-center gap-2.5 transition"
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

        <div className="text-center text-xs text-slate-600 pt-1">
          {mode === "login" ? (
            <>
              Belum punya akun?{" "}
              <button
                type="button"
                onClick={() => navigateTo("register")}
                className="inline-flex items-center min-h-[36px] px-1.5 text-red-600 font-semibold hover:underline"
              >
                Register di sini
              </button>
            </>
          ) : (
            <>
              Sudah punya akun?{" "}
              <button
                type="button"
                onClick={() => navigateTo("login")}
                className="inline-flex items-center min-h-[36px] px-1.5 text-red-600 font-semibold hover:underline"
              >
                Login di sini
              </button>
              </>
            )}
          </div>
          </div>

          {/* Foto Mobil Wuling di samping form Login / Register */}
          <div className="lg:col-span-6 relative bg-[#141517] min-h-[200px] sm:min-h-[240px] lg:min-h-[540px] flex flex-col justify-end overflow-hidden order-first lg:order-last">
            <img
              src={authShowcaseCar?.image}
              alt={authShowcaseCar?.name || "Mobil Wuling Motors"}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/55 to-black/20" />

            <div className="relative z-10 p-5 sm:p-8 text-white space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full studio-glass text-white text-[11px] font-medium">
                Showroom Wuling • Jakarta Timur
              </span>
              <h3 className="font-display text-xl sm:text-2xl font-semibold leading-snug">
                {authShowcaseCar?.name || "Wuling Motors Indonesia"}
              </h3>
              <p className="hidden sm:block text-xs text-white/80 leading-relaxed line-clamp-2">
                {authShowcaseCar?.description ||
                  "Nikmati pengalaman berkendara mobil listrik dan keluarga modern bersama Dealer Resmi 3S Wuling Motors."}
              </p>
              <div className="pt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-white/85 font-medium">
                <span className="px-2.5 py-1 rounded-full bg-white/15 border border-white/15 backdrop-blur-xs">
                  {authShowcaseCar?.category || "Electric Vehicle"}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-white/15 border border-white/15 backdrop-blur-xs">
                  {authShowcaseCar?.range_or_engine || "EV Ready"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
  );

  const finishFilmIntro = () => {
    setShowFilmIntro(false);
    try {
      sessionStorage.setItem("wuling_intro_seen_v1", "1");
    } catch {
      // ignore storage errors
    }
  };

  if (isAppLoading) {
    return <AppBootSkeleton />;
  }

  const shouldDisplayFilmIntro =
    showFilmIntro && activePage === "welcome" && !currentUser;

  return (
    <div className="font-sans antialiased selection:bg-red-600 selection:text-white">
      {shouldDisplayFilmIntro && (
        <FilmIntroOverlay onFinish={finishFilmIntro} />
      )}
      {toast &&
        createPortal(
          <div
            className={`fixed bottom-5 right-5 z-[120] px-4 py-3 rounded-xl shadow-lg text-xs font-semibold flex items-center gap-2 text-white animate-enter print:hidden ${
              toast.type === "error" ? "bg-red-600" : "bg-slate-900"
            }`}
          >
            {toast.type === "error" ? (
              <AlertCircle className="w-4 h-4 text-red-100 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>,
          document.body,
        )}

      <div key={activePage} className="animate-enter">
        {activePage === "welcome" && (
          <WelcomePage
            cars={cars}
            vouchers={vouchers}
            testDriveLocations={testDriveLocations}
            currentUser={currentUser}
            navigateTo={navigateTo}
            handleLogout={handleLogout}
          />
        )}
        {activePage === "dashboard" && (
          <DashboardPage
            cars={cars}
            currentUser={currentUser}
            navigateTo={navigateTo}
            handleLogout={handleLogout}
          />
        )}
        {activePage === "login" && renderAuthPage("login")}
        {activePage === "register" && renderAuthPage("register")}
        {activePage === "user" && (
          <UserPage
            cars={cars}
            bookings={bookings}
            contacts={contacts}
            testDriveLocations={testDriveLocations}
            vouchers={vouchers}
            onVoucherClaimed={handleVoucherClaimed}
            currentUser={currentUser}
            handleLogout={handleLogout}
            onCreateBooking={handleCreateBooking}
            onRefreshCatalog={fetchSharedData}
            showToast={showToast}
          />
        )}
        {activePage === "admin" && (
          <AdminPage
            cars={cars}
            setCars={setCars}
            bookings={bookings}
            contacts={contacts}
            onAddContact={handleAddContact}
            onUpdateContact={handleUpdateContact}
            onDeleteContact={handleDeleteContact}
            testDriveLocations={testDriveLocations}
            onAddTestLocation={handleAddTestLocation}
            onUpdateTestLocation={handleUpdateTestLocation}
            onDeleteTestLocation={handleDeleteTestLocation}
            vouchers={vouchers}
            onAddVoucher={handleAddVoucher}
            onUpdateVoucher={handleUpdateVoucher}
            onDeleteVoucher={handleDeleteVoucher}
            currentUser={currentUser}
            handleLogout={handleLogout}
            handleAddCar={handleAddCar}
            handleDeleteCar={handleDeleteCar}
            handleUpdateBookingStatus={handleUpdateBookingStatus}
            newCarForm={newCarForm}
            setNewCarForm={setNewCarForm}
            onUpdateCarStock={handleUpdateCarStock}
            onRefreshSharedData={fetchSharedData}
            stockSyncTick={stockSyncTick}
            showToast={showToast}
          />
        )}
      </div>

      {isPrivacyModalOpen && (
        <ModalPortal
          zClass="z-[100]"
          onClose={() => setIsPrivacyModalOpen(false)}
        >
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
                  jadwal Test Drive, serta pemrosesan pengajuan unit mobil maupun
                  sparepart resmi showroom.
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
        </ModalPortal>
      )}
    </div>
  );
}
  