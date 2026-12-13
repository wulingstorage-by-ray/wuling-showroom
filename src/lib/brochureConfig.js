import { supabase, isSupabaseConfigured } from "./supabaseClient";

export const BROCHURE_CONFIG_STORAGE_KEY = "wuling_brochure_config_v1";
export const BROCHURE_DOWNLOADS_STORAGE_KEY = "wuling_brochure_downloads_v1";
export const BROCHURE_CONFIG_EVENT = "wuling-brochure-config-updated";
export const BROCHURE_DOWNLOADS_EVENT = "wuling-brochure-downloads-updated";

export const BROCHURE_LAYOUT_THEMES = {
  "classic-blue": {
    id: "classic-blue",
    label: "Classic Sky Blue (Gaya Air ev)",
    description: "Langit biru cerah dengan aksen navy modern Wuling EV.",
    coverGradient: "from-[#5d68a6] via-[#9bb0d8] to-[#2c2927]",
    badgeBg: "#4a5570",
    accentHex: "#2563eb",
    pdfSkyTop: [118, 186, 250],
    pdfSkyBottom: [188, 224, 254],
    pdfSlate: [66, 76, 106],
    pdfDarkText: false,
  },
  "modern-slate": {
    id: "modern-slate",
    label: "Modern Pearl Slate (Gaya Cloud EV)",
    description: "Nuansa abu-abu mutiara elegan dan bersih untuk EV keluarga.",
    coverGradient: "from-[#475569] via-[#94a3b8] to-[#1e293b]",
    badgeBg: "#334155",
    accentHex: "#0f172a",
    pdfSkyTop: [120, 140, 165],
    pdfSkyBottom: [203, 213, 225],
    pdfSlate: [51, 65, 85],
    pdfDarkText: false,
  },
  "executive-dark": {
    id: "executive-dark",
    label: "Executive Dark (Gaya Almaz RS)",
    description: "Tampilan premium dark charcoal dengan aksen merah sporty.",
    coverGradient: "from-[#18181b] via-[#3f3f46] to-[#09090b]",
    badgeBg: "#dc2626",
    accentHex: "#dc2626",
    pdfSkyTop: [39, 39, 42],
    pdfSkyBottom: [82, 82, 91],
    pdfSlate: [24, 24, 27],
    pdfDarkText: true,
  },
  "showroom-crimson": {
    id: "showroom-crimson",
    label: "Wuling Red Edition (Promo Showroom)",
    description: "Tema merah khas Wuling Showroom untuk unit unggulan & promo.",
    coverGradient: "from-[#991b1b] via-[#dc2626] to-[#1e293b]",
    badgeBg: "#991b1b",
    accentHex: "#dc2626",
    pdfSkyTop: [185, 28, 28],
    pdfSkyBottom: [239, 68, 68],
    pdfSlate: [127, 29, 29],
    pdfDarkText: true,
  },
};

export const DEFAULT_BROCHURE_FIELDS = [
  {
    id: "buyPlan",
    name: "buyPlan",
    label: "Rencana Beli",
    type: "radio",
    required: true,
    options: ["0-1 Bulan", "1-3 Bulan", ">3 Bulan"],
    placeholder: "",
    enabled: true,
    systemKey: "buyPlan",
  },
  {
    id: "payment",
    name: "payment",
    label: "Pembayaran",
    type: "radio",
    required: true,
    options: ["Cash", "Credit"],
    placeholder: "",
    enabled: true,
    systemKey: "payment",
  },
  {
    id: "priceOffer",
    name: "priceOffer",
    label: "Penawaran Harga",
    type: "radio",
    required: true,
    options: ["Ya", "Tidak"],
    placeholder: "",
    enabled: true,
    systemKey: "priceOffer",
  },
  {
    id: "name",
    name: "name",
    label: "Nama",
    type: "text",
    required: true,
    options: [],
    placeholder: "Nama",
    enabled: true,
    systemKey: "name",
  },
  {
    id: "email",
    name: "email",
    label: "Alamat Email",
    type: "email",
    required: true,
    options: [],
    placeholder: "Alamat Email",
    enabled: true,
    systemKey: "email",
  },
  {
    id: "phone",
    name: "phone",
    label: "Nomor Handphone",
    type: "tel",
    required: true,
    options: [],
    placeholder: "Nomor Handphone",
    enabled: true,
    systemKey: "phone",
  },
  {
    id: "city",
    name: "city",
    label: "Kota",
    type: "city",
    required: true,
    options: [],
    placeholder: "Kota",
    enabled: true,
    systemKey: "city",
  },
  {
    id: "nearestDealer",
    name: "nearestDealer",
    label: "Dealer Terdekat",
    type: "nearest_dealer",
    required: false,
    options: [],
    placeholder: "Dealer Terdekat",
    enabled: true,
    systemKey: "nearestDealer",
  },
  {
    id: "carName",
    name: "carName",
    label: "Jenis Mobil Yang Diminati",
    type: "car_select",
    required: true,
    options: [],
    placeholder: "Jenis Mobil Yang Diminati",
    enabled: true,
    systemKey: "carName",
  },
  {
    id: "consent",
    name: "consent",
    label: "Persetujuan Penggunaan Data",
    type: "consent",
    required: true,
    options: [],
    placeholder:
      "Saya bersedia dihubungi & Saya bersedia data yang saya cantumkan dipergunakan untuk keperluan pemasaran oleh PT. SGMW Sales Indonesia.",
    enabled: true,
    systemKey: "consent",
  },
];

export const DEFAULT_BROCHURE_LAYOUT = {
  formBadge: "Layanan E-Brochure Resmi",
  formTitle: "Formulir Download Brosur Wuling",
  formSubtitle:
    "Lengkapi data di bawah ini untuk melihat preview dan mengunduh E-Brosur resmi sesuai unit mobil yang dipilih.",
  submitButtonText: "Submit",
  themeId: "classic-blue",
  showPriceOnCover: true,
  showWarrantyBadges: true,
  hotlineNumber: "0800-100-5050",
  footerText:
    "www.wuling.id • Wuling Motors Indonesia • @WulingMotorsID • @wulingmotorsid",
  dealerSignature: "WULING DIBANGUN DI INDONESIA UNTUK ANDA",
};

export function getDefaultBrochureConfig() {
  return {
    fields: DEFAULT_BROCHURE_FIELDS.map((f) => ({
      ...f,
      options: [...(f.options || [])],
    })),
    layout: { ...DEFAULT_BROCHURE_LAYOUT },
    carTemplates: {},
    updatedAt: null,
  };
}

export function normalizeBrochureConfig(raw) {
  const fallback = getDefaultBrochureConfig();
  if (!raw || typeof raw !== "object") return fallback;

  const fields =
    Array.isArray(raw.fields) && raw.fields.length > 0
      ? raw.fields.map((f, idx) => ({
          id: String(f.id || `field_${idx}_${Date.now()}`),
          name: String(f.name || f.id || `field_${idx}`),
          label: String(f.label || "Pertanyaan Tambahan"),
          type: f.type || "text",
          required: Boolean(f.required),
          options: Array.isArray(f.options) ? f.options.filter(Boolean) : [],
          placeholder: f.placeholder || "",
          enabled: f.enabled !== false,
          systemKey: f.systemKey || null,
        }))
      : fallback.fields;

  // Ensure car_select always exists so the user can pick cars from Produk Mobil
  if (!fields.some((f) => f.systemKey === "carName" || f.type === "car_select")) {
    const carField = fallback.fields.find((f) => f.systemKey === "carName");
    if (carField) fields.push({ ...carField });
  }

  return {
    fields,
    layout: {
      ...fallback.layout,
      ...(raw.layout && typeof raw.layout === "object" ? raw.layout : {}),
    },
    carTemplates:
      raw.carTemplates && typeof raw.carTemplates === "object"
        ? raw.carTemplates
        : {},
    updatedAt: raw.updatedAt || null,
  };
}

export function loadBrochureConfig() {
  try {
    const saved = localStorage.getItem(BROCHURE_CONFIG_STORAGE_KEY);
    if (!saved) return getDefaultBrochureConfig();
    return normalizeBrochureConfig(JSON.parse(saved));
  } catch {
    return getDefaultBrochureConfig();
  }
}

export async function syncBrochureConfigFromSupabase() {
  const local = loadBrochureConfig();
  if (!isSupabaseConfigured) return local;
  try {
    const { data, error } = await supabase
      .from("brochure_settings")
      .select("config, updated_at")
      .eq("id", "default")
      .maybeSingle();

    if (!error && data?.config) {
      const normalized = normalizeBrochureConfig({
        ...data.config,
        updatedAt: data.updated_at || data.config.updatedAt,
      });
      try {
        localStorage.setItem(
          BROCHURE_CONFIG_STORAGE_KEY,
          JSON.stringify(normalized),
        );
      } catch {
        // ignore quota error
      }
      return normalized;
    }
  } catch {
    // fallback silently to localStorage if table doesn't exist yet
  }
  return local;
}

export async function saveBrochureConfig(nextConfig) {
  const normalized = normalizeBrochureConfig({
    ...nextConfig,
    updatedAt: new Date().toISOString(),
  });

  try {
    localStorage.setItem(
      BROCHURE_CONFIG_STORAGE_KEY,
      JSON.stringify(normalized),
    );
  } catch {
    // ignore storage quota errors
  }

  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent(BROCHURE_CONFIG_EVENT, { detail: normalized }),
    );
  }

  if (isSupabaseConfigured) {
    try {
      await supabase.from("brochure_settings").upsert(
        {
          id: "default",
          config: normalized,
          updated_at: normalized.updatedAt,
        },
        { onConflict: "id" },
      );
    } catch {
      // ignore if brochure_settings table is not yet migrated
    }
  }

  return normalized;
}

export function getCarTemplateKey(car) {
  if (!car) return "";
  return String(car.name || car.id || "")
    .trim()
    .toLowerCase();
}

export function getCarTemplateOverride(config, car) {
  if (!config?.carTemplates || !car) return null;
  const byName = config.carTemplates[getCarTemplateKey(car)];
  const byId = config.carTemplates[String(car.id)];
  return byName || byId || null;
}

// ============================================================================
// INDEXEDDB STORAGE UNTUK UPLOAD FILE PDF BROSUR BESAR (HINGGA 25 MB)
// ============================================================================

const PDF_DB_NAME = "wuling_brochure_files_db";
const PDF_STORE_NAME = "pdf_files";

function openBrochurePdfDb() {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      reject(new Error("IndexedDB tidak didukung browser ini."));
      return;
    }
    const req = window.indexedDB.open(PDF_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(PDF_STORE_NAME)) {
        db.createObjectStore(PDF_STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () =>
      reject(req.error || new Error("Gagal membuka penyimpanan PDF."));
  });
}

export async function saveCustomBrochurePdfBlob(carKey, file) {
  if (!carKey || !file) return null;
  const record = {
    carKey,
    fileName: file.name || `e-brosur-${carKey}.pdf`,
    size: Number(file.size || 0),
    mimeType: file.type || "application/pdf",
    blob: file,
    updatedAt: new Date().toISOString(),
  };
  const db = await openBrochurePdfDb();
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction(PDF_STORE_NAME, "readwrite");
      tx.objectStore(PDF_STORE_NAME).put(record, carKey);
      tx.oncomplete = () => resolve();
      tx.onerror = () =>
        reject(tx.error || new Error("Gagal menyimpan file PDF."));
    });
  } finally {
    db.close();
  }
  return record;
}

export async function loadCustomBrochurePdfBlob(carKey) {
  if (!carKey) return null;
  try {
    const db = await openBrochurePdfDb();
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(PDF_STORE_NAME, "readonly");
        const req = tx.objectStore(PDF_STORE_NAME).get(carKey);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    } finally {
      db.close();
    }
  } catch {
    return null;
  }
}

export async function deleteCustomBrochurePdfBlob(carKey) {
  if (!carKey) return;
  try {
    const db = await openBrochurePdfDb();
    try {
      await new Promise((resolve, reject) => {
        const tx = db.transaction(PDF_STORE_NAME, "readwrite");
        tx.objectStore(PDF_STORE_NAME).delete(carKey);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } finally {
      db.close();
    }
  } catch {
    // ignore
  }
}

export function formatPdfFileSize(bytes) {
  const num = Number(bytes || 0);
  if (num <= 0) return "0 KB";
  if (num < 1024 * 1024) return `${Math.max(1, Math.round(num / 1024))} KB`;
  return `${(num / (1024 * 1024)).toFixed(2)} MB`;
}

// ============================================================================
// BROCHURE DOWNLOAD NOTIFICATIONS STORE (HANYA DIPICU SAAT DOWNLOAD PDF)
// ============================================================================

export function loadBrochureDownloads() {
  try {
    const saved = localStorage.getItem(BROCHURE_DOWNLOADS_STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveBrochureDownloadsLocal(list) {
  try {
    localStorage.setItem(BROCHURE_DOWNLOADS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage quota errors
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent(BROCHURE_DOWNLOADS_EVENT, { detail: list }),
    );
  }
}

export async function fetchBrochureDownloads() {
  const local = loadBrochureDownloads();
  if (!isSupabaseConfigured) return local;

  try {
    const { data, error } = await supabase
      .from("brochure_downloads")
      .select("*")
      .order("downloaded_at", { ascending: false });

    if (!error && Array.isArray(data)) {
      const mergedMap = new Map();
      [...data, ...local].forEach((item) => {
        const key = String(item.id);
        if (!mergedMap.has(key)) mergedMap.set(key, item);
      });
      const merged = Array.from(mergedMap.values()).sort(
        (a, b) =>
          new Date(b.downloaded_at || 0).getTime() -
          new Date(a.downloaded_at || 0).getTime(),
      );
      saveBrochureDownloadsLocal(merged);
      return merged;
    }
  } catch {
    // table may not exist yet in Supabase; return local list
  }
  return local;
}

export async function recordBrochureDownload(payload) {
  const nowIso = new Date().toISOString();
  const baseRecord = {
    id: `dl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    customer_name: payload.customer_name || "Customer",
    customer_email: payload.customer_email || "-",
    phone: payload.phone || "-",
    city: payload.city || "-",
    nearest_dealer: payload.nearest_dealer || "-",
    car_id: payload.car_id ?? null,
    car_name: payload.car_name || "-",
    buy_plan: payload.buy_plan || "-",
    payment: payload.payment || "-",
    price_offer: payload.price_offer || "-",
    form_answers: payload.form_answers || {},
    admin_read: false,
    downloaded_at: nowIso,
  };

  let finalRecord = baseRecord;

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from("brochure_downloads")
        .insert([
          {
            customer_name: baseRecord.customer_name,
            customer_email: baseRecord.customer_email,
            phone: baseRecord.phone,
            city: baseRecord.city,
            nearest_dealer: baseRecord.nearest_dealer,
            car_id: baseRecord.car_id,
            car_name: baseRecord.car_name,
            buy_plan: baseRecord.buy_plan,
            payment: baseRecord.payment,
            price_offer: baseRecord.price_offer,
            form_answers: baseRecord.form_answers,
            admin_read: false,
          },
        ])
        .select()
        .single();

      if (!error && data) {
        finalRecord = data;
      }
    } catch {
      // ignore if Supabase table isn't migrated yet
    }
  }

  const current = loadBrochureDownloads();
  const next = [
    finalRecord,
    ...current.filter((item) => String(item.id) !== String(finalRecord.id)),
  ].slice(0, 200);
  saveBrochureDownloadsLocal(next);
  return finalRecord;
}

export async function markBrochureDownloadRead(downloadId) {
  const current = loadBrochureDownloads();
  const next = current.map((d) =>
    String(d.id) === String(downloadId) ? { ...d, admin_read: true } : d,
  );
  saveBrochureDownloadsLocal(next);

  if (isSupabaseConfigured && typeof downloadId === "number") {
    try {
      await supabase
        .from("brochure_downloads")
        .update({ admin_read: true })
        .eq("id", downloadId);
    } catch {
      // ignore fallback
    }
  }
  return next;
}

export async function markAllBrochureDownloadsRead() {
  const current = loadBrochureDownloads();
  const next = current.map((d) => ({ ...d, admin_read: true }));
  saveBrochureDownloadsLocal(next);

  if (isSupabaseConfigured) {
    try {
      await supabase
        .from("brochure_downloads")
        .update({ admin_read: true })
        .eq("admin_read", false);
    } catch {
      // ignore fallback
    }
  }
  return next;
}
