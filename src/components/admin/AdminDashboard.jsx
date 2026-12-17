import React, { useState } from "react";
import {
  Car,
  Wrench,
  Bell,
  Calendar,
  ArrowRight,
  MapPin,
  Plus,
  Edit3,
  Trash2,
  Power,
  Save,
  X,
  ClipboardList,
  Gauge,
  Sparkles,
} from "lucide-react";
import { formatRupiah } from "../../lib/supabaseClient";

export default function AdminDashboard({
  cars,
  spareparts,
  bookings,
  serviceBookings = [],
  requests = [],
  testDriveLocations = [],
  onAddTestLocation,
  onUpdateTestLocation,
  onDeleteTestLocation,
  carCategories,
  partCategories,
  totalCarUnits,
  totalSparepartUnits,
  unreadNotifCount = 0,
  pendingRequestsCount = 0,
  pendingBookingsCount = 0,
  pendingServiceCount = 0,
  switchAdminTab,
  handleUpdateBookingStatus,
  onUpdateServiceStatus,
  requestConfirm,
  showToast,
}) {
  const [newLocForm, setNewLocForm] = useState({
    name: "",
    address: "",
    hours: "08:30 - 17:00 WIB",
    note: "",
  });
  const [isAddLocOpen, setIsAddLocOpen] = useState(false);
  const [editingLoc, setEditingLoc] = useState(null);
  const [serviceReplyNotes, setServiceReplyNotes] = useState({});

  const handleSaveNewLocation = async (e) => {
    e.preventDefault();
    if (!newLocForm.name.trim()) {
      showToast?.("Nama lokasi test drive wajib diisi!", "error");
      return;
    }
    const payload = {
      name: newLocForm.name.trim(),
      address: newLocForm.address.trim(),
      hours: newLocForm.hours.trim() || "08:30 - 17:00 WIB",
      note: newLocForm.note.trim(),
      is_active: true,
    };
    const commitAdd = async () => {
      const ok = await onAddTestLocation?.(payload);
      if (ok !== false) {
        setNewLocForm({
          name: "",
          address: "",
          hours: "08:30 - 17:00 WIB",
          note: "",
        });
        setIsAddLocOpen(false);
      }
    };
    if (requestConfirm) {
      requestConfirm({
        title: "Tambah Lokasi Test Drive?",
        message: `Apakah Anda yakin ingin menambahkan lokasi test drive "${payload.name}" ke pilihan customer?`,
        confirmLabel: "Ya, Tambahkan",
        tone: "primary",
        onConfirm: commitAdd,
      });
      return;
    }
    await commitAdd();
  };

  const handleSaveEditedLocation = async (e) => {
    e.preventDefault();
    if (!editingLoc || !editingLoc.name.trim()) return;
    const payload = {
      ...editingLoc,
      name: editingLoc.name.trim(),
      address: editingLoc.address.trim(),
      hours: editingLoc.hours.trim() || "08:30 - 17:00 WIB",
      note: editingLoc.note.trim(),
    };
    const commitEdit = async () => {
      const ok = await onUpdateTestLocation?.(payload);
      if (ok !== false) setEditingLoc(null);
    };
    if (requestConfirm) {
      requestConfirm({
        title: "Simpan Perubahan Lokasi Test Drive?",
        message: `Simpan pembaruan lokasi "${payload.name}"?`,
        confirmLabel: "Ya, Simpan",
        tone: "primary",
        onConfirm: commitEdit,
      });
      return;
    }
    await commitEdit();
  };

  return (
    <>
      {(unreadNotifCount > 0 ||
        pendingBookingsCount > 0 ||
        pendingServiceCount > 0) && (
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
                <strong>{unreadNotifCount}</strong> notifikasi belum dibaca •{" "}
                <strong>{pendingRequestsCount}</strong> pembelian pending •{" "}
                <strong>{pendingBookingsCount}</strong> test drive pending •{" "}
                <strong>{pendingServiceCount}</strong> booking servis pending.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-center">
            {pendingServiceCount > 0 && (
              <button
                type="button"
                onClick={() => switchAdminTab("booking-servis")}
                className="px-3.5 py-2 rounded-xl bg-white border border-red-200 hover:bg-red-100 text-red-700 text-xs font-semibold inline-flex items-center gap-1.5 transition"
              >
                <span>Cek Booking Servis</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => switchAdminTab("notifikasi")}
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"
            >
              <span>Buka Notifikasi</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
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

      {/* Pengaturan Lokasi Test Drive di Dashboard Admin */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-red-600" />
              <span>Pengaturan Lokasi Test Drive ({testDriveLocations.length})</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Atur titik lokasi atau rute Test Drive yang tampil pada formulir
              reservasi pelanggan.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsAddLocOpen((v) => !v)}
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition self-start sm:self-center"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isAddLocOpen ? "Tutup Form" : "Tambah Lokasi"}</span>
          </button>
        </div>

        {isAddLocOpen && (
          <form
            onSubmit={handleSaveNewLocation}
            className="p-4 rounded-xl bg-stone-50 border border-slate-200 grid sm:grid-cols-2 gap-3 text-xs"
          >
            <input
              type="text"
              required
              placeholder="Nama Lokasi (mis. Area Parkir Mall Bassura)"
              value={newLocForm.name}
              onChange={(e) =>
                setNewLocForm({ ...newLocForm, name: e.target.value })
              }
              className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-300"
            />
            <input
              type="text"
              required
              placeholder="Alamat Lengkap Lokasi"
              value={newLocForm.address}
              onChange={(e) =>
                setNewLocForm({ ...newLocForm, address: e.target.value })
              }
              className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-300"
            />
            <input
              type="text"
              placeholder="Jam Operasional (mis. 09:00 - 17:00 WIB)"
              value={newLocForm.hours}
              onChange={(e) =>
                setNewLocForm({ ...newLocForm, hours: e.target.value })
              }
              className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-300"
            />
            <input
              type="text"
              placeholder="Keterangan rute / fasilitas (opsional)"
              value={newLocForm.note}
              onChange={(e) =>
                setNewLocForm({ ...newLocForm, note: e.target.value })
              }
              className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-300"
            />
            <div className="sm:col-span-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAddLocOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-red-600 text-white font-semibold"
              >
                Simpan Lokasi
              </button>
            </div>
          </form>
        )}

        <div className="grid md:grid-cols-3 gap-3.5">
          {testDriveLocations.map((loc) => (
            <div
              key={loc.id}
              className={`p-4 rounded-xl border space-y-2.5 text-xs flex flex-col justify-between ${
                loc.is_active !== false
                  ? "bg-stone-50 border-slate-200"
                  : "bg-slate-100/80 border-slate-200 opacity-75"
              }`}
            >
              {editingLoc && String(editingLoc.id) === String(loc.id) ? (
                <form onSubmit={handleSaveEditedLocation} className="space-y-2">
                  <input
                    type="text"
                    required
                    value={editingLoc.name}
                    onChange={(e) =>
                      setEditingLoc({ ...editingLoc, name: e.target.value })
                    }
                    className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold"
                  />
                  <input
                    type="text"
                    required
                    value={editingLoc.address}
                    onChange={(e) =>
                      setEditingLoc({ ...editingLoc, address: e.target.value })
                    }
                    className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs"
                  />
                  <input
                    type="text"
                    value={editingLoc.hours}
                    onChange={(e) =>
                      setEditingLoc({ ...editingLoc, hours: e.target.value })
                    }
                    className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs"
                  />
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="submit"
                      className="flex-1 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold inline-flex items-center justify-center gap-1"
                    >
                      <Save className="w-3 h-3" />
                      <span>Simpan</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingLoc(null)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-slate-900 leading-snug">
                        {loc.name}
                      </h4>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                          loc.is_active !== false
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {loc.is_active !== false ? "Aktif" : "Nonaktif"}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600">{loc.address}</p>
                    {loc.hours && (
                      <p className="text-[10.5px] text-slate-400">
                        {loc.hours}
                      </p>
                    )}
                    {loc.note && (
                      <p className="text-[11px] text-slate-500 pt-1">
                        {loc.note}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-slate-200/70">
                    <button
                      type="button"
                      onClick={() => {
                        const nextActive = loc.is_active === false;
                        const runToggle = () =>
                          onUpdateTestLocation?.({
                            ...loc,
                            is_active: nextActive,
                          });
                        if (requestConfirm) {
                          requestConfirm({
                            title: nextActive
                              ? "Aktifkan Lokasi Test Drive?"
                              : "Nonaktifkan Lokasi Test Drive?",
                            message: `${nextActive ? "Aktifkan" : "Nonaktifkan"} lokasi "${loc.name}" di pilihan customer?`,
                            confirmLabel: nextActive
                              ? "Ya, Aktifkan"
                              : "Ya, Nonaktifkan",
                            tone: nextActive ? "primary" : "danger",
                            onConfirm: runToggle,
                          });
                        } else {
                          runToggle();
                        }
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-[11px] font-semibold inline-flex items-center gap-1"
                    >
                      <Power className="w-3 h-3" />
                      <span>
                        {loc.is_active !== false ? "Nonaktifkan" : "Aktifkan"}
                      </span>
                    </button>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setEditingLoc({ ...loc })}
                        className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700"
                        title="Edit Lokasi"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const runDel = () => onDeleteTestLocation?.(loc.id);
                          if (requestConfirm) {
                            requestConfirm({
                              title: "Hapus Lokasi Test Drive?",
                              message: `Apakah Anda yakin ingin menghapus lokasi "${loc.name}"?`,
                              confirmLabel: "Ya, Hapus",
                              tone: "danger",
                              onConfirm: runDel,
                            });
                          } else {
                            runDel();
                          }
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
                        title="Hapus Lokasi"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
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
                    {b.test_location && (
                      <div className="text-red-700 font-medium inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>{b.test_location}</span>
                      </div>
                    )}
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
                    <th className="p-3">Lokasi Test Drive</th>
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
                      <td className="p-3 text-slate-600">
                        {b.test_location || "Showroom Wuling Kramat Jati"}
                      </td>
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

      {/* Update Booking Servis Pelanggan langsung di Dashboard Admin */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-red-600" />
              <span>
                Update Booking Servis Pelanggan ({serviceBookings.length})
              </span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Perbarui status jadwal servis (Setujui / Selesai / Tolak) dan
              catatan Service Advisor langsung dari Dashboard Admin.
            </p>
          </div>
          <button
            type="button"
            onClick={() => switchAdminTab("booking-servis")}
            className="text-xs font-semibold text-red-600 hover:underline self-start sm:self-center"
          >
            Buka Halaman Servis →
          </button>
        </div>

        {serviceBookings.length === 0 ? (
          <div className="p-6 rounded-xl bg-stone-50 border border-dashed border-slate-200 text-center text-xs text-slate-500">
            Belum ada pengajuan Booking Servis dari pelanggan.
          </div>
        ) : (
          <>
            {/* Kartu Mobile (< md) */}
            <div className="md:hidden space-y-3">
              {serviceBookings.map((sb) => (
                <div
                  key={sb.id}
                  className="p-4 rounded-xl bg-stone-50 border border-slate-200 space-y-3 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-slate-900 truncate">
                        {sb.customer_name}
                      </div>
                      <div className="text-slate-500">{sb.phone}</div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full font-semibold shrink-0 ${
                        sb.status === "Confirmed"
                          ? "bg-emerald-50 text-emerald-700"
                          : sb.status === "Completed"
                            ? "bg-sky-50 text-sky-700"
                            : sb.status === "Rejected"
                              ? "bg-red-50 text-red-700"
                              : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {sb.status === "Completed" ? "Selesai" : sb.status}
                    </span>
                  </div>

                  <div className="space-y-1 pt-2 border-t border-slate-200/70">
                    <div className="font-semibold text-slate-800">
                      {sb.vehicle_type} •{" "}
                      <span className="inline-flex items-center gap-1 text-slate-600 font-normal">
                        <Gauge className="w-3 h-3" />
                        {Number(sb.current_km || 0).toLocaleString("id-ID")} km
                      </span>
                    </div>
                    <div className="text-slate-500">
                      Jadwal: {sb.service_day ? `${sb.service_day}, ` : ""}
                      {sb.service_date} ({sb.service_time} WIB)
                    </div>
                    {sb.complaint && (
                      <div className="text-slate-600">
                        Keluhan: {sb.complaint}
                      </div>
                    )}
                    {sb.voucher_code && (
                      <div className="text-amber-800 font-semibold inline-flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        <span>Voucher: {sb.voucher_code}</span>
                      </div>
                    )}
                  </div>

                  <input
                    type="text"
                    placeholder="Catatan update servis (opsional)..."
                    value={
                      serviceReplyNotes[sb.id] ?? sb.admin_reply ?? ""
                    }
                    onChange={(e) =>
                      setServiceReplyNotes({
                        ...serviceReplyNotes,
                        [sb.id]: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-xs"
                  />

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateServiceStatus?.(
                          sb.id,
                          "Confirmed",
                          serviceReplyNotes[sb.id] ??
                            sb.admin_reply ??
                            "Jadwal servis dikonfirmasi Admin.",
                        )
                      }
                      className="py-2 px-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition text-center"
                    >
                      Setujui
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateServiceStatus?.(
                          sb.id,
                          "Completed",
                          serviceReplyNotes[sb.id] ??
                            sb.admin_reply ??
                            "Servis kendaraan selesai dikerjakan.",
                        )
                      }
                      className="py-2 px-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold transition text-center"
                    >
                      Selesai
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateServiceStatus?.(
                          sb.id,
                          "Rejected",
                          serviceReplyNotes[sb.id] ??
                            sb.admin_reply ??
                            "Jadwal servis ditolak / penuh.",
                        )
                      }
                      className="py-2 px-2 rounded-lg bg-white border border-slate-200 hover:bg-red-50 hover:text-red-600 text-slate-700 font-semibold transition text-center"
                    >
                      Tolak
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Tabel Desktop (>= md) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-xs">
                <thead className="bg-stone-50 text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="p-3">Pelanggan</th>
                    <th className="p-3">Kendaraan &amp; KM</th>
                    <th className="p-3">Jadwal &amp; Keluhan</th>
                    <th className="p-3">Status &amp; Catatan</th>
                    <th className="p-3 text-right">Update Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {serviceBookings.map((sb) => (
                    <tr key={sb.id} className="align-top">
                      <td className="p-3">
                        <div className="font-semibold text-slate-900">
                          {sb.customer_name}
                        </div>
                        <div className="text-slate-500">{sb.phone}</div>
                      </td>
                      <td className="p-3">
                        <div className="font-medium text-slate-900">
                          {sb.vehicle_type}
                        </div>
                        <div className="text-slate-500">
                          {Number(sb.current_km || 0).toLocaleString("id-ID")}{" "}
                          km
                        </div>
                        {sb.voucher_code && (
                          <span className="inline-block mt-1 px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-[10px] font-bold text-amber-800">
                            Kupon: {sb.voucher_code}
                          </span>
                        )}
                      </td>
                      <td className="p-3 space-y-1">
                        <div className="font-medium whitespace-nowrap">
                          {sb.service_day ? `${sb.service_day}, ` : ""}
                          {sb.service_date} ({sb.service_time} WIB)
                        </div>
                        <div className="text-slate-500">
                          {sb.complaint ? `Keluhan: ${sb.complaint}` : "Servis rutin (tanpa keluhan)"}
                        </div>
                      </td>
                      <td className="p-3 space-y-1.5 min-w-[180px]">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full font-semibold ${
                            sb.status === "Confirmed"
                              ? "bg-emerald-50 text-emerald-700"
                              : sb.status === "Completed"
                                ? "bg-sky-50 text-sky-700"
                                : sb.status === "Rejected"
                                  ? "bg-red-50 text-red-700"
                                  : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {sb.status === "Completed" ? "Selesai" : sb.status}
                        </span>
                        <input
                          type="text"
                          placeholder="Catatan Admin..."
                          value={
                            serviceReplyNotes[sb.id] ?? sb.admin_reply ?? ""
                          }
                          onChange={(e) =>
                            setServiceReplyNotes({
                              ...serviceReplyNotes,
                              [sb.id]: e.target.value,
                            })
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg bg-stone-50 border border-slate-200 text-[11px]"
                        />
                      </td>
                      <td className="p-3 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateServiceStatus?.(
                                sb.id,
                                "Confirmed",
                                serviceReplyNotes[sb.id] ??
                                  sb.admin_reply ??
                                  "Jadwal servis dikonfirmasi Admin.",
                              )
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition"
                          >
                            Setujui
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateServiceStatus?.(
                                sb.id,
                                "Completed",
                                serviceReplyNotes[sb.id] ??
                                  sb.admin_reply ??
                                  "Servis kendaraan selesai dikerjakan.",
                              )
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold transition"
                          >
                            Selesai
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateServiceStatus?.(
                                sb.id,
                                "Rejected",
                                serviceReplyNotes[sb.id] ??
                                  sb.admin_reply ??
                                  "Jadwal servis ditolak / penuh.",
                              )
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-red-50 hover:text-red-600 text-slate-600 font-semibold transition"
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
