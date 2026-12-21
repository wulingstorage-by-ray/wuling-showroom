import React, { useState, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  ZoomIn,
  ZoomOut,
  Sun,
  Moon,
  Play,
  Images,
  SlidersHorizontal,
  ArrowUpRight,
  Calendar,
  MapPin,
  Wrench,
  FileDown,
  MessageCircle,
  Volume2,
  VolumeX,
  ExternalLink,
  X,
} from "lucide-react";
import PublicSidebarLayout from "./PublicSidebarLayout";
import { WULING_PRODUCT_VIDEOS } from "./ProductVideoShowcase";
import { formatRupiah } from "../lib/supabaseClient";

function resolveVideoForCar(carName = "") {
  const lower = String(carName).toLowerCase();
  if (lower.includes("binguo")) return WULING_PRODUCT_VIDEOS[1];
  if (lower.includes("air")) return WULING_PRODUCT_VIDEOS[2];
  return WULING_PRODUCT_VIDEOS[0];
}

export default function WelcomePage({
  cars = [],
  vouchers = [],
  testDriveLocations = [],
  currentUser,
  navigateTo,
  handleLogout,
}) {
  const [featuredCarIndex, setFeaturedCarIndex] = useState(0);
  const [stageMode, setStageMode] = useState("exterior"); // "exterior" | "film" | "options"
  const [isDayLighting, setIsDayLighting] = useState(true);
  const [zoomScale, setZoomScale] = useState(1);
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const [isFullscreenModal, setIsFullscreenModal] = useState(false);

  // Kalkulator Kredit
  const [simCarName, setSimCarName] = useState(cars[0]?.name || "");
  const [simDpPercent, setSimDpPercent] = useState(20);
  const [simTenor, setSimTenor] = useState(36);

  useEffect(() => {
    if (!cars.length || stageMode !== "exterior") return;
    const timer = setInterval(() => {
      setFeaturedCarIndex((prev) => (prev + 1) % cars.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [cars.length, stageMode]);

  const safeIdx = cars.length > 0 ? featuredCarIndex % cars.length : 0;
  const featuredCar = cars[safeIdx] || cars[0];
  const matchedVideo = resolveVideoForCar(featuredCar?.name);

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

  const goPrev = () => {
    if (!cars.length) return;
    setFeaturedCarIndex((prev) => (prev - 1 + cars.length) % cars.length);
  };

  const goNext = () => {
    if (!cars.length) return;
    setFeaturedCarIndex((prev) => (prev + 1) % cars.length);
  };

  const goCustomerAction = () => {
    navigateTo(currentUser ? "dashboard" : "login");
  };

  // Pick 3 dock cards so they represent real showroom models
  const dockCars =
    cars.length >= 3
      ? [
          cars[safeIdx],
          cars[(safeIdx + 1) % cars.length],
          cars[(safeIdx + 2) % cars.length],
        ]
      : cars;

  const embedUrl = `https://www.youtube.com/embed/${matchedVideo.youtubeId}?autoplay=1&mute=${
    isVideoMuted ? 1 : 0
  }&loop=1&playlist=${matchedVideo.youtubeId}&rel=0&modestbranding=1&playsinline=1&controls=1`;

  return (
    <PublicSidebarLayout
      activePage="welcome"
      currentUser={currentUser}
      navigateTo={navigateTo}
      handleLogout={handleLogout}
      lockViewportDesktop={false}
      headerSubtitle="Showroom Jakarta Timur"
    >
      <main className="flex-1">
        {/* 1. ARCHITECTURAL AUTOMOTIVE STUDIO STAGE (INSPIRED BY LUXURY CONFIGURATOR) */}
        <section className="relative w-full bg-[#141517] px-3 sm:px-6 lg:px-8 pt-4 pb-8 sm:pb-10">
          <div
            className={`relative max-w-[1380px] mx-auto rounded-[28px] overflow-hidden border border-white/12 shadow-[0_30px_90px_rgba(0,0,0,0.55)] transition-colors duration-500 ${
              isDayLighting ? "bg-[#c8c3ba]" : "bg-[#111317]"
            }`}
          >
            {/* Stage Visual Surface */}
            <div className="relative min-h-[560px] sm:min-h-[640px] lg:min-h-[700px] flex flex-col justify-between overflow-hidden">
              {/* Background Media: Full-Bleed Vehicle Photo or Official Film */}
              {stageMode === "film" ? (
                <div className="absolute inset-0 bg-black">
                  <iframe
                    key={`${matchedVideo.youtubeId}-${isVideoMuted ? "m" : "u"}`}
                    src={embedUrl}
                    title={matchedVideo.youtubeTitle}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/75 via-black/35 to-transparent" />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
                </div>
              ) : (
                featuredCar && (
                  <div className="absolute inset-0 overflow-hidden">
                    <img
                      key={featuredCar.id}
                      src={featuredCar.image}
                      alt={featuredCar.name}
                      style={{ transform: `scale(${zoomScale})` }}
                      className={`w-full h-full object-cover transition-transform duration-500 ease-out animate-fade ${
                        isDayLighting ? "brightness-[0.94]" : "brightness-[0.68] contrast-[1.08]"
                      }`}
                    />
                    {/* Architectural studio vignette for legible HUD without obscuring the car */}
                    <div
                      className={`absolute inset-0 transition-opacity duration-500 ${
                        isDayLighting
                          ? "bg-gradient-to-b from-black/55 via-black/10 to-black/80"
                          : "bg-gradient-to-b from-black/75 via-black/25 to-black/90"
                      }`}
                    />
                  </div>
                )
              )}

              {/* TOP STUDIO HUD: Vehicle Title (Left), Mode Pill Tabs (Center), Lighting Toggle (Right) */}
              <div className="relative z-20 p-5 sm:p-8 flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                {/* Left: Clean Model Title & Pipe-Separated Spec Line */}
                {featuredCar && (
                  <div className="space-y-1 max-w-md">
                    <h1 className="font-display text-2xl sm:text-4xl font-semibold tracking-tight text-white leading-none">
                      {featuredCar.name}
                    </h1>
                    <p className="text-xs sm:text-sm text-white/80 font-normal">
                      {featuredCar.category} | {featuredCar.range_or_engine} |{" "}
                      {featuredCar.transmission} |{" "}
                      {Number(featuredCar.stock) > 0 ? "Ready" : "Inden"}
                    </p>
                    <p className="text-sm sm:text-base font-medium text-white/95 pt-1">
                      {formatRupiah(featuredCar.price)}{" "}
                      <span className="text-xs text-white/65 font-normal">
                        OTR Jakarta
                      </span>
                    </p>
                  </div>
                )}

                {/* Center: 3-Tab Studio Switcher (Exterior / Official Film / Spec & Harga) */}
                <div className="self-start lg:self-auto inline-flex items-center gap-1 p-1 rounded-full studio-glass">
                  {[
                    { id: "exterior", label: "Exterior" },
                    { id: "film", label: "Official Film" },
                    { id: "options", label: "Specs & Credit" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setStageMode(tab.id);
                        setZoomScale(1);
                      }}
                      className={`px-4 sm:px-5 py-1.5 rounded-full text-xs font-medium transition ${
                        stageMode === tab.id
                          ? "bg-white text-[#141517] font-semibold"
                          : "text-white/80 hover:text-white"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Right: Day / Night Lighting Toggle (Exact Configurator Detail) */}
                <div className="hidden lg:flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsDayLighting((prev) => !prev)}
                    aria-label="Ubah pencahayaan studio"
                    className="inline-flex items-center gap-2 p-1 rounded-full studio-glass text-white/85"
                  >
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center transition ${
                        !isDayLighting ? "bg-white text-[#141517]" : "text-white/70"
                      }`}
                    >
                      <Moon className="w-3.5 h-3.5" />
                    </span>
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center transition ${
                        isDayLighting ? "bg-white text-[#141517]" : "text-white/70"
                      }`}
                    >
                      <Sun className="w-3.5 h-3.5" />
                    </span>
                  </button>
                </div>
              </div>

              {/* MIDDLE STAGE OVERLAY: Left & Right Floating Glass Controls OR Specs Panel */}
              <div className="relative z-20 flex-1 flex items-center justify-between px-4 sm:px-8 py-4">
                {/* Left Vertical Floating Tool Rail */}
                <div className="hidden sm:flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => setStageMode("exterior")}
                    title="Tampilan Exterior"
                    className={`w-10 h-10 rounded-xl flex items-center justify-center text-white ${
                      stageMode === "exterior"
                        ? "bg-white text-[#141517]"
                        : "studio-glass-btn"
                    }`}
                  >
                    <Images className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setStageMode("film")}
                    title="Putar Video Resmi Produk"
                    className={`w-10 h-10 rounded-xl flex items-center justify-center text-white ${
                      stageMode === "film"
                        ? "bg-white text-[#141517]"
                        : "studio-glass-btn"
                    }`}
                  >
                    <Play className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setStageMode("options")}
                    title="Spesifikasi & Simulasi"
                    className={`w-10 h-10 rounded-xl flex items-center justify-center text-white ${
                      stageMode === "options"
                        ? "bg-white text-[#141517]"
                        : "studio-glass-btn"
                    }`}
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                  </button>
                </div>

                {/* Center Panel when "Specs & Credit" tab is active */}
                {stageMode === "options" && featuredCar && (
                  <div className="mx-auto max-w-2xl w-full studio-glass rounded-3xl p-5 sm:p-6 text-white space-y-5 animate-fade">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h2 className="font-display text-lg sm:text-xl font-semibold">
                          {featuredCar.name}
                        </h2>
                        <p className="text-xs text-white/75 mt-1 leading-relaxed max-w-lg">
                          {featuredCar.description}
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          Number(featuredCar.stock) > 0
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                            : "bg-amber-500/20 text-amber-200 border border-amber-400/30"
                        }`}
                      >
                        {Number(featuredCar.stock) > 0 ? "Unit Ready" : "Inden"}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                        <span className="text-white/55 block">Daya / Mesin</span>
                        <span className="font-semibold text-white mt-1 block">
                          {featuredCar.range_or_engine}
                        </span>
                      </div>
                      <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                        <span className="text-white/55 block">Transmisi</span>
                        <span className="font-semibold text-white mt-1 block">
                          {featuredCar.transmission}
                        </span>
                      </div>
                      <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                        <span className="text-white/55 block">Kapasitas</span>
                        <span className="font-semibold text-white mt-1 block">
                          {featuredCar.seats}
                        </span>
                      </div>
                      <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                        <span className="text-white/55 block">Harga OTR</span>
                        <span className="font-semibold text-white mt-1 block">
                          {formatRupiah(featuredCar.price)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={goCustomerAction}
                        className="px-5 py-2.5 rounded-full bg-white text-[#141517] hover:bg-white/90 text-xs font-semibold inline-flex items-center gap-1.5 transition"
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        <span>Jadwalkan Test Drive</span>
                      </button>
                      <a
                        href="#kalkulator-kredit"
                        onClick={() => setSimCarName(featuredCar.name)}
                        className="px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-medium transition"
                      >
                        Hitung Simulasi Kredit
                      </a>
                      <button
                        type="button"
                        onClick={() => navigateTo("dashboard")}
                        className="px-4 py-2.5 rounded-full text-white/80 hover:text-white text-xs font-medium transition"
                      >
                        Lihat Profile Cabang
                      </button>
                    </div>
                  </div>
                )}

                {/* Right Vertical Floating Zoom / Audio Controls */}
                <div className="hidden sm:flex flex-col gap-2">
                  {stageMode === "film" ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setIsVideoMuted((prev) => !prev)}
                        title={isVideoMuted ? "Aktifkan suara" : "Bisukan suara"}
                        className="w-10 h-10 rounded-xl studio-glass-btn flex items-center justify-center text-white"
                      >
                        {isVideoMuted ? (
                          <VolumeX className="w-4 h-4" />
                        ) : (
                          <Volume2 className="w-4 h-4" />
                        )}
                      </button>
                      <a
                        href={`https://www.youtube.com/watch?v=${matchedVideo.youtubeId}`}
                        target="_blank"
                        rel="noreferrer"
                        title="Buka di YouTube"
                        className="w-10 h-10 rounded-xl studio-glass-btn flex items-center justify-center text-white"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setIsFullscreenModal(true)}
                        title="Perbesar tampilan"
                        className="w-10 h-10 rounded-xl studio-glass-btn flex items-center justify-center text-white"
                      >
                        <Maximize2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setZoomScale((z) => Math.min(1.28, Number((z + 0.14).toFixed(2))))
                        }
                        title="Zoom In"
                        className="w-10 h-10 rounded-xl studio-glass-btn flex items-center justify-center text-white"
                      >
                        <ZoomIn className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setZoomScale((z) => Math.max(1, Number((z - 0.14).toFixed(2))))
                        }
                        title="Zoom Out"
                        className="w-10 h-10 rounded-xl studio-glass-btn flex items-center justify-center text-white"
                      >
                        <ZoomOut className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* BOTTOM STUDIO DOCK: Center < > Pill + 3 Frosted Translucent Feature Cards */}
              <div className="relative z-20 px-4 sm:px-6 pb-4 sm:pb-6 space-y-3">
                {/* Center Carousel Prev / Next Pill + Primary Action */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="hidden md:flex items-center gap-2">
                    <button
                      type="button"
                      onClick={goCustomerAction}
                      className="px-5 py-2 rounded-full bg-white text-[#141517] hover:bg-white/90 text-xs font-semibold transition"
                    >
                      Booking Test Drive
                    </button>
                    <a
                      href="#kalkulator-kredit"
                      onClick={() =>
                        featuredCar && setSimCarName(featuredCar.name)
                      }
                      className="px-4 py-2 rounded-full studio-glass text-white text-xs font-medium hover:bg-white/20 transition"
                    >
                      Simulasi Kredit
                    </a>
                  </div>

                  {/* Iconic Centered < > Pill */}
                  <div className="mx-auto md:mx-0 inline-flex items-center gap-1 p-1 rounded-full studio-glass text-white">
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Unit sebelumnya"
                      className="w-8 h-7 rounded-full hover:bg-white/15 flex items-center justify-center transition"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-[11px] font-medium text-white/75 px-1.5 tabular-nums">
                      {safeIdx + 1} / {cars.length || 1}
                    </span>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Unit berikutnya"
                      className="w-8 h-7 rounded-full hover:bg-white/15 flex items-center justify-center transition"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="hidden md:flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setStageMode(stageMode === "film" ? "exterior" : "film")
                      }
                      className="px-4 py-2 rounded-full studio-glass text-white text-xs font-medium inline-flex items-center gap-1.5 hover:bg-white/20 transition"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>
                        {stageMode === "film"
                          ? "Kembali ke Galeri"
                          : "Tonton Film Resmi"}
                      </span>
                    </button>
                  </div>
                </div>

                {/* 3 Translucent Bottom Dock Cards (Exact Ferrari Reference Composition) */}
                <div className="grid sm:grid-cols-3 gap-3">
                  {dockCars.map((car, cardIdx) => {
                    const realIdx = cars.findIndex((c) => c.id === car.id);
                    const isSelected = realIdx === safeIdx;
                    return (
                      <button
                        key={car.id}
                        type="button"
                        onClick={() => {
                          if (realIdx >= 0) setFeaturedCarIndex(realIdx);
                          setSimCarName(car.name);
                          if (stageMode === "film") setStageMode("exterior");
                        }}
                        className={`studio-dock-card rounded-2xl p-3.5 sm:p-4 text-left flex flex-col justify-between gap-3 group ${
                          isSelected ? "ring-1 ring-white/55" : ""
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span className="font-display text-sm sm:text-[15px] font-semibold text-white block truncate">
                              {car.name}
                            </span>
                            <span className="text-[11px] text-white/60 block mt-0.5 truncate">
                              {cardIdx === 0
                                ? `${car.category} • ${Number(car.stock) > 0 ? "Ready" : "Inden"}`
                                : `${car.range_or_engine}`}
                            </span>
                          </div>
                          <span className="w-7 h-7 rounded-full bg-white/10 group-hover:bg-white group-hover:text-[#141517] text-white/80 flex items-center justify-center shrink-0 transition">
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </span>
                        </div>

                        <div className="relative rounded-xl overflow-hidden aspect-[16/7] bg-black/40 border border-white/10">
                          <img
                            src={car.image}
                            alt={car.name}
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                          />
                          <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-black/65 backdrop-blur-xs text-[10px] font-medium text-white">
                            {formatRupiah(car.price)}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. FILM RESMI PRODUK + SIMULASI KREDIT & VOUCHER SHOWROOM (ARCHITECTURAL STONE CANVAS) */}
        <section
          id="kalkulator-kredit"
          className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12"
        >
          {/* Editorial Heading without AI eyebrow clutter */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-black/10 pb-6">
            <div>
              <h2 className="font-display text-2xl sm:text-4xl font-semibold tracking-tight text-[#16171a]">
                Simulasi Kredit & Penawaran Cabang
              </h2>
              <p className="text-sm text-[#4e5158] mt-1.5 max-w-xl">
                Hitung estimasi cicilan bulanan sesuai uang muka pilihan Anda dan
                lihat promo resmi Showroom Wuling Jakarta Timur.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo("dashboard")}
              className="self-start md:self-auto px-5 py-2.5 rounded-full bg-[#141517] hover:bg-[#c81e1e] text-white text-xs font-semibold inline-flex items-center gap-2 transition"
            >
              <span>Buka Profile Cabang & Koleksi</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
            {/* Kalkulator Kredit: Clean Architectural Paper Panel */}
            <div className="lg:col-span-6 p-6 sm:p-8 rounded-[26px] bg-[#f7f6f3] border border-black/10 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-xl font-semibold text-[#16171a]">
                    Kalkulator Cicilan
                  </h3>
                  <span className="text-xs font-medium text-[#595c63]">
                    Estimasi bunga 4,5% / tahun
                  </span>
                </div>

                <div className="space-y-4 text-xs">
                  <div>
                    <label className="block font-medium text-[#4a4d54] mb-1.5">
                      Model Kendaraan
                    </label>
                    <select
                      value={activeSimCar?.name || ""}
                      onChange={(e) => setSimCarName(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-white border border-black/15 font-semibold text-[#16171a] focus:outline-none focus:border-[#141517]"
                    >
                      {cars.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name} — {formatRupiah(c.price)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between font-medium text-[#4a4d54] mb-2">
                      <span>Uang Muka (DP {simDpPercent}%)</span>
                      <span className="font-semibold text-[#16171a] tabular-nums">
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
                      className="w-full accent-[#141517] cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="block font-medium text-[#4a4d54] mb-2">
                      Tenor Pembiayaan
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {[12, 24, 36, 60].map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setSimTenor(t)}
                          className={`py-2.5 rounded-full text-xs font-semibold border transition ${
                            simTenor === t
                              ? "bg-[#141517] border-[#141517] text-white"
                              : "bg-white border-black/15 text-[#373a40] hover:border-black/35"
                          }`}
                        >
                          {t} Bln
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Result Bar */}
              <div className="p-5 rounded-2xl bg-[#141517] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-xs text-white/60 block">
                    Estimasi Angsuran Bulanan
                  </span>
                  <strong className="font-display text-2xl sm:text-3xl font-semibold tabular-nums">
                    {formatRupiah(simMonthly)}
                    <span className="text-xs font-normal text-white/65">
                      {" "}
                      / bulan
                    </span>
                  </strong>
                </div>
                <button
                  type="button"
                  onClick={goCustomerAction}
                  className="px-5 py-2.5 rounded-full bg-white text-[#141517] hover:bg-white/90 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition shrink-0"
                >
                  <span>Ajukan Kredit</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Promo & Voucher Panel: Matte Obsidian Architectural Panel */}
            <div
              id="promo-section"
              className="lg:col-span-6 p-6 sm:p-8 rounded-[26px] bg-[#16171a] text-white border border-white/10 flex flex-col justify-between gap-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-xl font-semibold text-white">
                    Voucher & Benefit Cabang
                  </h3>
                  <span className="text-xs text-white/55">
                    {activeVouchers.length} program aktif
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  {activeVouchers.slice(0, 4).map((v) => (
                    <div
                      key={v.id}
                      className="rounded-2xl bg-white/[0.06] border border-white/10 hover:border-white/25 transition flex flex-col justify-between overflow-hidden"
                    >
                      {v.image_url && (
                        <div className="aspect-[16/8] w-full overflow-hidden bg-black border-b border-white/10">
                          <img
                            src={v.image_url}
                            alt={v.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="text-white/60 font-medium">
                              {v.category}
                            </span>
                            <span className="font-mono text-white/80 font-semibold">
                              {v.code}
                            </span>
                          </div>
                          <h4 className="font-semibold text-sm text-white leading-snug">
                            {v.title}
                          </h4>
                          {v.discount_label && (
                            <span className="text-xs text-emerald-400 font-medium block">
                              {v.discount_label}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-white/45">
                          Berlaku hingga {v.valid_until || "2026-12-31"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={goCustomerAction}
                className="w-full py-3 rounded-full bg-white text-[#141517] hover:bg-white/90 text-xs font-semibold inline-flex items-center justify-center gap-2 transition"
              >
                <span>Masuk atau Daftar untuk Klaim Voucher</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 3. QUIET HORIZONTAL SERVICE STRIP (No repetitive SaaS box shadows or neon icons) */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 border-t border-black/15 pt-8 gap-8">
            <div className="space-y-2">
              <MapPin className="w-4 h-4 text-[#16171a]" />
              <h3 className="font-display font-semibold text-base text-[#16171a]">
                Test Drive Fleksibel
              </h3>
              <p className="text-xs text-[#555860] leading-relaxed">
                {activeLocations.length || 3} titik uji resmi termasuk{" "}
                {activeLocations[0]?.name || "Showroom Kramat Jati"} dan Home
                Test Drive.
              </p>
            </div>

            <div className="space-y-2">
              <Wrench className="w-4 h-4 text-[#16171a]" />
              <h3 className="font-display font-semibold text-base text-[#16171a]">
                Booking Servis Terjadwal
              </h3>
              <p className="text-xs text-[#555860] leading-relaxed">
                Pilih tanggal, jam, tipe kendaraan, dan catatan keluhan unit
                langsung dari ponsel Anda.
              </p>
            </div>

            <div className="space-y-2">
              <FileDown className="w-4 h-4 text-[#16171a]" />
              <h3 className="font-display font-semibold text-base text-[#16171a]">
                E-Brosur Resmi PDF
              </h3>
              <p className="text-xs text-[#555860] leading-relaxed">
                Unduh brosur spesifikasi, pilihan warna, dan detail fitur
                ADAS/WIND tiap model Wuling.
              </p>
            </div>

            <div className="space-y-2">
              <MessageCircle className="w-4 h-4 text-[#16171a]" />
              <h3 className="font-display font-semibold text-base text-[#16171a]">
                Kontak PIC Showroom
              </h3>
              <p className="text-xs text-[#555860] leading-relaxed">
                Terhubung langsung dengan Sales Consultant, Test Drive Advisor,
                dan Service Advisor cabang.
              </p>
            </div>
          </div>
        </section>

        {/* Fullscreen Image Preview Modal (Triggered from Studio Maximize Button) */}
        {isFullscreenModal && featuredCar && (
          <div
            className="fixed inset-0 z-[110] bg-black/92 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 animate-fade"
            onClick={() => setIsFullscreenModal(false)}
          >
            <button
              type="button"
              onClick={() => setIsFullscreenModal(false)}
              className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition"
              aria-label="Tutup tampilan penuh"
            >
              <X className="w-5 h-5" />
            </button>
            <div
              className="max-w-5xl w-full space-y-3"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={featuredCar.image}
                alt={featuredCar.name}
                className="w-full max-h-[80vh] object-contain rounded-2xl"
              />
              <div className="flex items-center justify-between text-white text-sm px-1">
                <span className="font-display font-semibold">
                  {featuredCar.name}
                </span>
                <span className="text-white/70">
                  {formatRupiah(featuredCar.price)}
                </span>
              </div>
            </div>
          </div>
        )}
      </main>
    </PublicSidebarLayout>
  );
}
