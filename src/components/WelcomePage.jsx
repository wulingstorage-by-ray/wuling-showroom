import WulingLogo from "./WulingLogo";
import React, { useState, useEffect } from "react";
import {
  Phone,
  Music2,
  Camera,
  ChevronDown,
  ChevronUp,
  LayoutDashboard,
  Home,
  LogIn,
  UserPlus,
  LogOut,
  User,
  Calendar,
  Users,
  ArrowRight,
  PanelLeftClose,
  PanelLeftOpen,
  Gauge,
  Zap,
  MessageCircle,
  CheckCircle2,
} from "lucide-react";

export default function WelcomePage({
  cars,
  currentUser,
  navigateTo,
  handleLogout,
}) {
  // State buka-tutup sidebar
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // State Contact Us di Sidebar
  const [isSidebarContactOpen, setIsSidebarContactOpen] = useState(false);

  // State index foto mobil yang bergeser otomatis
  const [featuredCarIndex, setFeaturedCarIndex] = useState(0);

  // Geser otomatis foto mobil setiap 3.5 detik
  useEffect(() => {
    if (!cars || cars.length === 0) return;
    const interval = setInterval(() => {
      setFeaturedCarIndex((prevIndex) => (prevIndex + 1) % cars.length);
    }, 3500);
    return () => clearInterval(interval);
  }, [cars]);

  const featuredCar = cars[featuredCarIndex] || cars[0];

  const handleNav = (page) => {
    setIsSidebarContactOpen(false);
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
    navigateTo(page);
  };

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex bg-stone-50 text-slate-800">
      {/* Overlay gelap tipis hanya saat sidebar dibuka di layar HP */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/30 backdrop-blur-[1px] z-30 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR KIRI (BISA DIBUKA & DITUTUP) */}
      <aside
        className={`fixed lg:static top-0 left-0 z-40 h-screen bg-white border-r border-slate-200 flex flex-col justify-between transition-all duration-300 ease-in-out overflow-hidden shrink-0 ${
          isSidebarOpen
            ? "w-72 translate-x-0 opacity-100"
            : "w-0 -translate-x-full lg:translate-x-0 lg:w-0 opacity-0 border-none"
        }`}
      >
        <div className="w-72 h-full flex flex-col justify-between">
          {/* Bagian Atas Sidebar */}
          <div className="p-5 overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-9 rounded-lg bg-red-50 border border-red-100 flex items-center justify-center shrink-0">
                  <WulingLogo className="w-7 h-4" />
                </div>
                <div>
                  <h1 className="font-bold text-base text-slate-900 leading-none">
                    Wuling Motors
                  </h1>
                  <span className="text-[11px] text-slate-500">
                    Cabang Jakarta Timur
                  </span>
                </div>
              </div>
              <button
                onClick={() => setIsSidebarOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                title="Tutup Sidebar"
              >
                <PanelLeftClose className="w-5 h-5" />
              </button>
            </div>

            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2 px-2">
              Navigasi
            </p>

            <nav className="space-y-1">
              {/* Welcome */}
              <button
                onClick={() => handleNav("welcome")}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-red-50 text-red-700 transition"
              >
                <Home className="w-4 h-4 text-red-600" />
                <span>Welcome</span>
              </button>

              {/* Dashboard Cabang */}
              <button
                onClick={() => handleNav("dashboard")}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition group"
              >
                <div className="flex items-center gap-3">
                  <LayoutDashboard className="w-4 h-4 text-slate-500 group-hover:text-red-600" />
                  <span>Dashboard Cabang</span>
                </div>
                <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-slate-400" />
              </button>

              {/* Dropdown Contact Us */}
              <div className="pt-1">
                <button
                  onClick={() => setIsSidebarContactOpen(!isSidebarContactOpen)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
                >
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-slate-500" />
                    <span>Contact Us</span>
                  </div>
                  {isSidebarContactOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  )}
                </button>

                {isSidebarContactOpen && (
                  <div className="mt-1 ml-4 pl-3 border-l-2 border-slate-100 space-y-1 py-1">
                    <a
                      href="https://wa.me/6281234567890?text=Halo%20Wuling%20Showroom,%20saya%20ingin%20bertanya%20tentang%20unit%20mobil"
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 transition"
                    >
                      <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>WhatsApp</span>
                    </a>

                    <a
                      href="https://instagram.com/wulingmotorsid"
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-700 transition"
                    >
                      <Camera className="w-4 h-4 text-rose-600 shrink-0" />
                      <span>Instagram</span>
                    </a>

                    <a
                      href="https://www.tiktok.com/@wulingmotorsid"
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
                    >
                      <Music2 className="w-4 h-4 text-slate-800 shrink-0" />
                      <span>TikTok</span>
                    </a>
                  </div>
                )}
              </div>
            </nav>
          </div>

          {/* Bagian Bawah Sidebar: Register & Login */}
          <div className="p-4 border-t border-slate-200 bg-stone-50/70 space-y-2">
            {currentUser ? (
              <>
                <button
                  onClick={() =>
                    handleNav(currentUser.role === "admin" ? "admin" : "user")
                  }
                  className="w-full py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition"
                >
                  <User className="w-4 h-4" />
                  <span>Buka Halaman {currentUser.role}</span>
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full py-2.5 px-4 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-sm font-semibold flex items-center justify-center gap-2 transition"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => handleNav("login")}
                  className="w-full py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Login</span>
                </button>
                <button
                  onClick={() => handleNav("register")}
                  className="w-full py-2.5 px-4 rounded-xl bg-white border border-slate-300 hover:border-slate-400 hover:bg-slate-50 text-slate-700 text-sm font-semibold flex items-center justify-center gap-2 transition"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Register</span>
                </button>
              </>
            )}
          </div>
        </div>
      </aside>

      {/* AREA KONTEN UTAMA */}
      <div className="flex-1 flex flex-col min-w-0 lg:h-screen">
        {/* NAVBAR ATAS (RINGKAS: TOGGLE SIDEBAR + REGISTER & LOGIN) */}
        <header className="bg-white/95 backdrop-blur-md border-b border-slate-200 px-5 sm:px-8 py-3 shrink-0 z-20">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* Tombol Toggle Buka/Tutup Sidebar */}
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="p-2 rounded-lg border border-slate-200 bg-stone-50 hover:bg-slate-100 text-slate-700 transition flex items-center gap-2 text-xs font-medium"
                title={
                  isSidebarOpen ? "Sembunyikan Sidebar" : "Tampilkan Sidebar"
                }
              >
                {isSidebarOpen ? (
                  <PanelLeftClose className="w-4 h-4" />
                ) : (
                  <PanelLeftOpen className="w-4 h-4" />
                )}
                <span className="hidden sm:inline">
                  {isSidebarOpen ? "Tutup Menu" : "Menu"}
                </span>
              </button>

              {!isSidebarOpen && (
                <div className="flex items-center gap-2">
                  <div className="w-8 h-7 rounded-md bg-red-50 border border-red-100 flex items-center justify-center">
                    <WulingLogo className="w-6 h-3.5" />
                  </div>
                  <span className="font-bold text-sm text-slate-900">
                    Wuling Motors
                  </span>
                </div>
              )}
            </div>

            {/* Navigasi Kanan Navbar: Register & Login */}
            <nav className="flex items-center gap-3 sm:gap-4">
              {currentUser ? (
                <>
                  <button
                    onClick={() =>
                      handleNav(currentUser.role === "admin" ? "admin" : "user")
                    }
                    className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold transition"
                  >
                    Panel {currentUser.role}
                  </button>
                  <button
                    onClick={handleLogout}
                    className="text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-900 transition"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => handleNav("register")}
                    className="text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-900 transition"
                  >
                    Register
                  </button>
                  <button
                    onClick={() => handleNav("login")}
                    className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold transition"
                  >
                    Login
                  </button>
                </>
              )}
            </nav>
          </div>
        </header>

        {/* HERO SECTION (PAS 1 LAYAR TANPA SCROLL DI DESKTOP) */}
        <main className="flex-1 flex items-center overflow-y-auto lg:overflow-hidden">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-6 lg:py-0 grid lg:grid-cols-12 gap-8 items-center w-full">
            {/* Kolom Kiri: Sambutan & Penjelasan */}
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-100 text-red-700 text-xs font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-red-600" />
                <span>Dealer Resmi Wuling Motors Indonesia</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-slate-900 tracking-tight leading-[1.15]">
                Selamat Datang di{" "}
                <span className="text-red-600">Wuling Motors</span>
              </h1>

              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Temukan kendaraan keluarga dan mobil listrik modern yang
                dirancang untuk kenyamanan perjalanan Anda. Pelajari profil
                cabang kami, lihat koleksi unit terbaru, atau jadwalkan sesi
                Test Drive secara langsung.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  onClick={() => handleNav("dashboard")}
                  className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm flex items-center gap-2 transition"
                >
                  <span>Tentang Cabang & Koleksi</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => handleNav("login")}
                  className="px-5 py-2.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 font-semibold text-sm flex items-center gap-2 transition"
                >
                  <Calendar className="w-4 h-4 text-red-600" />
                  <span>Booking Test Drive</span>
                </button>
              </div>

              {/* Keunggulan Singkat */}
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200">
                <div>
                  <div className="text-base font-bold text-slate-900">
                    3S Dealer
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Sales, Service, Sparepart
                  </div>
                </div>
                <div>
                  <div className="text-base font-bold text-slate-900">
                    Garansi EV
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Komponen Inti Seumur Hidup
                  </div>
                </div>
                <div>
                  <div className="text-base font-bold text-slate-900">
                    Test Drive
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Gratis di Cabang & Rumah
                  </div>
                </div>
              </div>
            </div>

            {/* Kolom Kanan: Card Foto Otomatis Bergeser Tanpa Harga */}
            <div className="lg:col-span-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm">
                {/* Foto Mobil Auto-Slide */}
                <div className="relative rounded-xl overflow-hidden aspect-[16/9] bg-stone-100 mb-3.5">
                  <img
                    key={featuredCar.id}
                    src={featuredCar.image}
                    alt={featuredCar.name}
                    className="w-full h-full object-cover transition-opacity duration-700"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-white/95 text-slate-800 text-xs font-semibold shadow-sm">
                    {featuredCar.badge}
                  </span>

                  {/* Indikator garis slide pasif di pojok kanan bawah foto */}
                  <div className="absolute bottom-3 right-3 flex items-center gap-1.5 bg-slate-900/40 backdrop-blur-xs px-2.5 py-1.5 rounded-full">
                    {cars.map((car, idx) => (
                      <span
                        key={car.id}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          featuredCarIndex === idx
                            ? "w-5 bg-white"
                            : "w-1.5 bg-white/50"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Info Kategori & Nama Kendaraan */}
                <div className="mb-2">
                  <span className="text-[11px] font-medium text-slate-400">
                    {featuredCar.category}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 leading-tight">
                    {featuredCar.name}
                  </h3>
                </div>

                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-3.5">
                  {featuredCar.description}
                </p>

                {/* 3 Kotak Spesifikasi Ringkas */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="p-2 rounded-xl bg-stone-50 border border-slate-100">
                    <div className="flex items-center gap-1 text-[10px] text-slate-500 mb-0.5">
                      <Zap className="w-3 h-3 text-red-600" />
                      <span>Daya / Mesin</span>
                    </div>
                    <div className="text-xs font-semibold text-slate-800 truncate">
                      {featuredCar.range_or_engine}
                    </div>
                  </div>
                  <div className="p-2 rounded-xl bg-stone-50 border border-slate-100">
                    <div className="flex items-center gap-1 text-[10px] text-slate-500 mb-0.5">
                      <Gauge className="w-3 h-3 text-red-600" />
                      <span>Transmisi</span>
                    </div>
                    <div className="text-xs font-semibold text-slate-800 truncate">
                      {featuredCar.transmission}
                    </div>
                  </div>
                  <div className="p-2 rounded-xl bg-stone-50 border border-slate-100">
                    <div className="flex items-center gap-1 text-[10px] text-slate-500 mb-0.5">
                      <Users className="w-3 h-3 text-red-600" />
                      <span>Kapasitas</span>
                    </div>
                    <div className="text-xs font-semibold text-slate-800 truncate">
                      {featuredCar.seats}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
