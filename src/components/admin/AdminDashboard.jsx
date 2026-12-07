import React from "react";
import { Car, Wrench, Users, Calendar } from "lucide-react";

export default function AdminDashboard({
  cars,
  spareparts,
  employees,
  bookings,
  carCategories,
  partCategories,
  totalCarUnits,
  totalSparepartUnits,
  activeEmployeesCount,
  switchAdminTab,
  handleUpdateBookingStatus,
}) {
  return (
    <>
      {/* 4 Kartu Ringkasan Utama */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div
          onClick={() => switchAdminTab("stok-mobil")}
          className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-red-300 cursor-pointer transition shadow-xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Total Stok Mobil
            </span>
            <div className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center">
              <Car className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">
            {totalCarUnits} Unit
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Dari {cars.length} model kendaraan
          </p>
        </div>

        <div
          onClick={() => switchAdminTab("stok-sparepart")}
          className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-amber-300 cursor-pointer transition shadow-xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Total Stok Sparepart
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Wrench className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">
            {totalSparepartUnits} Pcs
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Dalam {partCategories.length} kategori gudang
          </p>
        </div>

        <div
          onClick={() => switchAdminTab("karyawan")}
          className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-sky-300 cursor-pointer transition shadow-xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Data Karyawan
            </span>
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">
            {employees.length} Orang
          </p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">
            {activeEmployeesCount} Karyawan Aktif
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Jadwal Test Drive
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">
            {bookings.length} Jadwal
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Pengajuan pelanggan masuk
          </p>
        </div>
      </div>

      {/* Ringkasan Stok per Kategori Mobil & Sparepart */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900">
              Ringkasan Stok Mobil per Jenis
            </h3>
            <button
              onClick={() => switchAdminTab("stok-mobil")}
              className="text-xs font-semibold text-red-600 hover:underline"
            >
              Kelola Mobil →
            </button>
          </div>

          <div className="space-y-3">
            {carCategories.map((cat) => {
              const itemsInCat = cars.filter((c) => c.category === cat);
              const unitSum = itemsInCat.reduce(
                (s, c) => s + Number(c.stock || 0),
                0,
              );
              return (
                <div
                  key={cat}
                  className="flex items-center justify-between p-3 rounded-xl bg-stone-50 border border-slate-100"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-800">
                      {cat}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {itemsInCat.length} model tersedia
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-900">
                    {unitSum} Unit
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900">
              Ringkasan Stok Sparepart per Kategori
            </h3>
            <button
              onClick={() => switchAdminTab("stok-sparepart")}
              className="text-xs font-semibold text-red-600 hover:underline"
            >
              Kelola Sparepart →
            </button>
          </div>

          <div className="space-y-2.5">
            {partCategories.map((cat) => {
              const partsInCat = spareparts.filter((p) => p.category === cat);
              const qtySum = partsInCat.reduce(
                (s, p) => s + Number(p.stock || 0),
                0,
              );
              return (
                <div
                  key={cat}
                  className="flex items-center justify-between p-2.5 px-3.5 rounded-xl bg-stone-50 border border-slate-100"
                >
                  <span className="text-xs font-semibold text-slate-700">
                    {cat}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-900">
                    {qtySum} Pcs
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Ringkasan Data Karyawan */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base text-slate-900">
            Daftar Karyawan Cabang
          </h3>
          <button
            onClick={() => switchAdminTab("karyawan")}
            className="text-xs font-semibold text-red-600 hover:underline"
          >
            Lihat Semua Karyawan →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="p-3">NIP</th>
                <th className="p-3">Nama Karyawan</th>
                <th className="p-3">Jabatan</th>
                <th className="p-3">Divisi</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {employees.slice(0, 4).map((emp) => (
                <tr key={emp.id}>
                  <td className="p-3 font-mono text-slate-500">{emp.nip}</td>
                  <td className="p-3 font-semibold text-slate-900">
                    {emp.name}
                  </td>
                  <td className="p-3 text-slate-600">{emp.role}</td>
                  <td className="p-3">{emp.department}</td>
                  <td className="p-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-semibold ${
                        emp.status === "Aktif"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {emp.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pengajuan Test Drive Pelanggan */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <h3 className="font-bold text-base text-slate-900">
          Pengajuan Test Drive Pelanggan
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="p-3">Pelanggan</th>
                <th className="p-3">Unit Mobil</th>
                <th className="p-3">Jadwal</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td className="p-3">
                    <div className="font-semibold text-slate-900">
                      {b.customer_name}
                    </div>
                    <div className="text-slate-500">{b.phone}</div>
                  </td>
                  <td className="p-3 font-medium">{b.car_name}</td>
                  <td className="p-3">
                    {b.booking_date} ({b.booking_time})
                  </td>
                  <td className="p-3">
                    <span
                      className={`px-2.5 py-1 rounded-full font-semibold ${
                        b.status === "Confirmed"
                          ? "bg-emerald-50 text-emerald-700"
                          : b.status === "Rejected"
                            ? "bg-red-50 text-red-700"
                            : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>
                  <td className="p-3 text-right space-x-2">
                    <button
                      onClick={() =>
                        handleUpdateBookingStatus(b.id, "Confirmed")
                      }
                      className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                    >
                      Setujui
                    </button>
                    <button
                      onClick={() =>
                        handleUpdateBookingStatus(b.id, "Rejected")
                      }
                      className="px-3 py-1 rounded-lg bg-stone-100 hover:bg-red-50 hover:text-red-600 text-slate-600 font-semibold"
                    >
                      Tolak
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
