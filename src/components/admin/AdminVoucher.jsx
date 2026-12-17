import React, { useState } from "react";
import {
  Ticket,
  Plus,
  Trash2,
  Power,
  CheckCircle2,
  Calendar,
} from "lucide-react";

const EMPTY_VOUCHER_FORM = {
  code: "",
  title: "",
  category: "Booking Servis",
  discount_label: "",
  description: "",
  quota: "50",
  valid_until: "2026-12-31",
};

export default function AdminVoucher({
  vouchers = [],
  voucherClaims = [],
  onAddVoucher,
  onUpdateVoucher,
  onDeleteVoucher,
  onMarkClaimUsed,
  requestConfirm,
  showToast,
}) {
  const [form, setForm] = useState(EMPTY_VOUCHER_FORM);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const code = form.code.trim().toUpperCase();
    if (!code || !form.title.trim()) {
      showToast?.("Kode kupon dan judul promo wajib diisi!", "error");
      return;
    }

    const payload = {
      code,
      title: form.title.trim(),
      category: form.category,
      discount_label: form.discount_label.trim(),
      description: form.description.trim(),
      quota: Math.max(1, Number(form.quota || 50)),
      claimed_count: 0,
      valid_until: form.valid_until || "2026-12-31",
      is_active: true,
    };

    const runAdd = async () => {
      const ok = await onAddVoucher(payload);
      if (ok !== false) {
        setForm(EMPTY_VOUCHER_FORM);
      }
    };

    if (requestConfirm) {
      requestConfirm({
        title: "Tambah Kupon / Voucher Baru?",
        message: `Apakah Anda yakin ingin menambahkan kupon "${payload.code}" (${payload.title}) dengan kuota ${payload.quota}?`,
        confirmLabel: "Ya, Tambahkan",
        tone: "primary",
        onConfirm: runAdd,
      });
      return;
    }

    await runAdd();
  };

  return (
    <section className="space-y-6">
      {/* Form Tambah Kupon Baru */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-4">
        <h2 className="font-bold text-base text-slate-900 flex items-center gap-2">
          <Plus className="w-4 h-4 text-red-600" />
          <span>Tambah Kupon &amp; Voucher Promo Baru</span>
        </h2>

        <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <input
            type="text"
            required
            placeholder="Kode Kupon (mis. SERVISHEMAT25)"
            value={form.code}
            onChange={(e) =>
              setForm({ ...form, code: e.target.value.toUpperCase() })
            }
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-mono uppercase"
          />
          <input
            type="text"
            required
            placeholder="Judul Voucher (mis. Diskon Tune Up EV 25%)"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold"
          >
            <option value="Booking Servis">Booking Servis</option>
            <option value="Sparepart">Sparepart</option>
            <option value="Pembelian Mobil">Pembelian Mobil</option>
            <option value="Umum">Umum</option>
          </select>
          <input
            type="text"
            placeholder="Label Benefit (mis. Potongan Rp 200.000)"
            value={form.discount_label}
            onChange={(e) =>
              setForm({ ...form, discount_label: e.target.value })
            }
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
          />
          <input
            type="number"
            min="1"
            required
            placeholder="Kuota Klaim"
            value={form.quota}
            onChange={(e) => setForm({ ...form, quota: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
          />
          <input
            type="date"
            required
            value={form.valid_until}
            onChange={(e) => setForm({ ...form, valid_until: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
          />
          <input
            type="text"
            placeholder="Deskripsi / syarat singkat penggunaan voucher..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
          />
          <button
            type="submit"
            className="py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs transition"
          >
            Simpan Kupon
          </button>
        </form>
      </div>

      {/* Daftar Master Voucher */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
            <Ticket className="w-4 h-4 text-red-600" />
            <span>Katalog Kupon &amp; Voucher Showroom ({vouchers.length})</span>
          </h3>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {vouchers.map((v) => (
            <div
              key={v.id}
              className={`p-4 rounded-xl border space-y-3 text-xs ${
                v.is_active !== false
                  ? "bg-stone-50 border-slate-200"
                  : "bg-slate-100/80 border-slate-200 opacity-75"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-red-600">
                      {v.code}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-semibold">
                      {v.category}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-slate-900 mt-1">
                    {v.title}
                  </h4>
                  {v.discount_label && (
                    <span className="text-[11px] font-semibold text-emerald-700">
                      {v.discount_label}
                    </span>
                  )}
                </div>

                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                    v.is_active !== false
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {v.is_active !== false ? "Aktif" : "Nonaktif"}
                </span>
              </div>

              {v.description && (
                <p className="text-slate-600">{v.description}</p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/80">
                <span className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  s/d {v.valid_until} • Terklaim:{" "}
                  <strong>
                    {v.claimed_count || 0}/{v.quota}
                  </strong>
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const nextActive = v.is_active === false;
                      const action = () =>
                        onUpdateVoucher({ ...v, is_active: nextActive });
                      if (requestConfirm) {
                        requestConfirm({
                          title: nextActive
                            ? "Aktifkan Voucher?"
                            : "Nonaktifkan Voucher?",
                          message: `Apakah Anda yakin ingin ${nextActive ? "mengaktifkan" : "menonaktifkan"} kupon "${v.code}"?`,
                          confirmLabel: nextActive
                            ? "Ya, Aktifkan"
                            : "Ya, Nonaktifkan",
                          tone: nextActive ? "primary" : "danger",
                          onConfirm: action,
                        });
                      } else {
                        action();
                      }
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 font-semibold inline-flex items-center gap-1"
                  >
                    <Power className="w-3 h-3" />
                    <span>{v.is_active !== false ? "Nonaktifkan" : "Aktifkan"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const action = () => onDeleteVoucher(v.id);
                      if (requestConfirm) {
                        requestConfirm({
                          title: "Hapus Voucher?",
                          message: `Apakah Anda yakin ingin menghapus kupon "${v.code}" (${v.title})?`,
                          confirmLabel: "Ya, Hapus",
                          tone: "danger",
                          onConfirm: action,
                        });
                      } else {
                        action();
                      }
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 transition"
                    title="Hapus Voucher"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Daftar Claim Voucher Customer */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-4">
        <div>
          <h3 className="font-bold text-base text-slate-900">
            Riwayat Claim Voucher Pelanggan ({voucherClaims.length})
          </h3>
          <p className="text-xs text-slate-500">
            Verifikasi dan tandai voucher pelanggan yang sudah ditukarkan di
            showroom.
          </p>
        </div>

        {voucherClaims.length === 0 ? (
          <div className="p-8 rounded-2xl bg-stone-50 border border-dashed border-slate-200 text-center text-xs text-slate-500">
            Belum ada pelanggan yang mengklaim voucher.
          </div>
        ) : (
          <div className="space-y-2.5">
            {voucherClaims.map((claim) => (
              <div
                key={claim.id}
                className="p-4 rounded-xl bg-stone-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold text-red-600">
                      {claim.claim_code}
                    </span>
                    <span className="font-bold text-slate-900">
                      {claim.voucher_title}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      ({claim.voucher_code})
                    </span>
                  </div>
                  <div className="text-slate-600">
                    Customer: <strong>{claim.customer_name}</strong> (
                    {claim.customer_email})
                    {claim.used_in ? ` • Digunakan di: ${claim.used_in}` : ""}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                      claim.status === "Tersedia"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {claim.status}
                  </span>
                  {claim.status === "Tersedia" && onMarkClaimUsed && (
                    <button
                      type="button"
                      onClick={() => onMarkClaimUsed(claim)}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-red-600 text-white font-semibold inline-flex items-center gap-1 transition"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Tandai Dipakai</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
