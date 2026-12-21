import React, { useState } from "react";
import { MapPin, Clock, Award, ExternalLink } from "lucide-react";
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

  return (
    <PublicSidebarLayout
      activePage="dashboard"
      currentUser={currentUser}
      navigateTo={navigateTo}
      handleLogout={handleLogout}
      headerSubtitle="Profile Cabang Jakarta Timur"
    >
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10 animate-enter">
        {/* Profil Perusahaan, Foto Showroom & Mini Google Maps */}
        <section className="wuling-dark-section text-white p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-2xl shadow-slate-950/25 space-y-8">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/20 border border-red-500/40 text-red-200 text-xs font-semibold">
                <Award className="w-4 h-4 text-red-400" />
                <span>Dealer Resmi 3S (Sales, Service, Sparepart)</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-bold text-white leading-snug">
                Profile Cabang Wuling Motors Jakarta Timur
              </h2>

              <p className="text-slate-300 leading-relaxed text-sm">
                Beroperasi sejak 2017, cabang kami melayani konsultasi pembelian
                mobil baru, perawatan berkala dengan teknisi tersertifikasi,
                serta fasilitas pengisian daya cepat (EV Fast Charging) untuk
                seluruh pengguna kendaraan listrik Wuling.
              </p>

              <div className="grid sm:grid-cols-2 gap-3 pt-2">
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white/5 border border-white/10">
                  <MapPin className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-xs text-white">
                      Alamat Cabang
                    </h4>
                    <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                      Jl. Raya Jakarta-Bogor No.116, RT.10/RW.10, Kramat Jati,
                      Kec. Kramat Jati, Kota Jakarta Timur, DKI Jakarta 13540
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white/5 border border-white/10">
                  <Clock className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-xs text-white">
                      Jam Operasional
                    </h4>
                    <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                      Senin – Minggu: 08.30 – 19.00 WIB
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border border-white/15 aspect-[16/10] bg-black shadow-lg">
                <img
                  src="https://images.unsplash.com/photo-1562141961-b5d1855d7f30?auto=format&fit=crop&w=1200&q=80"
                  alt="Gedung Showroom Wuling"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Mini Google Maps Lokasi Showroom */}
          <div className="pt-6 border-t border-white/10 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-sm text-white flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-red-400" />
                  <span>Peta Lokasi Showroom (Kramat Jati, Jakarta Timur)</span>
                </h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  Klik &ldquo;Buka Rute Maps&rdquo; untuk petunjuk arah langsung
                  melalui Google Maps
                </p>
              </div>

              <a
                href="https://maps.app.goo.gl/K7vfM6yXvgQUVwws9"
                target="_blank"
                rel="noopener noreferrer"
                className="self-start sm:self-center px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition shrink-0"
              >
                <span>Buka Rute Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="w-full h-56 sm:h-64 rounded-2xl overflow-hidden border border-white/15 bg-slate-900">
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

        {/* Video Produk Unggulan Showroom */}
        <ProductVideoShowcase variant="card" />

        {/* Galeri Koleksi Mobil dengan Filter Kategori Interaktif */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-red-600 block">
                Showroom Line-Up
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                Koleksi Mobil di Showroom
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Pilih kategori untuk melihat unit yang tersedia di cabang ini
              </p>
            </div>

            {/* Filter Interaktif */}
            <div className="flex flex-wrap gap-2">
              {["Semua", "Electric Vehicle", "SUV", "MPV"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                    selectedCategory === cat
                      ? "bg-slate-900 text-white shadow-sm"
                      : "bg-white/90 border border-slate-300 text-slate-700 hover:bg-white"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCars.map((car) => (
              <div
                key={car.id}
                className="bg-white/95 rounded-2xl overflow-hidden border border-slate-300/80 shadow-md hover:shadow-xl hover:border-red-400/70 transition flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[16/10] overflow-hidden bg-slate-900">
                    <img
                      src={car.image}
                      alt={car.name}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-slate-950/85 text-white border border-white/15 text-[11px] font-semibold">
                      {car.category}
                    </span>
                  </div>

                  <div className="p-5 space-y-2">
                    <h4 className="font-bold text-base text-slate-900">
                      {car.name}
                    </h4>
                    <p className="text-red-600 font-bold text-base">
                      {formatRupiah(car.price)}
                    </p>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {car.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-3 bg-[#141923] text-slate-200 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span>{car.range_or_engine}</span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      Number(car.stock) > 0
                        ? "bg-emerald-600/25 text-emerald-300"
                        : "bg-amber-600/25 text-amber-300"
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
