import React, { useState } from "react";
import {
  Ticket,
  Gift,
  CheckCircle2,
  Copy,
  Check,
  Sparkles,
  Calendar,
  Wrench,
  ShoppingBag,
  Tag,
} from "lucide-react";

export default function UserVoucherSection({
  vouchers = [],
  myClaims = [],
  onClaimVoucher,
  onUseInService,
  onUseInOrder,
  showToast,
}) {
  const [couponInput, setCouponInput] = useState("");
  const [isClaiming, setIsClaiming] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const activeVouchers = vouchers.filter((v) => v.is_active !== false);

  const handleManualClaim = async (e) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      showToast?.("Masukkan kode kupon / voucher terlebih dahulu!", "error");
      return;
    }
    setIsClaiming(true);
    try {
      const ok = await onClaimVoucher(code);
      if (ok) {
        setCouponInput("");
      }
    } finally {
      setIsClaiming(false);
    }
  };

  const handleCopyClaimCode = async (claim) => {
    try {
      await navigator.clipboard.writeText(claim.claim_code);
      setCopiedId(claim.id);
      setTimeout(() => setCopiedId(null), 2000);
      showToast?.(`Kode klaim ${claim.claim_code} disalin!`);
    } catch {
      showToast?.("Gagal menyalin kode klaim.", "error");
    }
  };

  return (
    <section className="space-y-6">
      {/* Header & Input Claim Kode Kupon */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-red-700 text-[11px] font-bold">
              <Gift className="w-3.5 h-3.5" />
              <span>Layanan Pelanggan • Promo &amp; Benefit Resmi</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              Opsi Kupon &amp; Claim Voucher Wuling
            </h2>
            <p className="text-xs text-slate-500 max-w-2xl">
              Klaim voucher promo servis berkala, potongan sparepart, atau
              cashback pembelian unit Wuling. Voucher yang sudah diklaim dapat
              langsung digunakan pada Booking Servis maupun Pengajuan Barang.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 shrink-0 min-w-[180px]">
            <span className="text-[11px] font-semibold text-amber-800 block">
              Voucher Saya Aktif
            </span>
            <strong className="text-2xl font-bold text-amber-900">
              {myClaims.filter((c) => c.status === "Tersedia").length} Voucher
            </strong>
          </div>
        </div>

        {/* Form Klaim Manual Kode Kupon */}
        <form
          onSubmit={handleManualClaim}
          className="p-4 rounded-2xl bg-stone-50 border border-slate-200 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center"
        >
          <div className="relative flex-1">
            <Tag className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Punya kode kupon promo? Masukkan kode (mis. WULINGSERVIS20)..."
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
              className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs font-mono font-semibold uppercase focus:outline-none focus:border-red-600"
            />
          </div>
          <button
            type="submit"
            disabled={isClaiming}
            className="min-h-[42px] px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition shrink-0"
          >
            <Ticket className="w-4 h-4" />
            <span>{isClaiming ? "Memproses..." : "Claim Voucher"}</span>
          </button>
        </form>
      </div>

      {/* Katalog Promo Kupon Tersedia */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-red-600" />
            <span>Pilihan Kupon &amp; Voucher Tersedia ({activeVouchers.length})</span>
          </h3>
        </div>

        {activeVouchers.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-dashed border-slate-200 text-center text-xs text-slate-500">
            Saat ini belum ada kupon promo aktif dari showroom.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {activeVouchers.map((v) => {
              const alreadyClaimed = myClaims.some(
                (c) =>
                  String(c.voucher_code).toUpperCase() ===
                  String(v.code).toUpperCase(),
              );
              const remaining = Math.max(
                0,
                Number(v.quota || 0) - Number(v.claimed_count || 0),
              );
              const isDepleted = remaining <= 0;

              return (
                <div
                  key={v.id}
                  className="bg-white rounded-2xl border border-slate-200/90 hover:border-red-400/70 transition flex flex-col justify-between overflow-hidden shadow-sm"
                >
                  {v.image_url && (
                    <div className="aspect-[16/8] w-full overflow-hidden bg-slate-900 border-b border-slate-200">
                      <img
                        src={v.image_url}
                        alt={v.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 text-[11px] font-bold">
                        {v.category}
                      </span>
                      <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-stone-100 border border-slate-200 text-slate-700">
                        {v.code}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-bold text-sm text-slate-900">
                        {v.title}
                      </h4>
                      {v.discount_label && (
                        <span className="text-xs font-bold text-emerald-700 mt-0.5 block">
                          Benefit: {v.discount_label}
                        </span>
                      )}
                    </div>

                    {v.description && (
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {v.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 pt-1">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        Berlaku s/d {v.valid_until || "2026-12-31"}
                      </span>
                      <span>
                        • Sisa Kuota: <strong>{remaining}</strong> / {v.quota}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={alreadyClaimed || isDepleted}
                    onClick={() => onClaimVoucher(v.code, v)}
                    className={`w-full min-h-[42px] py-2.5 px-4 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition ${
                      alreadyClaimed
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default"
                        : isDepleted
                          ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                          : "bg-slate-900 hover:bg-red-600 text-white"
                    }`}
                  >
                    {alreadyClaimed ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Voucher Sudah Diklaim</span>
                      </>
                    ) : isDepleted ? (
                      <span>Kuota Voucher Habis</span>
                    ) : (
                      <>
                        <Ticket className="w-4 h-4" />
                        <span>Claim Voucher Ini</span>
                      </>
                    )}
                  </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Daftar Voucher Saya (Sudah Diklaim) */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-4">
        <div>
          <h3 className="font-bold text-base text-slate-900">
            Voucher Saya ({myClaims.length})
          </h3>
          <p className="text-xs text-slate-500">
            Tunjukkan kode klaim ke Admin / Service Advisor atau pilih langsung
            saat mengisi form Booking Servis &amp; Pengajuan.
          </p>
        </div>

        {myClaims.length === 0 ? (
          <div className="p-8 rounded-2xl bg-stone-50 border border-dashed border-slate-200 text-center space-y-2">
            <Ticket className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-xs font-semibold text-slate-700">
              Belum ada voucher yang diklaim
            </p>
            <p className="text-[11px] text-slate-500">
              Pilih promo di atas atau masukkan kode kupon Anda untuk klaim
              voucher.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-3.5">
            {myClaims.map((claim) => {
              const isAvailable = claim.status === "Tersedia";
              const matchedVoucher = vouchers.find(
                (v) =>
                  String(v.code || "").toUpperCase() ===
                  String(claim.voucher_code || "").toUpperCase(),
              );
              const claimImage = claim.image_url || matchedVoucher?.image_url || "";
              return (
                <div
                  key={claim.id}
                  className="rounded-xl bg-stone-50 border border-slate-200 overflow-hidden text-xs flex flex-col justify-between"
                >
                  {claimImage && (
                    <div className="aspect-[16/7] w-full overflow-hidden bg-slate-900 border-b border-slate-200">
                      <img
                        src={claimImage}
                        alt={claim.voucher_title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-[11px] font-bold text-red-600 block">
                        Kode Promo: {claim.voucher_code}
                      </span>
                      <h4 className="font-bold text-sm text-slate-900">
                        {claim.voucher_title}
                      </h4>
                      {claim.discount_label && (
                        <span className="text-[11px] text-emerald-700 font-semibold">
                          {claim.discount_label}
                        </span>
                      )}
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                        isAvailable
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {claim.status}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-white border border-slate-200 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] text-slate-400 block">
                        Kode Klaim Unik
                      </span>
                      <span className="font-mono font-bold text-slate-900">
                        {claim.claim_code}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyClaimCode(claim)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-stone-50 text-[11px] font-semibold inline-flex items-center gap-1"
                    >
                      {copiedId === claim.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Disalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Salin</span>
                        </>
                      )}
                    </button>
                  </div>

                  {isAvailable && (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onUseInService?.(claim)}
                        className="py-2 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold inline-flex items-center justify-center gap-1.5 transition"
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        <span>Pakai Servis</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onUseInOrder?.(claim)}
                        className="py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold inline-flex items-center justify-center gap-1.5 transition"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Pakai Order</span>
                      </button>
                    </div>
                  )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
