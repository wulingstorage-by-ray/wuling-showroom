import React, { useState, useEffect } from "react";
import {
  Calendar,
  Users,
  ArrowRight,
  Gauge,
  Zap,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Ticket,
  Calculator,
  MapPin,
  Wrench,
  FileDown,
  MessageCircle,
  Sparkles,
  ShieldCheck,
  Gift,
} from "lucide-react";
import PublicSidebarLayout from "./PublicSidebarLayout";
import { formatRupiah } from "../lib/supabaseClient";

export default function WelcomePage({
  cars = [],
  vouchers = [],
  testDriveLocations = [],
  currentUser,
  navigateTo,
  handleLogout,
}) {
  const [featuredCarIndex, setFeaturedCarIndex] = useState(0);
  const [isAutoSlidePaused, setIsAutoSlidePaused] = useState(false);

  // Filter galeri cepat di halaman Welcome
  const [welcomeCategory, setWelcomeCategory] = useState("Semua");

  // Kalkulator Simulasi Kredit Interaktif untuk menarik minat pengunjung
  const [simCarName, setSimCarName] = useState(cars[0]?.name || "");
  const [simDpPercent, setSimDpPercent] = useState(20);
  const [simTenor, setSimTenor] = useState(36);

  // Geser otomatis foto mobil setiap 4 detik kecuali sedang dijeda
  useEffect(() => {
    if (!cars || cars.length === 0 || isAutoSlidePaused) return;
    const interval = setInterval(() => {
      setFeaturedCarIndex((prevIndex) => (prevIndex + 1) % cars.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [cars, isAutoSlidePaused]);

  const safeFeaturedIdx =
    cars.length > 0 ? featuredCarIndex % cars.length : 0;
  const featuredCar = cars[safeFeaturedIdx] || cars[0];

  const activeSimCar =
    cars.find((c) => c.name === simCarName) || featuredCar || cars[0];

  const simPrice = Number(activeSimCar?.price || 275000000);
  const simDpAmount = Math.round((simPrice * simDpPercent) / 100);
  const simPrincipal = Math.max(0, simPrice - simDpAmount);
  const simMonthly = Math.round(
    (simPrincipal + simPrincipal * 0.045 * (simTenor / 12)) / simTenor,
  );

  const activeVouchers = vouchers.filter((v) => v.is_active !== false);
  const activeLocations = testDriveLocations.filter(
    (l) => l.is_active !== false,
  );

  const filteredWelcomeCars =
    welcomeCategory === "Semua"
      ? cars
      : cars.filter((c) => c.category === welcomeCategory);

  const goPrevSlide = () => {
    if (!cars.length) return;
    setIsAutoSlidePaused(true);
    setFeaturedCarIndex((prev) => (prev - 1 + cars.length) % cars.length);
  };

  const goNextSlide = () => {
    if (!cars.length) return;
    setIsAutoSlidePaused(true);
    setFeaturedCarIndex((prev) => (prev + 1) % cars.length);
  };

  const goCustomerAction = () => {
    navigateTo(currentUser ? "dashboard" : "login");
  };

  return (
    <PublicSidebarLayout
      activePage="welcome"
      currentUser={currentUser}
      navigateTo={navigateTo}
      handleLogout={handleLogout}
      lockViewportDesktop={false}
      headerSubtitle="Jakarta Timur"
    >
      <main className="flex-1">
        {/* 1. HERO SECTION INTERAKTIF */}
        <section className="max-w-6xl mx-auto px-4 sm:px-8 pt-6 pb-8 sm:pt-10 sm:pb-12 grid lg:grid-cols-12 gap-7 lg:gap-10 items-center">
          {/* Kolom Kiri: Sambutan, Promo Aktif & CTA */}
          <div className="lg:col-span-6 space-y-4 sm:space-y-5 animate-enter">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 border border-red-100 text-red-700 text-[11px] sm:text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 text-red-600 shrink-0" />
                <span>Dealer Resmi Wuling Motors Indonesia</span>
              </span>
              {activeVouchers[0] && (
                <a
                  href="#promo-section"
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold hover:bg-amber-100 transition"
                >
                  <Sparkles className="w-3 h-3 text-amber-600 shrink-0" />
                  <span>Promo: {activeVouchers[0].discount_label || activeVouchers[0].code}</span>
                </a>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-bold text-slate-900 tracking-tight leading-[1.16]">
              Wujudkan Mobilitas Modern Bersama{" "}
              <span className="text-red-600">Wuling Motors</span>
            </h1>

            <p className="text-slate-600 text-xs sm:text-base leading-relaxed">
              Jelajahi lini mobil listrik, SUV Hybrid, hingga MPV keluarga terbaik
              di Jakarta Timur. Hitung estimasi cicilan instan, klaim voucher
              promo resmi, atau jadwalkan{" "}
              <strong className="text-slate-800">Test Drive Gratis</strong> ke
              lokasi pilihan Anda.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1">
              <button
                type="button"
                onClick={() => navigateTo("dashboard")}
                className="px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition shadow-sm"
              >
                <span>Profile Cabang &amp; Koleksi</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={goCustomerAction}
                className="px-5 py-3 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition"
              >
                <Calendar className="w-4 h-4 text-red-600" />
                <span>Booking Test Drive</span>
              </button>
            </div>

            {/* Keunggulan Singkat */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4 pt-4 border-t border-slate-200">
              <div>
                <div className="text-sm sm:text-base font-bold text-slate-900">
                  3S Dealer
                </div>
                <div className="text-[10.5px] sm:text-xs text-slate-500 leading-snug">
                  Sales, Service, Sparepart
                </div>
              </div>
              <div>
                <div className="text-sm sm:text-base font-bold text-slate-900">
                  Garansi EV
                </div>
                <div className="text-[10.5px] sm:text-xs text-slate-500 leading-snug">
                  Komponen Inti Seumur Hidup
                </div>
              </div>
              <div>
                <div className="text-sm sm:text-base font-bold text-slate-900">
                  Test Drive
                </div>
                <div className="text-[10.5px] sm:text-xs text-slate-500 leading-snug">
                  {activeLocations.length || 3} Pilihan Lokasi Resmi
                </div>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Showcase Interaktif dengan Kontrol Prev/Next, Harga OTR & Status Ready/Inden */}
          {featuredCar && (
            <div className="lg:col-span-6 animate-enter animate-delay-100">
              <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-3.5">
                <div className="relative rounded-xl overflow-hidden aspect-[16/9] bg-stone-100">
                  <img
                    key={featuredCar.id}
                    src={featuredCar.image}
                    alt={featuredCar.name}
                    className="w-full h-full object-cover animate-fade"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-white/95 text-slate-800 text-[11px] font-bold shadow-xs">
                    {featuredCar.badge || featuredCar.category}
                  </span>
                  <span
                    className={`absolute top-3 right-3 px-2.5 py-1 rounded-lg text-[11px] font-bold shadow-xs ${
                      Number(featuredCar.stock) > 0
                        ? "bg-emerald-600 text-white"
                        : "bg-amber-600 text-white"
                    }`}
                  >
                    {Number(featuredCar.stock) > 0 ? "Ready" : "Inden"}
                  </span>

                  {/* Kontrol Slide Prev / Next */}
                  {cars.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={goPrevSlide}
                        aria-label="Mobil sebelumnya"
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-slate-800 flex items-center justify-center shadow-sm transition"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={goNextSlide}
                        aria-label="Mobil berikutnya"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-slate-800 flex items-center justify-center shadow-sm transition"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </>
                  )}

                  {/* Indikator Slide Interaktif */}
                  <div className="absolute bottom-3 right-3 flex items-center gap-1.5 bg-slate-900/50 backdrop-blur-xs px-2.5 py-1.5 rounded-full">
                    {cars.map((car, idx) => (
                      <button
                        key={car.id}
                        type="button"
                        aria-label={`Pilih ${car.name}`}
                        onClick={() => {
                          setIsAutoSlidePaused(true);
                          setFeaturedCarIndex(idx);
                        }}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          safeFeaturedIdx === idx
                            ? "w-5 bg-white"
                            : "w-1.5 bg-white/50 hover:bg-white/80"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Nama Model & Estimasi OTR */}
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold text-red-600 uppercase tracking-wide">
                      {featuredCar.category}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 leading-tight">
                      {featuredCar.name}
                    </h3>
                  </div>
                  <div className="text-left sm:text-right">
                    <span className="text-[10px] text-slate-400 block">
                      Harga OTR Jakarta
                    </span>
                    <span className="text-sm sm:text-base font-bold text-red-600">
                      {formatRupiah(featuredCar.price)}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {featuredCar.description}
                </p>

                {/* 3 Kotak Spesifikasi Ringkas */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="p-2.5 rounded-xl bg-stone-50 border border-slate-100">
                    <div className="flex items-center gap-1 text-[10px] text-slate-500 mb-0.5">
                      <Zap className="w-3 h-3 text-red-600" />
                      <span>Daya / Mesin</span>
                    </div>
                    <div className="text-xs font-semibold text-slate-800 truncate">
                      {featuredCar.range_or_engine}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-stone-50 border border-slate-100">
                    <div className="flex items-center gap-1 text-[10px] text-slate-500 mb-0.5">
                      <Gauge className="w-3 h-3 text-red-600" />
                      <span>Transmisi</span>
                    </div>
                    <div className="text-xs font-semibold text-slate-800 truncate">
                      {featuredCar.transmission}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-stone-50 border border-slate-100">
                    <div className="flex items-center gap-1 text-[10px] text-slate-500 mb-0.5">
                      <Users className="w-3 h-3 text-red-600" />
                      <span>Kapasitas</span>
                    </div>
                    <div className="text-xs font-semibold text-slate-800 truncate">
                      {featuredCar.seats}
                    </div>
                  </div>
                </div>

                {/* Tombol Aksi Langsung dari Kartu Hero */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <a
                    href="#kalkulator-kredit"
                    onClick={() => setSimCarName(featuredCar.name)}
                    className="py-2 px-3 rounded-xl bg-stone-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition"
                  >
                    <Calculator className="w-3.5 h-3.5 text-red-600" />
                    <span>Hitung Cicilan</span>
                  </a>
                  <button
                    type="button"
                    onClick={goCustomerAction}
                    className="py-2 px-3 rounded-xl bg-slate-900 hover:bg-red-600 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Test Drive Unit Ini</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* 2. KALKULATOR KREDIT INSTAN & PROMO KUPON SHOWROOM */}
        <section
          id="promo-section"
          className="bg-white border-y border-slate-200 py-10 sm:py-14"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-8 grid lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
            {/* Kiri: Kalkulator Kredit Interaktif */}
            <div
              id="kalkulator-kredit"
              className="lg:col-span-6 p-5 sm:p-6 rounded-2xl bg-stone-50 border border-slate-200 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-red-600 uppercase tracking-wider">
                      <Calculator className="w-3.5 h-3.5" />
                      <span>Simulasi Kredit Cepat</span>
                    </span>
                    <h2 className="text-lg sm:text-xl font-bold text-slate-900 mt-0.5">
                      Hitung Estimasi Cicilan Mobil Impian
                    </h2>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[10px] font-semibold text-slate-600 shrink-0">
                    Bunga 4.5% / thn
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Pilih Model Wuling
                    </label>
                    <select
                      value={activeSimCar?.name || ""}
                      onChange={(e) => setSimCarName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 font-semibold text-slate-800 focus:outline-none focus:border-red-600"
                    >
                      {cars.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name} — {formatRupiah(c.price)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between font-semibold text-slate-700 mb-1">
                      <span>Uang Muka (DP): {simDpPercent}%</span>
                      <span className="text-slate-900">
                        {formatRupiah(simDpAmount)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="15"
                      max="50"
                      step="5"
                      value={simDpPercent}
                      onChange={(e) => setSimDpPercent(Number(e.target.value))}
                      className="w-full accent-red-600 cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">
                      Tenor Pembiayaan
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {[12, 24, 36, 60].map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setSimTenor(t)}
                          className={`py-2 rounded-xl text-xs font-semibold border transition ${
                            simTenor === t
                              ? "bg-red-600 border-red-600 text-white"
                              : "bg-white border-slate-200 text-slate-600 hover:bg-stone-100"
                          }`}
                        >
                          {t} Bln
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <div className="p-4 rounded-xl bg-gradient-to-r from-slate-900 to-red-950 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] text-red-200 block">
                      Estimasi Angsuran per Bulan
                    </span>
                    <strong className="text-xl sm:text-2xl font-bold">
                      {formatRupiah(simMonthly)}
                      <span className="text-xs font-normal text-slate-300">
                        {" "}
                        / bulan
                      </span>
                    </strong>
                  </div>
                  <button
                    type="button"
                    onClick={goCustomerAction}
                    className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition shrink-0"
                  >
                    <span>Ajukan Kredit</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Kanan: Promo & Voucher Eksklusif */}
            <div className="lg:col-span-6 p-5 sm:p-6 rounded-2xl bg-stone-50 border border-slate-200 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-red-600 uppercase tracking-wider">
                      <Gift className="w-3.5 h-3.5" />
                      <span>Penawaran Spesial Showroom</span>
                    </span>
                    <h2 className="text-lg sm:text-xl font-bold text-slate-900 mt-0.5">
                      Voucher Promo &amp; Benefit Pelanggan
                    </h2>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  {activeVouchers.slice(0, 4).map((v) => (
                    <div
                      key={v.id}
                      className="p-3.5 rounded-xl bg-white border border-slate-200 hover:border-red-300 transition flex flex-col justify-between gap-2"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="px-2 py-0.5 rounded bg-red-50 text-red-700 text-[10px] font-bold">
                            {v.category}
                          </span>
                          <span className="font-mono text-[10px] font-bold text-slate-500">
                            {v.code}
                          </span>
                        </div>
                        <h3 className="font-bold text-xs text-slate-900 mt-1.5 leading-snug">
                          {v.title}
                        </h3>
                        {v.discount_label && (
                          <span className="text-[11px] font-bold text-emerald-700 mt-0.5 block">
                            {v.discount_label}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400">
                        Berlaku s/d {v.valid_until || "2026-12-31"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={goCustomerAction}
                className="w-full py-3 rounded-xl bg-slate-900 hover:bg-red-600 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition"
              >
                <Ticket className="w-4 h-4" />
                <span>Masuk / Daftar untuk Claim Voucher</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </section>

        {/* 3. PILIHAN UNIT UNGGULAN INTERAKTIF (TANPA ANGKA STOK) */}
        <section className="max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-12 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-red-600">
                Line-Up Kendaraan Wuling
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
                Temukan Tipe Sesuai Kebutuhan Anda
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {["Semua", "Electric Vehicle", "SUV", "MPV"].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setWelcomeCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                    welcomeCategory === cat
                      ? "bg-red-600 text-white"
                      : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredWelcomeCars.slice(0, 6).map((car) => (
              <div
                key={car.id}
                className="group bg-white rounded-2xl border border-slate-200 hover:border-red-300 overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[16/10] bg-stone-100 overflow-hidden">
                    <img
                      src={car.image}
                      alt={car.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-white/95 text-slate-800 text-[11px] font-bold">
                      {car.category}
                    </span>
                    <span
                      className={`absolute bottom-3 right-3 px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                        Number(car.stock) > 0
                          ? "bg-emerald-600 text-white"
                          : "bg-amber-600 text-white"
                      }`}
                    >
                      {Number(car.stock) > 0 ? "Ready" : "Inden"}
                    </span>
                  </div>

                  <div className="p-5 space-y-1.5">
                    <h3 className="font-bold text-base text-slate-900">
                      {car.name}
                    </h3>
                    <p className="text-sm font-bold text-red-600">
                      {formatRupiah(car.price)}
                    </p>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {car.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-2 border-t border-slate-100 text-xs">
                  <span className="text-slate-500 truncate">
                    {car.range_or_engine}
                  </span>
                  <button
                    type="button"
                    onClick={goCustomerAction}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-red-600 text-white font-semibold shrink-0 transition"
                  >
                    Test Drive
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. LAYANAN PELANGGAN TERPADU & AJAKAN AKSI AKHIR */}
        <section className="max-w-6xl mx-auto px-4 sm:px-8 pb-12 space-y-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
                <MapPin className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900">
                Lokasi Test Drive Fleksibel
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Pilih uji coba di{" "}
                {activeLocations[0]?.name || "Showroom Kramat Jati"}, area rute
                kota, atau Home Test Drive langsung ke rumah Anda.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                <Wrench className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900">
                Booking Servis Tanpa Antre
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Atur tanggal, hari, jam servis, dan catatan keluhan unit dari
                ponsel Anda dengan konfirmasi cepat tim bengkel 3S.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <FileDown className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900">
                E-Brosur Resmi Lengkap
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Unduh brosur spesifikasi, varian warna, dan fitur ADAS/WIND tiap
                model kendaraan dalam format PDF resmi.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <MessageCircle className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900">
                Konsultasi PIC Resmi
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Terhubung langsung dengan tim Sales, Test Drive Advisor,
                Sparepart, dan Layanan Darurat Showroom kami.
              </p>
            </div>
          </div>

          {/* Banner CTA Penutup */}
          <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-red-950 text-white p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-md">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold text-red-200">
                <ShieldCheck className="w-3.5 h-3.5 text-red-400" />
                <span>Garansi &amp; Layanan Resmi Wuling Jakarta Timur</span>
              </div>
              <h2 className="text-xl sm:text-3xl font-bold tracking-tight">
                Siap Mencoba Langsung Mobil Wuling Pilihan Anda?
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Buat akun pelanggan gratis atau masuk untuk klaim voucher promo,
                mengajukan pembelian, dan memantau jadwal Test Drive &amp; Servis
                secara real-time.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <button
                type="button"
                onClick={() => navigateTo(currentUser ? "dashboard" : "register")}
                className="px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition"
              >
                <span>{currentUser ? "Buka Portal Saya" : "Daftar Akun Gratis"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              {!currentUser && (
                <button
                  type="button"
                  onClick={() => navigateTo("login")}
                  className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs sm:text-sm font-semibold transition"
                >
                  Masuk Sekarang
                </button>
              )}
            </div>
          </div>
        </section>
      </main>
    </PublicSidebarLayout>
  );
}
