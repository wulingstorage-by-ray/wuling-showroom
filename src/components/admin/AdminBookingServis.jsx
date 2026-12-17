import React, { useState } from "react";
import {
  Wrench,
  Calendar,
  Clock,
  Car,
  Gauge,
  Phone,
  CheckCircle2,
  XCircle,
  Search,
  Sparkles,
} from "lucide-react";

export default function AdminBookingServis({
  serviceBookings = [],
  onUpdateServiceStatus,
}) {
  const [statusFilter, setStatusFilter] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [replyNotes, setReplyNotes] = useState({});

  const filtered = serviceBookings.filter((sb) => {
    if (statusFilter !== "Semua" && sb.status !== statusFilter) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return [
      sb.customer_name,
      sb.customer_email,
      sb.phone,
      sb.vehicle_type,
      sb.service_date,
      sb.service_day,
      sb.complaint,
      sb.voucher_code,
    ]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(q));
  });

  const pendingCount = serviceBookings.filter(
    (s) => s.status === "Pending",
  ).length;

  return (
    <section className="space-y-6">
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Wrench className="w-5 h-5 text-red-600" />
            <span>Daftar Booking Servis Pelanggan</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Konfirmasi jadwal servis kendaraan pelanggan, pantau kilometer,
            keluhan unit, nomor telepon aktif, serta penggunaan voucher.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs">
            <span className="text-amber-700 block text-[10px] font-bold uppercase">
              Pending
            </span>
            <strong className="text-lg text-amber-900">{pendingCount}</strong>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-stone-50 border border-slate-200 text-xs">
            <span className="text-slate-500 block text-[10px] font-bold uppercase">
              Total Servis
            </span>
            <strong className="text-lg text-slate-900">
              {serviceBookings.length}
            </strong>
          </div>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari nama customer, type mobil, nomor telepon, keluhan, atau kode voucher..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-stone-50 border border-slate-200 text-xs focus:outline-none focus:border-red-600 focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {["Semua", "Pending", "Confirmed", "Completed", "Rejected"].map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border transition ${
                  statusFilter === st
                    ? "bg-red-600 border-red-600 text-white"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-stone-100"
                }`}
              >
                {st === "Completed" ? "Selesai" : st}
              </button>
            ),
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white p-10 rounded-2xl border border-dashed border-slate-200 text-center space-y-2">
          <Wrench className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-xs font-semibold text-slate-700">
            Belum ada data booking servis yang sesuai.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((sb) => (
            <div
              key={sb.id}
              className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-3 text-xs"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-sm text-slate-900">
                      {sb.customer_name}
                    </h3>
                    <span className="text-[11px] text-slate-400">
                      ({sb.customer_email})
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-slate-700">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Car className="w-3.5 h-3.5 text-red-600" />
                      {sb.vehicle_type}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-red-600" />
                      <strong>
                        {sb.service_day ? `${sb.service_day}, ` : ""}
                        {sb.service_date}
                      </strong>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {sb.service_time} WIB
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Gauge className="w-3.5 h-3.5 text-slate-400" />
                      {Number(sb.current_km || 0).toLocaleString("id-ID")} km
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                      <Phone className="w-3.5 h-3.5" />
                      {sb.phone}
                    </span>
                  </div>
                </div>

                <span
                  className={`self-start px-3 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                    sb.status === "Confirmed"
                      ? "bg-emerald-100 text-emerald-800"
                      : sb.status === "Completed"
                        ? "bg-sky-100 text-sky-800"
                        : sb.status === "Rejected"
                          ? "bg-red-100 text-red-700"
                          : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {sb.status === "Completed" ? "Selesai" : sb.status}
                </span>
              </div>

              {sb.complaint && (
                <div className="p-3 rounded-xl bg-stone-50 border border-slate-200 text-slate-700">
                  <strong>Keluhan Customer:</strong> {sb.complaint}
                </div>
              )}

              {sb.voucher_code && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 font-semibold text-[11px]">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>
                    Voucher Dipakai: {sb.voucher_title || sb.voucher_code} (Kode:{" "}
                    {sb.voucher_code})
                  </span>
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 space-y-3">
                <input
                  type="text"
                  placeholder="Catatan Admin / Service Advisor (opsional)..."
                  value={replyNotes[sb.id] ?? sb.admin_reply ?? ""}
                  onChange={(e) =>
                    setReplyNotes({ ...replyNotes, [sb.id]: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-slate-300 text-xs focus:outline-none focus:border-red-600 focus:bg-white"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateServiceStatus(
                        sb.id,
                        "Confirmed",
                        replyNotes[sb.id] ??
                          sb.admin_reply ??
                          "Jadwal servis dikonfirmasi. Silakan datang sesuai jam yang dipilih.",
                      )
                    }
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold inline-flex items-center gap-1.5 transition"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Setujui Jadwal</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateServiceStatus(
                        sb.id,
                        "Completed",
                        replyNotes[sb.id] ??
                          sb.admin_reply ??
                          "Servis kendaraan telah selesai dikerjakan.",
                      )
                    }
                    className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold inline-flex items-center gap-1.5 transition"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Tandai Selesai</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateServiceStatus(
                        sb.id,
                        "Rejected",
                        replyNotes[sb.id] ??
                          sb.admin_reply ??
                          "Mohon maaf jadwal slot penuh, silakan pilih waktu lain.",
                      )
                    }
                    className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-red-50 hover:text-red-600 text-slate-700 font-semibold inline-flex items-center gap-1.5 transition"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Tolak</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
