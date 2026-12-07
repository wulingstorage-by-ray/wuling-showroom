import React, { useState } from "react";
import {
  Home,
  LogIn,
  UserPlus,
  MapPin,
  Clock,
  Award,
  ExternalLink,
} from "lucide-react";
import { formatRupiah } from "../lib/supabaseClient";
import WulingLogo from "./WulingLogo";

export default function DashboardPage({ cars, navigateTo }) {
  const [selectedCategory, setSelectedCategory] = useState("Semua");

  const filteredCars =
    selectedCategory === "Semua"
      ? cars
      : cars.filter((car) => car.category === selectedCategory);

  return (
    <div className="min-h-screen bg-stone-50 text-slate-800">
      {/* Navbar Halaman Dashboard Cabang */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-9 rounded-lg bg-red-50 border border-red-100 flex items-center justify-center shrink-0">
              <WulingLogo className="w-7 h-4" />
            </div>
            <div>
              <span className="font-bold text-sm sm:text-base text-slate-900 block leading-none">
                Wuling Motors Jakarta Timur
              </span>
              <span className="text-[11px] text-slate-500">
                Profil Cabang & Galeri Kendaraan
              </span>
            </div>
          </div>

          {/* Navigasi kembali ke Welcome, Register, dan Login */}
          <nav className="flex items-center gap-3 sm:gap-5">
            <button
              onClick={() => navigateTo("welcome")}
              className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-600 hover:text-red-600 transition"
            >
              <Home className="w-4 h-4" />
              <span>Welcome</span>
            </button>

            <button
              onClick={() => navigateTo("register")}
              className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-600 hover:text-red-600 transition"
            >
              <UserPlus className="w-4 h-4" />
              <span>Register</span>
            </button>

            <button
              onClick={() => navigateTo("login")}
              className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition"
            >
              <LogIn className="w-4 h-4" />
              <span>Login</span>
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10 space-y-12">
        {/* Profil Perusahaan, Foto Showroom & Mini Google Maps */}
        <section className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-8">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-red-700 text-xs font-semibold">
                <Award className="w-4 h-4 text-red-600" />
                <span>Dealer Resmi 3S (Sales, Service, Sparepart)</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-snug">
                Tentang Showroom Wuling Cabang Jakarta Timur
              </h2>

              <p className="text-slate-600 leading-relaxed text-sm">
                Beroperasi sejak 2017, cabang kami melayani konsultasi pembelian
                mobil baru, perawatan berkala dengan teknisi tersertifikasi,
                penyediaan suku cadang asli, serta fasilitas pengisian daya
                cepat (EV Fast Charging) untuk seluruh pengguna kendaraan
                listrik Wuling.
              </p>

              <div className="grid sm:grid-cols-2 gap-3 pt-2">
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-stone-50 border border-slate-100">
                  <MapPin className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-xs text-slate-900">
                      Alamat Cabang
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      Jl. Raya Jakarta-Bogor No.116, RT.10/RW.10, Kramat Jati,
                      Kec. Kramat Jati, Kota Jakarta Timur, DKI Jakarta 13540
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-stone-50 border border-slate-100">
                  <Clock className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-xs text-slate-900">
                      Jam Operasional
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      Senin – Minggu: 08.30 – 19.00 WIB
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-xl overflow-hidden border border-slate-200 aspect-[16/10] bg-stone-100">
                <img
                  src="https://images.unsplash.com/photo-1562141961-b5d1855d7f30?auto=format&fit=crop&w=1200&q=80"
                  alt="Gedung Showroom Wuling"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Mini Google Maps Lokasi Showroom */}
          <div className="pt-6 border-t border-slate-100 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-red-600" />
                  <span>Peta Lokasi Showroom (Kramat Jati, Jakarta Timur)</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Klik "Buka Rute Maps" untuk petunjuk arah langsung melalui
                  Google Maps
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

            <div className="w-full h-56 sm:h-64 rounded-xl overflow-hidden border border-slate-200 bg-stone-100">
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

        {/* Galeri Koleksi Mobil dengan Filter Kategori Interaktif */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                Koleksi Mobil di Showroom
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Pilih kategori untuk melihat unit yang tersedia di cabang ini
              </p>
            </div>

            {/* Filter Interaktif */}
            <div className="flex flex-wrap gap-2">
              {["Semua", "Electric Vehicle", "SUV", "MPV"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                    selectedCategory === cat
                      ? "bg-red-600 text-white"
                      : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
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
                className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[16/10] overflow-hidden bg-stone-100">
                    <img
                      src={car.image}
                      alt={car.name}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-white/95 text-slate-800 text-[11px] font-semibold">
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

                <div className="px-5 py-3 bg-stone-50/70 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>{car.range_or_engine}</span>
                  <span className="font-semibold text-emerald-700">
                    Ready: {car.stock} Unit
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
