import React, { useMemo, useState } from "react";
import {
  Wrench,
  Calendar,
  Clock,
  Car,
  Gauge,
  Phone,
  FileText,
  Ticket,
  CheckCircle2,
  Send,
  Sparkles,
} from "lucide-react";
import {
  getIndonesianDayName,
  getTodayIsoDate,
} from "../lib/serviceVoucherData";

const DEFAULT_WULING_TYPES = [
  "Wuling Air ev",
  "Wuling BinguoEV",
  "Wuling Cloud EV",
  "Wuling Almaz / Almaz RS Hybrid",
  "Wuling Alvez",
  "Wuling Cortez",
  "Wuling New Confero S",
  "Wuling Formo",
];

const SERVICE_TIME_SLOTS = [
  "08:30",
  "09:30",
  "10:30",
  "11:30",
  "13:30",
  "15:00",
  "16:00",
];

export default function UserServiceBookingSection({
  cars = [],
  serviceBookings = [],
  availableClaims = [],
  onCreateServiceBooking,
  onOpenVoucherTab,
  preselectedVoucherCode = "",
  showToast,
}) {
  const [form, setForm] = useState({
    service_date: "",
    service_time: "09:30",
    vehicle_type: "",
    custom_vehicle_type: "",
    current_km: "",
    complaint: "",
    phone: "",
    voucher_code: preselectedVoucherCode || "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const vehicleOptions = useMemo(() => {
    const names = [
      ...cars.map((c) => c.name).filter(Boolean),
      ...DEFAULT_WULING_TYPES,
    ];
    return Array.from(new Set(names));
  }, [cars]);

  const activeDay = useMemo(
    () => getIndonesianDayName(form.service_date),
    [form.service_date],
  );

  const activeClaims = useMemo(
    () =>
      availableClaims.filter(
        (c) => String(c.status || "Tersedia") === "Tersedia",
      ),
    [availableClaims],
  );

  const selectedClaim = useMemo(() => {
    const targetCode = form.voucher_code || preselectedVoucherCode;
    if (!targetCode) return null;
    return activeClaims.find(
      (c) =>
        String(c.claim_code).toUpperCase() === targetCode.toUpperCase() ||
        String(c.voucher_code).toUpperCase() === targetCode.toUpperCase(),
    );
  }, [activeClaims, form.voucher_code, preselectedVoucherCode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const resolvedVehicle =
      form.vehicle_type === "__lainnya__"
        ? form.custom_vehicle_type.trim()
        : form.vehicle_type.trim();

    if (!form.service_date || !form.service_time) {
      showToast?.("Mohon pilih tanggal dan jam booking servis!", "error");
      return;
    }
    if (!resolvedVehicle) {
      showToast?.("Mohon pilih atau isi type kendaraan Anda!", "error");
      return;
    }
    if (form.current_km === "" || Number(form.current_km) < 0) {
      showToast?.("Mohon masukkan kilometer kendaraan saat ini!", "error");
      return;
    }
    if (!form.phone.trim()) {
      showToast?.(
        "Mohon input nomor telepon yang dapat dihubungi!",
        "error",
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const ok = await onCreateServiceBooking({
        service_date: form.service_date,
        service_day: activeDay,
        service_time: form.service_time,
        vehicle_type: resolvedVehicle,
        current_km: Math.max(0, Number(form.current_km)),
        complaint: form.complaint.trim(),
        phone: form.phone.trim(),
        voucher_code: selectedClaim ? selectedClaim.claim_code : "",
        voucher_title: selectedClaim
          ? `${selectedClaim.voucher_title} (${selectedClaim.voucher_code})`
          : "",
        claim_id: selectedClaim?.id || null,
      });

      if (ok !== false) {
        setForm({
          service_date: "",
          service_time: "09:30",
          vehicle_type: "",
          custom_vehicle_type: "",
          current_km: "",
          complaint: "",
          phone: "",
          voucher_code: "",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="grid lg:grid-cols-12 gap-6 sm:gap-8 items-start">
      {/* Form Booking Servis */}
      <div className="lg:col-span-5 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-red-600 uppercase tracking-wider">
            <Wrench className="w-3.5 h-3.5" />
            <span>Layanan Pelanggan • Bengkel Resmi 3S</span>
          </span>
          <h2 className="text-lg font-bold text-slate-900 mt-1">
            Booking Servis Kendaraan
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Jadwalkan servis berkala, pengecekan EV, atau perbaikan unit di
            Wuling Kramat Jati tanpa antre.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 1. Tanggal, Hari, dan Jam */}
          <div className="p-3.5 rounded-xl bg-stone-50 border border-slate-200 space-y-3">
            <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-red-600" />
              <span>1. Jadwal Servis (Tanggal, Hari &amp; Jam)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Tanggal
                </label>
                <input
                  type="date"
                  required
                  min={getTodayIsoDate()}
                  value={form.service_date}
                  onChange={(e) =>
                    setForm({ ...form, service_date: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs focus:outline-none focus:border-red-600"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Hari
                </label>
                <input
                  type="text"
                  readOnly
                  value={activeDay}
                  placeholder="Otomatis"
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Jam
                </label>
                <select
                  value={form.service_time}
                  onChange={(e) =>
                    setForm({ ...form, service_time: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-medium focus:outline-none focus:border-red-600"
                >
                  {SERVICE_TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot} WIB
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* 2. Type Kendaraan */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              2. Type Kendaraan
            </label>
            <div className="relative">
              <Car className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                required
                value={form.vehicle_type}
                onChange={(e) =>
                  setForm({ ...form, vehicle_type: e.target.value })
                }
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-stone-50 border border-slate-300 text-xs font-medium focus:outline-none focus:border-red-600 focus:bg-white"
              >
                <option value="">-- Pilih Type Kendaraan Wuling --</option>
                {vehicleOptions.map((model) => (
                  <option key={model} value={model}>
                    {model}
                  </option>
                ))}
                <option value="__lainnya__">Lainnya (Ketik Tipe Sendiri)</option>
              </select>
            </div>
            {form.vehicle_type === "__lainnya__" && (
              <input
                type="text"
                required
                placeholder="Ketik type/model kendaraan Anda..."
                value={form.custom_vehicle_type}
                onChange={(e) =>
                  setForm({ ...form, custom_vehicle_type: e.target.value })
                }
                className="mt-2 w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-slate-300 text-xs focus:outline-none focus:border-red-600 focus:bg-white"
              />
            )}
          </div>

          {/* 3. Kilometer Saat Ini */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              3. Kilometer Saat Ini
            </label>
            <div className="relative">
              <Gauge className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="number"
                min="0"
                required
                placeholder="Contoh: 15000"
                value={form.current_km}
                onChange={(e) =>
                  setForm({ ...form, current_km: e.target.value })
                }
                className="w-full pl-9 pr-12 py-2.5 rounded-xl bg-stone-50 border border-slate-300 text-xs focus:outline-none focus:border-red-600 focus:bg-white"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-500">
                KM
              </span>
            </div>
            {form.current_km !== "" && Number(form.current_km) >= 0 && (
              <span className="text-[11px] text-slate-500 mt-1 block">
                Tercatat:{" "}
                <strong>
                  {Number(form.current_km).toLocaleString("id-ID")} km
                </strong>
              </span>
            )}
          </div>

          {/* 4. Keluhan pada Unit (Opsional) */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              4. Keluhan pada Unit{" "}
              <span className="text-slate-400 font-normal">(Opsional)</span>
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
              <textarea
                rows={3}
                placeholder="Opsional — tulis keluhan unit (mis. AC kurang dingin, suara kaki-kaki, atau kosongkan bila hanya servis rutin)..."
                value={form.complaint}
                onChange={(e) =>
                  setForm({ ...form, complaint: e.target.value })
                }
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-stone-50 border border-slate-300 text-xs focus:outline-none focus:border-red-600 focus:bg-white"
              />
            </div>
          </div>

          {/* 5. Nomor Telepon yang Bisa Dihubungi */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              5. Nomor Telepon yang Bisa Dihubungi
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="tel"
                required
                placeholder="Input nomor telepon / WhatsApp aktif (mis. 081234567890)"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-stone-50 border border-slate-300 text-xs focus:outline-none focus:border-red-600 focus:bg-white"
              />
            </div>
          </div>

          {/* Opsi Pakai Kupon / Voucher */}
          <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                <Ticket className="w-3.5 h-3.5 text-red-600" />
                <span>Pakai Kupon / Voucher (Opsional)</span>
              </span>
              {onOpenVoucherTab && (
                <button
                  type="button"
                  onClick={onOpenVoucherTab}
                  className="text-[11px] font-bold text-red-600 hover:underline"
                >
                  Claim Voucher →
                </button>
              )}
            </div>

            {activeClaims.length > 0 ? (
              <select
                value={selectedClaim ? selectedClaim.claim_code : ""}
                onChange={(e) =>
                  setForm({ ...form, voucher_code: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl bg-white border border-amber-300 text-xs font-medium focus:outline-none focus:border-red-600"
              >
                <option value="">-- Tidak menggunakan kupon --</option>
                {activeClaims.map((claim) => (
                  <option key={claim.id} value={claim.claim_code}>
                    [{claim.claim_code}] {claim.voucher_title} (
                    {claim.discount_label || claim.voucher_code})
                  </option>
                ))}
              </select>
            ) : (
              <p className="text-[11px] text-amber-800">
                Belum ada voucher aktif yang diklaim. Klik{" "}
                <strong>Claim Voucher</strong> untuk mengambil promo servis.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full min-h-[44px] py-3 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-semibold text-xs inline-flex items-center justify-center gap-2 transition shadow-xs"
          >
            <Send className="w-3.5 h-3.5" />
            <span>
              {isSubmitting ? "Mengirim..." : "Kirim Booking Servis"}
            </span>
          </button>
        </form>
      </div>

      {/* Riwayat Booking Servis Saya */}
      <div className="lg:col-span-7 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-base text-slate-900">
              Riwayat Booking Servis Saya ({serviceBookings.length})
            </h3>
            <p className="text-xs text-slate-500">
              Pantau jadwal servis yang telah diajukan beserta status konfirmasi
              dari tim Bengkel &amp; Admin.
            </p>
          </div>
        </div>

        {serviceBookings.length === 0 ? (
          <div className="p-8 rounded-2xl bg-stone-50 border border-dashed border-slate-200 text-center space-y-2">
            <Wrench className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-xs font-semibold text-slate-700">
              Belum ada pengajuan Booking Servis
            </p>
            <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
              Isi formulir di sebelah untuk menjadwalkan servis kendaraan Wuling
              Anda.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {serviceBookings.map((sb) => (
              <div
                key={sb.id}
                className="p-4 rounded-xl bg-stone-50 border border-slate-200 space-y-2.5 text-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <Car className="w-4 h-4 text-red-600 shrink-0" />
                    <span>{sb.vehicle_type}</span>
                  </div>
                  <span
                    className={`self-start sm:self-center px-3 py-1 rounded-full text-[11px] font-bold ${
                      sb.status === "Confirmed"
                        ? "bg-emerald-100 text-emerald-800"
                        : sb.status === "Completed"
                          ? "bg-sky-100 text-sky-800"
                          : sb.status === "Rejected"
                            ? "bg-red-100 text-red-700"
                            : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {sb.status === "Confirmed"
                      ? "Dikonfirmasi"
                      : sb.status === "Completed"
                        ? "Servis Selesai"
                        : sb.status === "Rejected"
                          ? "Ditolak"
                          : "Menunggu Konfirmasi"}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-slate-600">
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
                  <span className="inline-flex items-center gap-1">
                    <Gauge className="w-3.5 h-3.5 text-slate-400" />
                    {Number(sb.current_km || 0).toLocaleString("id-ID")} km
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {sb.phone}
                  </span>
                </div>

                {sb.complaint && (
                  <div className="p-2.5 rounded-lg bg-white border border-slate-200 text-slate-600">
                    <strong>Keluhan:</strong> {sb.complaint}
                  </div>
                )}

                {sb.voucher_code && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 font-semibold text-[11px]">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    <span>
                      Voucher: {sb.voucher_title || sb.voucher_code} (Kode:{" "}
                      {sb.voucher_code})
                    </span>
                  </div>
                )}

                {sb.admin_reply && (
                  <div className="p-2.5 rounded-lg bg-emerald-50/70 border border-emerald-200 text-emerald-900 flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>Catatan Bengkel / Admin:</strong> {sb.admin_reply}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
