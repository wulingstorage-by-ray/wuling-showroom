import React, { useState } from "react";
import {
  Bell,
  CheckCircle2,
  XCircle,
  CheckCheck,
  Package,
  Clock,
  AlertTriangle,
} from "lucide-react";
import { formatRupiah } from "../../lib/supabaseClient";

export default function AdminNotifikasi({
  requests,
  cars = [],
  spareparts = [],
  onReplyRequest,
  onMarkAdminRead,
}) {
  const [replyNotes, setReplyNotes] = useState({});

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
        (req.item_id && Number(p.id) === Number(req.item_id)) ||
        p.code === req.item_code ||
        p.name === req.item_name,
    );
    return part ? Number(part.stock || 0) : null;
  };

  const unreadCount = requests.filter((r) => !r.admin_read).length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Notifikasi Admin</h2>
        <p className="text-xs text-slate-500">
          Informasi permintaan / order barang dari Customer.
        </p>
      </div>

      {/* Kartu Counter Notifikasi Belum Dibaca */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 border-l-4 border-l-red-600 flex items-center justify-between">
        <div>
          <span className="text-xs font-bold text-slate-600 block">
            Notifikasi Belum Dibaca
          </span>
          <span className="text-3xl font-bold text-red-600 mt-1 block">
            {unreadCount}
          </span>
        </div>
        <div className="w-11 h-11 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center">
          <Bell className="w-5 h-5" />
        </div>
      </div>

      {/* Daftar Notifikasi Permintaan Barang */}
      {requests.length === 0 ? (
        <div className="bg-white p-10 rounded-2xl border border-dashed border-slate-200 text-center space-y-2">
          <Package className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-xs font-semibold text-slate-700">
            Belum ada permintaan barang masuk dari Customer
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((req) => (
            <div
              key={req.id}
              className={`bg-white p-6 rounded-2xl border transition space-y-4 ${
                !req.admin_read
                  ? "border-red-300 shadow-xs"
                  : "border-slate-200"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm text-slate-900">
                      Permintaan Barang Baru ({req.item_type})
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
                      {req.payment_method ? ` • Metode: ${req.payment_method}` : ""}
                      {Number(req.total_price) > 0
                        ? ` • Total: ${formatRupiah(req.total_price)}`
                        : ""}
                    </div>
                    {req.status === "Pending" && (() => {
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
                          {insufficient && <AlertTriangle className="w-3 h-3" />}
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
                      <div>Catatan Customer: "{req.customer_note}"</div>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400 flex items-center gap-1 pt-1">
                    <Clock className="w-3 h-3" />
                    <span>
                      {new Date(req.created_at || Date.now()).toLocaleString(
                        "id-ID",
                      )}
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
                      <span>Setujui & Kurangi Stok</span>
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
          ))}
        </div>
      )}
    </div>
  );
}
