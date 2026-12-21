// Helper & fallback persistence untuk Booking Servis, Kupon/Voucher, dan Lokasi Test Drive

export const TEST_DRIVE_LOCATIONS_STORAGE_KEY = "wuling_test_drive_locations_v1";
export const SERVICE_BOOKINGS_STORAGE_KEY = "wuling_service_bookings_v1";
export const VOUCHERS_STORAGE_KEY = "wuling_vouchers_v1";
export const VOUCHER_CLAIMS_STORAGE_KEY = "wuling_voucher_claims_v1";
export const VOUCHER_IMAGES_STORAGE_KEY = "wuling_voucher_images_v1";

export const TEST_DRIVE_LOCATIONS_EVENT = "wuling-test-drive-locations-updated";
export const SERVICE_BOOKINGS_EVENT = "wuling-service-bookings-updated";
export const VOUCHERS_EVENT = "wuling-vouchers-updated";
export const VOUCHER_CLAIMS_EVENT = "wuling-voucher-claims-updated";

export const INITIAL_TEST_DRIVE_LOCATIONS = [
  {
    id: "loc-kramatjati",
    name: "Showroom Wuling Kramat Jati (Track Utama)",
    address: "Jl. Raya Bogor KM. 20, Kramat Jati, Jakarta Timur",
    hours: "Senin - Minggu • 08:30 - 17:00 WIB",
    note: "Jalur uji akselerasi, suspensi, dan pengisian EV di area showroom.",
    is_active: true,
  },
  {
    id: "loc-tmii",
    name: "Area Uji Coba Taman Mini (TMII)",
    address: "Pintu Utama Taman Mini Indonesia Indah, Jakarta Timur",
    hours: "Senin - Minggu • 09:00 - 16:30 WIB",
    note: "Jalur luas untuk mencoba fitur ADAS, kamera 360°, dan kenyamanan kabin.",
    is_active: true,
  },
  {
    id: "loc-home",
    name: "Home Test Drive (Kunjungan ke Rumah / Kantor)",
    address: "Area Jakarta Timur, Bekasi Barat, & Sekitarnya",
    hours: "Sesuai Jadwal Janji Temu",
    note: "Tim konsultan Wuling mengantarkan unit langsung ke lokasi Anda.",
    is_active: true,
  },
];

export const INITIAL_VOUCHERS = [
  {
    id: "vch-servis-20",
    code: "WULINGSERVIS20",
    title: "Diskon Jasa Servis Berkala 20%",
    category: "Booking Servis",
    discount_label: "Diskon 20% Jasa Servis",
    description:
      "Berlaku untuk seluruh unit Wuling (EV, Hybrid, & ICE) saat booking servis resmi di Showroom Kramat Jati.",
    quota: 100,
    claimed_count: 14,
    valid_until: "2026-12-31",
    is_active: true,
  },
  {
    id: "vch-ev-check",
    code: "WULINGEVCHECK",
    title: "Gratis Pengecekan Baterai EV & Sistem AC",
    category: "Booking Servis",
    discount_label: "Gratis Checkup EV & AC",
    description:
      "Pemeriksaan kesehatan baterai tegangan tinggi, scanner OBD resmi, dan pembersihan filter kabin awal.",
    quota: 80,
    claimed_count: 9,
    valid_until: "2026-12-31",
    is_active: true,
  },
  {
    id: "vch-part-150k",
    code: "PART150K",
    title: "Voucher Potongan Sparepart Rp 150.000",
    category: "Sparepart",
    discount_label: "Potongan Rp 150.000",
    description:
      "Potongan langsung untuk pengajuan suku cadang asli Wuling (minimal transaksi Rp 500.000).",
    quota: 50,
    claimed_count: 6,
    valid_until: "2026-12-31",
    is_active: true,
  },
  {
    id: "vch-unit-1jt",
    code: "WULINGUNIT1JT",
    title: "Cashback & Bonus Aksesori Unit Rp 1.000.000",
    category: "Pembelian Mobil",
    discount_label: "Cashback Rp 1.000.000",
    description:
      "Benefit tambahan kaca film premium atau potongan DP untuk pengajuan unit mobil baru Wuling.",
    quota: 30,
    claimed_count: 4,
    valid_until: "2026-12-31",
    is_active: true,
  },
];

const INDONESIAN_DAYS = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];

export function getIndonesianDayName(dateStr) {
  if (!dateStr) return "";
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return "";
  return INDONESIAN_DAYS[parsed.getDay()] || "";
}

export function getTodayIsoDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function normalizeTestDriveLocation(loc) {
  return {
    id: loc?.id ?? `loc-${Date.now()}`,
    name: String(loc?.name || "").trim(),
    address: String(loc?.address || "").trim(),
    hours: String(loc?.hours || "08:30 - 17:00 WIB").trim(),
    note: String(loc?.note || "").trim(),
    is_active: loc?.is_active !== false,
  };
}

export function loadVoucherImageMap() {
  try {
    const raw = localStorage.getItem(VOUCHER_IMAGES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function saveVoucherImageForCode(code, imageUrl) {
  const key = String(code || "").trim().toUpperCase();
  if (!key) return;
  try {
    const map = loadVoucherImageMap();
    if (imageUrl) {
      map[key] = imageUrl;
    } else {
      delete map[key];
    }
    localStorage.setItem(VOUCHER_IMAGES_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

export function normalizeVoucher(v) {
  const code = String(v?.code || "").trim().toUpperCase();
  const imageMap = loadVoucherImageMap();
  const resolvedImage =
    String(v?.image_url ?? v?.image ?? "").trim() || imageMap[code] || "";
  return {
    id: v?.id ?? `vch-${Date.now()}`,
    code,
    title: String(v?.title || "").trim(),
    category: String(v?.category || "Umum").trim(),
    discount_label: String(v?.discount_label || "").trim(),
    description: String(v?.description || "").trim(),
    image_url: resolvedImage,
    quota: Math.max(1, Number(v?.quota || 100)),
    claimed_count: Math.max(0, Number(v?.claimed_count || 0)),
    valid_until: v?.valid_until || "2026-12-31",
    is_active: v?.is_active !== false,
  };
}

export function loadLocalList(key, fallback = []) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function saveLocalList(key, eventName, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
    window.dispatchEvent(new CustomEvent(eventName, { detail: list }));
  } catch {
    // ignore storage quota errors
  }
}

export function generateClaimCode(voucherCode = "WLG") {
  const prefix = String(voucherCode || "WLG")
    .replace(/[^A-Z0-9]/gi, "")
    .slice(0, 4)
    .toUpperCase();
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefix || "WLG"}-${suffix}`;
}
