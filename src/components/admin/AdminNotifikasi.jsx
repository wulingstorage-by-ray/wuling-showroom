import React, { useState } from "react";
import {
  Bell,
  CheckCircle2,
  XCircle,
  CheckCheck,
  Package,
  Clock,
  AlertTriangle,
  Calendar,
  Search,
  FileDown,
  X,
  RotateCcw,
  MapPin,
  Wrench,
  Ticket,
} from "lucide-react";
import { formatRupiah } from "../../lib/supabaseClient";

export default function AdminNotifikasi({
  requests = [],
  brochureDownloads = [],
  bookings = [],
  serviceBookings = [],
  voucherClaims = [],
  cars = [],
  spareparts = [],
  onReplyRequest,
  onMarkAdminRead,
  onMarkBrochureRead,
  onMarkAllAdminRead,
  onUpdateBookingStatus,
  onUpdateServiceStatus,
}) {
  const [replyNotes, setReplyNotes] = useState({});
  const [typeFilter, setTypeFilter] = useState("Semua"); // "Semua" | "Pengajuan" | "Download Brosur"
  const [statusFilter, setStatusFilter] = useState("Semua"); // "Semua" | "Belum Dibaca" | "Pending" | "Selesai"
  const [searchQuery, setSearchQuery] = useState("");

  const getCurrentStock = (req) => {
    if (req.item_type === "Mobil") {
      const car = cars.find(
        (c) =>
          (req.item_id && Number(c.id) === Number(req.item_id)) ||
          c.name === req.item_name,
      );
      return car ? Number(car.stock || 0) : null;
    }
    const part = spareparts.find(
      (p) =>
        (req.item_id && Number(p.id) === Number(p.item_id)) ||
        p.code === req.item_code ||
        p.name === req.item_name,
    );
    return part ? Number(part.stock || 0) : null;
  };

  const unreadReqCount = requests.filter((r) => !r.admin_read).length;
  const unreadBrochureCount = brochureDownloads.filter(
    (d) => !d.admin_read,
  ).length;
  const pendingServiceBookings = serviceBookings.filter(
    (s) => s.status === "Pending",
  );
  const unreadServiceCount = serviceBookings.filter((s) => !s.admin_read).length;
  const unreadVoucherCount = voucherClaims.filter((c) => !c.admin_read).length;
  const totalUnreadCount =
    unreadReqCount +
    unreadBrochureCount +
    unreadServiceCount +
    unreadVoucherCount;
  const pendingBookings = bookings.filter((b) => b.status === "Pending");

  const normalizedQuery = searchQuery.trim().toLowerCase();

  // Gabungkan Pengajuan Barang & Download Brosur lalu urutkan terbaru
  const combinedItems = [
    ...requests.map((req) => ({
      kind: "pengajuan",
      id: `req-${req.id}`,
      timestamp: new Date(req.created_at || 0).getTime(),
      raw: req,
    })),
    ...brochureDownloads.map((dl) => ({
      kind: "brosur",
      id: `dl-${dl.id}`,
      timestamp: new Date(dl.downloaded_at || dl.created_at || 0).getTime(),
      raw: dl,
    })),
  ].sort((a, b) => b.timestamp - a.timestamp);

  const filteredItems = combinedItems.filter((entry) => {
    if (typeFilter === "Pengajuan" && entry.kind !== "pengajuan") return false;
    if (typeFilter === "Download Brosur" && entry.kind !== "brosur")
      return false;

    if (statusFilter === "Belum Dibaca" && entry.raw.admin_read) return false;
    if (statusFilter === "Pending") {
      if (entry.kind === "pengajuan") {
        if (entry.raw.status !== "Pending") return false;
      } else {
        if (entry.raw.admin_read) return false;
      }
    }
    if (statusFilter === "Selesai") {
      if (entry.kind === "pengajuan") {
        if (entry.raw.status === "Pending") return false;
      } else {
        if (!entry.raw.admin_read) return false;
      }
    }

    if (!normalizedQuery) return true;

    if (entry.kind === "pengajuan") {
      const r = entry.raw;
      return [
        r.customer_name,
        r.customer_email,
        r.item_name,
        r.item_code,
        r.item_type,
        r.payment_method,
        r.customer_note,
        r.status,
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(normalizedQuery));
    }

    const d = entry.raw;
    const customAnswerValues = d.form_answers
      ? Object.values(d.form_answers)
      : [];
    return [
      d.customer_name,
      d.customer_email,
      d.phone,
      d.city,
      d.nearest_dealer,
      d.car_name,
      d.buy_plan,
      d.payment,
      "brosur",
      "download brosur",
      ...customAnswerValues,
    ]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(normalizedQuery));
  });

  const hasActiveFilter =
    typeFilter !== "Semua" ||
    statusFilter !== "Semua" ||
    Boolean(searchQuery.trim());

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Notifikasi Admin</h2>
          <p className="text-xs text-slate-500">
            Informasi pengajuan pembelian barang, customer yang mengunduh
            E-Brosur, serta pengajuan Test Drive.
          </p>
        </div>

        {totalUnreadCount > 0 && onMarkAllAdminRead && (
          <button
            type="button"
            onClick={onMarkAllAdminRead}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-red-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition self-start"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>Tandai Semua Dibaca ({totalUnreadCount})</span>
          </button>
        )}
      </div>

      {/* Kartu Counter Notifikasi */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 border-l-4 border-l-red-600 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-600 block">
              Total Belum Dibaca
            </span>
            <span className="text-3xl font-bold text-red-600 mt-1 block">
              {totalUnreadCount}
            </span>
            <span className="text-[11px] text-slate-400">
              {unreadReqCount} pengajuan • {unreadBrochureCount} brosur
            </span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center">
            <Bell className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 border-l-4 border-l-indigo-600 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-600 block">
              Download E-Brosur
            </span>
            <span className="text-3xl font-bold text-indigo-600 mt-1 block">
              {brochureDownloads.length}
            </span>
            <span className="text-[11px] text-slate-400">
              {unreadBrochureCount} belum dibaca
            </span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <FileDown className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 border-l-4 border-l-amber-500 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-600 block">
              Test Drive Menunggu Konfirmasi
            </span>
            <span className="text-3xl font-bold text-amber-600 mt-1 block">
              {pendingBookings.length}
            </span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Calendar className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Notifikasi Pengajuan Test Drive Pending */}
      {pendingBookings.length > 0 && onUpdateBookingStatus && (
        <div className="bg-white p-6 rounded-2xl border border-amber-200 space-y-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-amber-600" />
            <h3 className="font-bold text-sm text-slate-900">
              Notifikasi Pengajuan Test Drive Baru ({pendingBookings.length})
            </h3>
          </div>

          <div className="space-y-3">
            {pendingBookings.map((b) => (
              <div
                key={b.id}
                className="p-4 rounded-xl bg-amber-50/50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="font-bold text-slate-900">
                    {b.customer_name} • {b.car_name}
                  </div>
                  <div className="text-slate-600">
                    Jadwal: <strong>{b.booking_date}</strong> ({b.booking_time})
                    {" • "}HP: <strong>{b.phone}</strong>
                    {b.test_location && (
                      <span className="inline-flex items-center gap-1 ml-2 text-red-700 font-semibold">
                        <MapPin className="w-3 h-3" />
                        {b.test_location}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onUpdateBookingStatus(b.id, "Confirmed")}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition"
                  >
                    Setujui
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateBookingStatus(b.id, "Rejected")}
                    className="px-3.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-red-50 hover:text-red-600 text-slate-700 font-semibold transition"
                  >
                    Tolak
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Notifikasi Booking Servis Pending */}
      {pendingServiceBookings.length > 0 && onUpdateServiceStatus && (
        <div className="bg-white p-6 rounded-2xl border border-red-200 space-y-4">
          <div className="flex items-center gap-2">
            <Wrench className="w-4 h-4 text-red-600" />
            <h3 className="font-bold text-sm text-slate-900">
              Notifikasi Booking Servis Baru ({pendingServiceBookings.length})
            </h3>
          </div>

          <div className="space-y-3">
            {pendingServiceBookings.map((sb) => (
              <div
                key={sb.id}
                className="p-4 rounded-xl bg-red-50/40 border border-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="font-bold text-slate-900">
                    {sb.customer_name} • {sb.vehicle_type}
                  </div>
                  <div className="text-slate-600">
                    Jadwal:{" "}
                    <strong>
                      {sb.service_day ? `${sb.service_day}, ` : ""}
                      {sb.service_date}
                    </strong>{" "}
                    ({sb.service_time} WIB) • KM:{" "}
                    <strong>
                      {Number(sb.current_km || 0).toLocaleString("id-ID")} km
                    </strong>{" "}
                    • Telp: <strong>{sb.phone}</strong>
                  </div>
                  {sb.complaint && (
                    <div className="text-slate-600">
                      Keluhan: <strong>{sb.complaint}</strong>
                    </div>
                  )}
                  {sb.voucher_code && (
                    <div className="text-amber-800 font-semibold">
                      Voucher: {sb.voucher_title || sb.voucher_code} (
                      {sb.voucher_code})
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateServiceStatus(
                        sb.id,
                        "Confirmed",
                        "Jadwal servis dikonfirmasi oleh Admin.",
                      )
                    }
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition"
                  >
                    Setujui
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateServiceStatus(
                        sb.id,
                        "Rejected",
                        "Jadwal servis ditolak oleh Admin.",
                      )
                    }
                    className="px-3.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-red-50 hover:text-red-600 text-slate-700 font-semibold transition"
                  >
                    Tolak
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Notifikasi Claim Voucher Terbaru */}
      {voucherClaims.filter((c) => !c.admin_read).length > 0 && (
        <div className="bg-white p-6 rounded-2xl border border-emerald-200 space-y-3">
          <div className="flex items-center gap-2">
            <Ticket className="w-4 h-4 text-emerald-600" />
            <h3 className="font-bold text-sm text-slate-900">
              Klaim Voucher Pelanggan Baru (
              {voucherClaims.filter((c) => !c.admin_read).length})
            </h3>
          </div>
          <div className="space-y-2">
            {voucherClaims
              .filter((c) => !c.admin_read)
              .slice(0, 5)
              .map((c) => (
                <div
                  key={c.id}
                  className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-200 text-xs flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <strong>{c.customer_name}</strong> mengklaim voucher{" "}
                    <strong>{c.voucher_title}</strong> ({c.voucher_code}) •
                    Kode Klaim:{" "}
                    <span className="font-mono font-bold text-red-600">
                      {c.claim_code}
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                    {c.status}
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 space-y-3.5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari nama customer, mobil, barang, kota, email, atau nomor HP..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-9 py-2.5 rounded-xl bg-stone-50 border border-slate-200 text-xs focus:outline-none focus:border-red-600 focus:bg-white"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-700"
                title="Bersihkan pencarian"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filter Status Dropdown */}
          <div className="flex items-center gap-2 shrink-0">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-stone-50 border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:border-red-600"
            >
              <option value="Semua">Semua Status</option>
              <option value="Belum Dibaca">Belum Dibaca</option>
              <option value="Pending">Pending / Baru</option>
              <option value="Selesai">Selesai / Sudah Dibaca</option>
            </select>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  setTypeFilter("Semua");
                  setStatusFilter("Semua");
                  setSearchQuery("");
                }}
                className="px-3 py-2.5 rounded-xl bg-stone-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Tipe Notifikasi (Membedakan Pengajuan vs Download Brosur) */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "Semua", label: "Semua Notifikasi", count: combinedItems.length },
              {
                id: "Pengajuan",
                label: "Pengajuan Barang",
                count: requests.length,
              },
              {
                id: "Download Brosur",
                label: "Download Brosur",
                count: brochureDownloads.length,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTypeFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition inline-flex items-center gap-1.5 ${
                  typeFilter === tab.id
                    ? "bg-red-600 border-red-600 text-white"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-stone-100"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${
                    typeFilter === tab.id
                      ? "bg-white/20 text-white"
                      : "bg-stone-100 text-slate-600"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          <span className="text-[11px] text-slate-500">
            Menampilkan <strong>{filteredItems.length}</strong> notifikasi
          </span>
        </div>
      </div>

      {/* Daftar Notifikasi Gabungan (Pengajuan & Download Brosur) */}
      {filteredItems.length === 0 ? (
        <div className="bg-white p-10 rounded-2xl border border-dashed border-slate-200 text-center space-y-2">
          <Package className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-xs font-semibold text-slate-700">
            {combinedItems.length === 0
              ? "Belum ada notifikasi pengajuan barang atau download brosur dari Customer"
              : "Tidak ada notifikasi yang cocok dengan filter atau kata kunci pencarian"}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredItems.map((entry) => {
            if (entry.kind === "brosur") {
              const dl = entry.raw;
              const customEntries = dl.form_answers
                ? Object.entries(dl.form_answers)
                : [];
              return (
                <div
                  key={entry.id}
                  className={`bg-white p-6 rounded-2xl border transition space-y-3 ${
                    !dl.admin_read
                      ? "border-indigo-300 shadow-xs"
                      : "border-slate-200"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1.5 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-bold inline-flex items-center gap-1">
                          <FileDown className="w-3 h-3" />
                          <span>Download Brosur</span>
                        </span>
                        <h3 className="font-bold text-sm text-slate-900">
                          {dl.car_name}
                        </h3>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            dl.admin_read
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {dl.admin_read ? "Sudah Dibaca" : "Baru Diunduh"}
                        </span>
                      </div>

                      <p className="text-slate-700">
                        <strong>{dl.customer_name}</strong> telah mengunduh
                        E-Brosur <strong>{dl.car_name}</strong>.
                      </p>

                      <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1 text-slate-600 pt-1">
                        <div>
                          Email: <strong>{dl.customer_email || "-"}</strong>
                        </div>
                        <div>
                          No. HP / WA: <strong>{dl.phone || "-"}</strong>
                        </div>
                        <div>
                          Kota: <strong>{dl.city || "-"}</strong>
                        </div>
                        <div>
                          Dealer Terdekat:{" "}
                          <strong>{dl.nearest_dealer || "-"}</strong>
                        </div>
                        <div>
                          Rencana Beli: <strong>{dl.buy_plan || "-"}</strong>
                        </div>
                        <div>
                          Pembayaran: <strong>{dl.payment || "-"}</strong> •
                          Penawaran: <strong>{dl.price_offer || "-"}</strong>
                        </div>
                      </div>

                      {customEntries.length > 0 && (
                        <div className="pt-2 flex flex-wrap gap-2">
                          {customEntries.map(([label, value]) => (
                            <span
                              key={label}
                              className="px-2.5 py-1 rounded-lg bg-stone-50 border border-slate-200 text-[11px] text-slate-700"
                            >
                              {label}: <strong>{value}</strong>
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="text-[11px] text-slate-400 flex items-center gap-1 pt-1">
                        <Clock className="w-3 h-3" />
                        <span>
                          Diunduh pada{" "}
                          {dl.downloaded_at
                            ? new Date(dl.downloaded_at).toLocaleString("id-ID")
                            : "-"}
                        </span>
                      </div>
                    </div>

                    <div>
                      {dl.admin_read ? (
                        <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold inline-flex items-center gap-1">
                          <CheckCheck className="w-3.5 h-3.5" />
                          <span>Sudah Dibaca</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            onMarkBrochureRead && onMarkBrochureRead(dl.id)
                          }
                          className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold transition"
                        >
                          Tandai Sudah Dibaca
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            }

            const req = entry.raw;
            return (
              <div
                key={entry.id}
                className={`bg-white p-6 rounded-2xl border transition space-y-4 ${
                  !req.admin_read
                    ? "border-red-300 shadow-xs"
                    : "border-slate-200"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 text-[11px] font-bold inline-flex items-center gap-1">
                        <Package className="w-3 h-3" />
                        <span>Pengajuan ({req.item_type})</span>
                      </span>
                      <h3 className="font-bold text-sm text-slate-900">
                        {req.item_name}
                      </h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          req.status === "Disetujui"
                            ? "bg-emerald-100 text-emerald-800"
                            : req.status === "Ditolak"
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {req.status}
                      </span>
                    </div>

                    <p className="text-slate-700">
                      <strong>{req.customer_name}</strong> mengajukan permintaan{" "}
                      <strong>{req.item_name}</strong> sebanyak{" "}
                      <strong>{req.quantity} unit/pcs</strong>.
                    </p>
                    <div className="text-slate-500 space-y-0.5 pt-1">
                      <div>
                        Barang: <strong>{req.item_name}</strong>{" "}
                        {req.item_code ? `(${req.item_code})` : ""}
                      </div>
                      <div>
                        Jumlah: <strong>{req.quantity}</strong>
                        {req.payment_method
                          ? ` • Metode: ${req.payment_method}`
                          : ""}
                        {Number(req.total_price) > 0
                          ? ` • Total: ${formatRupiah(req.total_price)}`
                          : ""}
                      </div>
                      {req.status === "Pending" &&
                        (() => {
                          const avail = getCurrentStock(req);
                          if (avail === null) return null;
                          const insufficient = avail < Number(req.quantity);
                          return (
                            <div
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold mt-1 ${
                                insufficient
                                  ? "bg-red-50 text-red-700"
                                  : "bg-emerald-50 text-emerald-700"
                              }`}
                            >
                              {insufficient && (
                                <AlertTriangle className="w-3 h-3" />
                              )}
                              <span>
                                Stok Gudang Tersedia: {avail}{" "}
                                {req.item_type === "Mobil" ? "Unit" : "Pcs"}
                                {insufficient ? " (Tidak mencukupi)" : ""}
                              </span>
                            </div>
                          );
                        })()}
                      <div>
                        Customer: <strong>{req.customer_name}</strong> (
                        {req.customer_email})
                      </div>
                      {req.customer_note && (
                        <div>Catatan Customer: &ldquo;{req.customer_note}&rdquo;</div>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 flex items-center gap-1 pt-1">
                      <Clock className="w-3 h-3" />
                      <span>
                        {new Date(req.created_at || "").toLocaleString("id-ID")}
                      </span>
                    </div>
                  </div>

                  {/* Status Dibaca */}
                  <div>
                    {req.admin_read ? (
                      <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold inline-flex items-center gap-1">
                        <CheckCheck className="w-3.5 h-3.5" />
                        <span>Sudah Dibaca</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onMarkAdminRead(req.id)}
                        className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold transition"
                      >
                        Tandai Sudah Dibaca
                      </button>
                    )}
                  </div>
                </div>

                {/* Form Balasan Admin (Jika Pending) atau Hasil Balasan */}
                {req.status === "Pending" ? (
                  <div className="pt-3 border-t border-slate-100 space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Catatan Balasan Admin untuk Customer
                      </label>
                      <input
                        type="text"
                        placeholder="Contoh: Disetujui, barang siap diambil di showroom / Stok sedang inden..."
                        value={replyNotes[req.id] || ""}
                        onChange={(e) =>
                          setReplyNotes({
                            ...replyNotes,
                            [req.id]: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-slate-300 text-xs focus:outline-none focus:border-red-600 focus:bg-white"
                      />
                    </div>

                    <div className="flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          onReplyRequest(
                            req,
                            "Disetujui",
                            replyNotes[req.id] ||
                              "Permintaan disetujui oleh Admin.",
                          )
                        }
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Setujui &amp; Kurangi Stok</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onReplyRequest(
                            req,
                            "Ditolak",
                            replyNotes[req.id] ||
                              "Permintaan ditolak oleh Admin.",
                          )
                        }
                        className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Tolak Permintaan</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-3.5 rounded-xl bg-stone-50 border border-slate-200 text-xs text-slate-700">
                    <strong>Catatan Admin:</strong> {req.admin_reply || "-"}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
