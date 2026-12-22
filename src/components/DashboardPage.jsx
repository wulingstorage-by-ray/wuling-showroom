import React, { useState } from "react";
import { MapPin, Clock, ArrowUpRight } from "lucide-react";
import { formatRupiah } from "../lib/supabaseClient";
import PublicSidebarLayout from "./PublicSidebarLayout";
import ProductVideoShowcase from "./ProductVideoShowcase";

export default function DashboardPage({
  cars,
  currentUser,
  navigateTo,
  handleLogout,
}) {
  const [selectedCategory, setSelectedCategory] = useState("Semua");

  const filteredCars =
    selectedCategory === "Semua"
      ? cars
      : cars.filter((car) => car.category === selectedCategory);

  const showroomPhotoFallback =
    cars?.[0]?.image ||
    "https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=1200&q=80";

  return (
    <PublicSidebarLayout
      activePage="dashboard"
      currentUser={currentUser}
      navigateTo={navigateTo}
      handleLogout={handleLogout}
      headerSubtitle="Profile Cabang Jakarta Timur"
    >
      <main className="max-w-[1380px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-12 space-y-10 sm:space-y-12 animate-enter">
        {/* Profil Cabang */}
        <section className="bg-[#141517] text-white p-5 sm:p-10 rounded-[24px] sm:rounded-[28px] border border-white/10 shadow-[0_24px_70px_rgba(0,0,0,0.28)] space-y-7 sm:space-y-8">
          <div className="grid lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <h1 className="font-display text-2xl sm:text-4xl font-semibold tracking-tight leading-tight">
                Wuling Motors Jakarta Timur
              </h1>

              <p className="text-white/70 leading-relaxed text-sm max-w-xl">
                Dealer resmi 3S yang melayani konsultasi pembelian unit baru,
                servis berkala bersama teknisi tersertifikasi, serta fasilitas
                pengisian daya cepat (EV Fast Charging) sejak 2017.
              </p>

              <div className="grid sm:grid-cols-2 gap-3 pt-1">
                <div className="flex items-start gap-3 p-4 rounded-2xl bg-white/[0.05] border border-white/10">
                  <MapPin className="w-4 h-4 text-white/70 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-xs text-white">
                      Alamat Showroom
                    </h4>
                    <p className="text-xs text-white/65 mt-1 leading-relaxed">
                      Jl. Raya Jakarta-Bogor No.116, Kramat Jati, Jakarta Timur
                      13540
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-2xl bg-white/[0.05] border border-white/10">
                  <Clock className="w-4 h-4 text-white/70 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-xs text-white">
                      Jam Operasional
                    </h4>
                    <p className="text-xs text-white/65 mt-1 leading-relaxed">
                      Senin – Minggu, 08.30 – 19.00 WIB
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border border-white/12 aspect-[16/10] bg-black">
                <img
                  src="https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=1200&q=80"
                  alt="Showroom Wuling Motors Jakarta Timur"
                  onError={(e) => {
                    if (e.currentTarget.src !== showroomPhotoFallback) {
                      e.currentTarget.src = showroomPhotoFallback;
                    }
                  }}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Peta Lokasi */}
          <div className="pt-6 border-t border-white/10 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display font-semibold text-base text-white">
                  Lokasi Showroom Kramat Jati
                </h2>
                <p className="text-xs text-white/60 mt-0.5">
                  Buka rute langsung menuju dealer melalui Google Maps.
                </p>
              </div>

              <a
                href="https://maps.app.goo.gl/K7vfM6yXvgQUVwws9"
                target="_blank"
                rel="noopener noreferrer"
                className="self-start sm:self-center min-h-[44px] px-5 py-2.5 rounded-full bg-white text-[#141517] hover:bg-white/90 text-xs font-semibold inline-flex items-center gap-1.5 transition shrink-0"
              >
                <span>Buka Rute Maps</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>

            <div className="w-full h-56 sm:h-64 rounded-2xl overflow-hidden border border-white/12 bg-black">
              <iframe
                title="Peta Lokasi Wuling Motors Kramat Jati"
                src="https://maps.google.com/maps?q=Jl.%20Raya%20Jakarta-Bogor%20No.116,%20Kramat%20Jati,%20Kota%20Jakarta%20Timur%2013540&t=&z=16&ie=UTF8&iwloc=&output=embed"
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </section>

        {/* Video Produk Resmi */}
        <ProductVideoShowcase />

        {/* Galeri Koleksi Mobil Showroom */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-black/10 pb-5">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#16171a] tracking-tight">
                Koleksi Mobil Cabang
              </h2>
              <p className="text-xs sm:text-sm text-[#555860] mt-1">
                Saring berdasarkan kategori untuk melihat unit siap kirim.
              </p>
            </div>

            <div className="w-full sm:w-auto overflow-x-auto no-scrollbar">
              <div className="inline-flex gap-1.5 p-1 rounded-full bg-black/[0.06]">
                {["Semua", "Electric Vehicle", "SUV", "MPV"].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`min-h-[40px] px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition ${
                      selectedCategory === cat
                        ? "bg-[#141517] text-white font-semibold"
                        : "text-[#3f4249] hover:text-[#141517]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {filteredCars.map((car) => (
              <div
                key={car.id}
                className="bg-[#f7f6f3] rounded-[24px] overflow-hidden border border-black/10 hover:border-black/25 transition flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#141517]">
                    <img
                      src={car.image}
                      alt={car.name}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full studio-glass text-white text-[11px] font-medium">
                      {car.category}
                    </span>
                  </div>

                  <div className="p-5 space-y-1.5">
                    <h3 className="font-display font-semibold text-lg text-[#16171a]">
                      {car.name}
                    </h3>
                    <p className="text-sm font-semibold text-[#16171a]">
                      {formatRupiah(car.price)}
                    </p>
                    <p className="text-xs text-[#555860] line-clamp-2 leading-relaxed pt-1">
                      {car.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-3.5 bg-[#141517] text-white/80 flex items-center justify-between text-xs">
                  <span>{car.range_or_engine}</span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                      Number(car.stock) > 0
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-amber-500/20 text-amber-300"
                    }`}
                  >
                    {Number(car.stock) > 0 ? "Ready" : "Inden"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </PublicSidebarLayout>
  );
}
