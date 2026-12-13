import React, { useState, useEffect } from "react";
import {
  Calendar,
  Users,
  ArrowRight,
  Gauge,
  Zap,
  CheckCircle2,
} from "lucide-react";
import PublicSidebarLayout from "./PublicSidebarLayout";

export default function WelcomePage({
  cars,
  currentUser,
  navigateTo,
  handleLogout,
}) {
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

  return (
    <PublicSidebarLayout
      activePage="welcome"
      currentUser={currentUser}
      navigateTo={navigateTo}
      handleLogout={handleLogout}
      lockViewportDesktop={true}
      headerSubtitle="Jakarta Timur"
    >
      {/* HERO SECTION (PAS 1 LAYAR TANPA SCROLL DI DESKTOP) */}
      <main className="flex-1 flex items-center overflow-y-auto lg:overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-5 sm:py-8 lg:py-0 grid lg:grid-cols-12 gap-6 lg:gap-8 items-center w-full">
          {/* Kolom Kiri: Sambutan & Penjelasan */}
          <div className="lg:col-span-6 space-y-3.5 sm:space-y-4 animate-enter">
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-100 text-red-700 text-[11px] sm:text-xs font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 text-red-600 shrink-0" />
              <span>Dealer Resmi Wuling Motors Indonesia</span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-bold text-slate-900 tracking-tight leading-[1.18]">
              Selamat Datang di{" "}
              <span className="text-red-600">Wuling Motors</span>
            </h1>

            <p className="text-slate-600 text-xs sm:text-base leading-relaxed">
              Temukan kendaraan keluarga dan mobil listrik modern yang dirancang
              untuk kenyamanan perjalanan Anda. Pelajari profil cabang kami, lihat
              koleksi unit terbaru, atau jadwalkan sesi Test Drive secara
              langsung.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1">
              <button
                onClick={() => navigateTo("dashboard")}
                className="px-4 sm:px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition"
              >
                <span>Profile Cabang & Koleksi</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => navigateTo("login")}
                className="px-4 sm:px-5 py-2.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition"
              >
                <Calendar className="w-4 h-4 text-red-600" />
                <span>Booking Test Drive</span>
              </button>
            </div>

            {/* Keunggulan Singkat */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-4 pt-3.5 sm:pt-4 border-t border-slate-200">
              <div>
                <div className="text-sm sm:text-base font-bold text-slate-900">
                  3S Dealer
                </div>
                <div className="text-[10px] sm:text-[11px] text-slate-500 leading-snug">
                  Sales, Service, Sparepart
                </div>
              </div>
              <div>
                <div className="text-sm sm:text-base font-bold text-slate-900">
                  Garansi EV
                </div>
                <div className="text-[10px] sm:text-[11px] text-slate-500 leading-snug">
                  Komponen Inti Seumur Hidup
                </div>
              </div>
              <div>
                <div className="text-sm sm:text-base font-bold text-slate-900">
                  Test Drive
                </div>
                <div className="text-[10px] sm:text-[11px] text-slate-500 leading-snug">
                  Gratis di Cabang & Rumah
                </div>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Card Foto Otomatis Bergeser Tanpa Harga */}
          {featuredCar ? (
            <div className="lg:col-span-6 animate-enter animate-delay-100">
              <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm">
                {/* Foto Mobil Auto-Slide */}
                <div className="relative rounded-xl overflow-hidden aspect-[16/9] bg-stone-100 mb-3.5">
                  <img
                    key={featuredCar.id}
                    src={featuredCar.image}
                    alt={featuredCar.name}
                    className="w-full h-full object-cover animate-fade"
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
          ) : null}
        </div>
      </main>
    </PublicSidebarLayout>
  );
}
