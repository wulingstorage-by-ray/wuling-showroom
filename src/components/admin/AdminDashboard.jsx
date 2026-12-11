import React from "react";
import { Car, Wrench, Bell, Calendar, ArrowRight } from "lucide-react";
import { formatRupiah } from "../../lib/supabaseClient";

export default function AdminDashboard({
  cars,
  spareparts,
  bookings,
  requests = [],
  carCategories,
  partCategories,
  totalCarUnits,
  totalSparepartUnits,
  unreadNotifCount = 0,
  pendingRequestsCount = 0,
  pendingBookingsCount = 0,
  switchAdminTab,
  handleUpdateBookingStatus,
}) {
  return (
    <>
      {(unreadNotifCount > 0 || pendingBookingsCount > 0) && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-enter">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Ada Notifikasi Baru Menunggu Tinjauan
              </h3>
              <p className="text-xs text-slate-600">
                <strong>{unreadNotifCount}</strong> notifikasi permintaan belum
                dibaca • <strong>{pendingRequestsCount}</strong> pembelian pending
                • <strong>{pendingBookingsCount}</strong> test drive menunggu
                konfirmasi.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => switchAdminTab("notifikasi")}
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition shrink-0 self-start sm:self-center"
          >
            <span>Buka Notifikasi</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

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
          onClick={() => switchAdminTab("notifikasi")}
          className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-red-300 cursor-pointer transition shadow-xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Notifikasi Masuk
            </span>
            <div className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center">
              <Bell className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">
            {unreadNotifCount} Belum Dibaca
          </p>
          <p className="text-[11px] text-red-600 font-medium mt-1">
            {pendingRequestsCount} permintaan barang menunggu respon
          </p>
        </div>

        <div
          onClick={() => switchAdminTab("notifikasi")}
          className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-emerald-300 cursor-pointer transition shadow-xs"
        >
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
            {pendingBookingsCount} menunggu persetujuan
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

      {/* Notifikasi & Permintaan Barang Terbaru */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base text-slate-900">
            Notifikasi Permintaan Barang Terbaru
          </h3>
          <button
            onClick={() => switchAdminTab("notifikasi")}
            className="text-xs font-semibold text-red-600 hover:underline"
          >
            Lihat Semua Notifikasi →
          </button>
        </div>

        {requests.length === 0 ? (
          <div className="p-6 rounded-xl bg-stone-50 border border-dashed border-slate-200 text-center text-xs text-slate-500">
            Belum ada permintaan pembelian barang dari customer.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-xs">
              <thead className="bg-stone-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="p-3">Customer</th>
                  <th className="p-3">Barang</th>
                  <th className="p-3">Jumlah & Total</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Kondisi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.slice(0, 5).map((req) => (
                  <tr
                    key={req.id}
                    className={!req.admin_read ? "bg-red-50/40" : undefined}
                  >
                    <td className="p-3">
                      <div className="font-semibold text-slate-900">
                        {req.customer_name}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {req.customer_email}
                      </div>
                    </td>
                    <td className="p-3 font-medium text-slate-800">
                      {req.item_name}{" "}
                      <span className="text-[11px] text-slate-400">
                        ({req.item_type})
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="font-semibold text-slate-900">
                        {req.quantity} {req.item_type === "Mobil" ? "Unit" : "Pcs"}
                      </div>
                      {Number(req.total_price) > 0 && (
                        <div className="text-[11px] text-red-600 font-semibold">
                          {formatRupiah(req.total_price)}
                        </div>
                      )}
                    </td>
                    <td className="p-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-semibold ${
                          req.status === "Disetujui"
                            ? "bg-emerald-50 text-emerald-700"
                            : req.status === "Ditolak"
                              ? "bg-red-50 text-red-700"
                              : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {req.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      {!req.admin_read ? (
                        <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold">
                          Baru
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-400">
                          Dibaca
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pengajuan Test Drive Pelanggan */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-4">
        <h3 className="font-bold text-base text-slate-900">
          Pengajuan Test Drive Pelanggan
        </h3>

        {bookings.length === 0 ? (
          <div className="p-6 rounded-xl bg-stone-50 border border-dashed border-slate-200 text-center text-xs text-slate-500">
            Belum ada pengajuan Test Drive dari pelanggan.
          </div>
        ) : (
          <>
            {/* Tampilan Kartu Mobile (< md) agar kolom pelanggan tidak terpotong & tombol Setujui/Tolak rapi */}
            <div className="md:hidden space-y-3">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="p-4 rounded-xl bg-stone-50 border border-slate-200 space-y-3 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-slate-900 truncate">
                        {b.customer_name}
                      </div>
                      <div className="text-slate-500">{b.phone}</div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full font-semibold shrink-0 ${
                        b.status === "Confirmed"
                          ? "bg-emerald-50 text-emerald-700"
                          : b.status === "Rejected"
                            ? "bg-red-50 text-red-700"
                            : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>

                  <div className="space-y-1 pt-2 border-t border-slate-200/70">
                    <div className="font-semibold text-slate-800">
                      {b.car_name}
                    </div>
                    <div className="text-slate-500">
                      Jadwal: {b.booking_date} ({b.booking_time})
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateBookingStatus(b.id, "Confirmed")
                      }
                      className="py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition text-center"
                    >
                      Setujui
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateBookingStatus(b.id, "Rejected")
                      }
                      className="py-2 px-3 rounded-lg bg-white border border-slate-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200 text-slate-700 font-semibold transition text-center"
                    >
                      Tolak
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Tampilan Tabel Desktop (>= md) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-xs">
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
                      <td className="p-3 whitespace-nowrap">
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
                      <td className="p-3 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateBookingStatus(b.id, "Confirmed")
                            }
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition"
                          >
                            Setujui
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateBookingStatus(b.id, "Rejected")
                            }
                            className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-red-50 hover:text-red-600 text-slate-600 font-semibold transition"
                          >
                            Tolak
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </>
  );
}
