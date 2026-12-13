import React, { useEffect, useRef, useState } from "react";
import {
  FileDown,
  ArrowLeft,
  CheckCircle2,
  Eye,
  Sparkles,
  PhoneCall,
  Wrench,
  FileText,
  ExternalLink,
  Maximize2,
  Minimize2,
} from "lucide-react";
import WulingLogo from "./WulingLogo";
import ModalPortal from "./ModalPortal";
import { formatRupiah } from "../lib/supabaseClient";
import { getOfficialBrochureAsset } from "../lib/brochureAssets";
import {
  BROCHURE_CONFIG_EVENT,
  BROCHURE_CONFIG_STORAGE_KEY,
  BROCHURE_LAYOUT_THEMES,
  getCarTemplateKey,
  getCarTemplateOverride,
  loadBrochureConfig,
  loadCustomBrochurePdfBlob,
  recordBrochureDownload,
  syncBrochureConfigFromSupabase,
} from "../lib/brochureConfig";

const INDONESIAN_CITIES = [
  "Jakarta Timur",
  "Jakarta Selatan",
  "Jakarta Pusat",
  "Jakarta Barat",
  "Jakarta Utara",
  "Bekasi",
  "Depok",
  "Tangerang",
  "Tangerang Selatan",
  "Bogor",
  "Bandung",
  "Semarang",
  "Yogyakarta",
  "Surabaya",
  "Medan",
  "Makassar",
  "Denpasar",
];

function getNearestDealer(city) {
  if (!city || city.startsWith("Jakarta")) {
    return "Wuling Kramat Jati - Jakarta Timur";
  }
  return `Wuling Motors Resmi - ${city}`;
}

function formatHargaJuta(priceNumber) {
  const num = Number(priceNumber || 0);
  if (!num) return "Rp184 Juta*";
  const juta = num / 1_000_000;
  const formatted = Number.isInteger(juta)
    ? String(juta)
    : juta.toFixed(1).replace(".", ",");
  return `Rp${formatted} Juta*`;
}

function getBrochureProfile(car) {
  const name = car?.name || "Wuling Motors";
  const lower = name.toLowerCase();

  if (lower.includes("binguo")) {
    return {
      scriptTitle: "BinguoEV",
      headline: "DRIVE ICONIC, LIVE ELECTRIC",
      isEv: true,
      priceTag: formatHargaJuta(car?.price || 372000000),
      variantHeaders: ["LONG RANGE (333 KM)", "PREMIUM RANGE (410 KM)"],
      cardLeftTitle: 'DUAL 10.25" FLOATING WIDESCREEN',
      cardLeftSub: "CLASSY RETRO CABIN WITH 15 MULTIFUNCTION COMPARTMENTS",
      cardRightTitle: "DC FAST CHARGING SUPPORT",
      cardRightSub: "30% - 80% QUICK CHARGE & X-SHAPED LED LAMP",
      featureBoxes: [
        {
          title: "WULING LFP BATTERY IP67",
          sub: "PROVEN AND TESTED WATER & DUST RESISTANCE",
          crop: "left",
        },
        {
          title: "ICONIC INTERIOR COMFORT",
          sub: "PERFORATED SYNTHETIC LEATHER & ELECTRIC DRIVER SEAT",
          crop: "center",
        },
        {
          title: "ULTRA SPACIOUS BAGGAGE",
          sub: "DEEP SUNKEN TRUNK UP TO 790 L (REAR SEATS FOLDED)",
          crop: "right",
        },
      ],
      colors: [
        { name: "MILK TEA", hex: "#DFC9B4", border: "#BFA58C" },
        { name: "MOUSSE GREEN", hex: "#8DA995", border: "#6E8B76" },
        { name: "GALAXY BLUE", hex: "#7695B8", border: "#567598" },
      ],
      specs: [
        {
          section: "DIMENSION AND CHASSIS",
          rows: [
            ["Length x Width x Height (mm)", "3950 x 1708 x 1580", "3950 x 1708 x 1580"],
            ["Wheelbase (mm)", "2560", "2560"],
            ["Seat Capacity", "5", "5"],
            ["Suspension", "McPherson (front) + Torsion beam (rear)", "McPherson (front) + Torsion beam (rear)"],
            ["Wheel & Tire", '15" Water Splash Wheel Cap; 185/60 R15', '15" Water Splash Wheel Cap; 185/60 R15'],
            ["Brakes", "Disc (front) + Disc (rear)", "Disc (front) + Disc (rear)"],
            ["Steering", "Electric Power Steering", "Electric Power Steering"],
          ],
        },
        {
          section: "MAIN BATTERY AND POWERTRAIN",
          rows: [
            ["Battery Type", "Lithium Ferro-Phosphate (IP67)", "Lithium Ferro-Phosphate (IP67)"],
            ["Battery Capacity (kWh)", "31.9 kWh", "37.9 kWh"],
            ["Range (km, CLTC)", "333 KM", "410 KM"],
            ["DC Fast Charging", "Supported (AC/DC)", "± 35 minutes (30%-80%)"],
            ["Drive Motor", "Permanent Magnet Synchronous", "Permanent Magnet Synchronous"],
            ["Maximum Power / Torque", "50 kW / 150 Nm", "50 kW / 125 Nm"],
            ["Transmission", "Single Reduction Gear", "Single Reduction Gear"],
          ],
        },
        {
          section: "EXTERIOR & INTERIOR",
          rows: [
            ["Dual-Tone Body Color", "•", "•"],
            ["X-Shaped LED Front & Rear Lamp", "•", "•"],
            ["Frameless Wiper & Diamond Grille", "•", "•"],
            ["Soft-Touch Synthetic Leather Cabin", "•", "•"],
            ["6-Way Electric Driver Seat Adjustment", "•", "•"],
            ['Dual 10.25" TFT Full Color Display', "•", "•"],
            ["Rotary Gear Selector", "•", "•"],
            ["Baggage Capacity", "Up to 790 L", "Up to 790 L"],
          ],
        },
        {
          section: "SAFETY PROTECTION & MULTIMEDIA",
          rows: [
            ["Dual Front SRS Airbags & ISOFIX", "•", "•"],
            ["ABS, EBD & Electronic Stability Control (ESC)", "•", "•"],
            ["Electric Parking Brake (EPB) with AVH", "•", "•"],
            ["Hill Hold Control (HHC) & TPMS", "•", "•"],
            ["Rear Parking Sensor & Camera", "•", "•"],
            ["Cruise Control", "•", "•"],
            ["Keyless Entry & Smart Start System", "•", "•"],
          ],
        },
      ],
    };
  }

  if (lower.includes("confero")) {
    return {
      scriptTitle: "New Confero S",
      headline: "THE REAL SPACIOUS FAMILY MPV",
      isEv: false,
      priceTag: formatHargaJuta(car?.price || 207700000),
      variantHeaders: ["1.5C / 1.5L MY", "1.5L ACT LUX+"],
      cardLeftTitle: "SPACIOUS 7-8 SEATER CABIN",
      cardLeftSub: "OPTIONAL CAPTAIN SEAT WITH ERGONOMIC LEATHERETTE INTERIOR",
      cardRightTitle: "1.5L DOHC DVVT ENGINE",
      cardRightSub: "POWERFUL PERFORMANCE WITH E-CLUTCH ACT TRANSMISSION",
      featureBoxes: [
        {
          title: "MODERN BOLD FRONT GRILLE",
          sub: "DYNAMIC BUMPER WITH SMOKED PROJECTOR HEADLAMP & DRL",
          crop: "left",
        },
        {
          title: '8" TOUCHSCREEN HEAD UNIT',
          sub: "SMARTPHONE MIRRORING, USB CHARGING EVERY ROW & AUDIO STEERING",
          crop: "center",
        },
        {
          title: "COMPLETE FAMILY SAFETY",
          sub: "FRONT & REAR DISC BRAKES, ABS, EBD, TPMS & REAR CAMERA",
          crop: "right",
        },
      ],
      colors: [
        { name: "PRISTINE WHITE", hex: "#F8FAFC", border: "#CBD5E1" },
        { name: "CARNELIAN RED", hex: "#B91C1C", border: "#7F1D1D" },
        { name: "AURORA SILVER", hex: "#CBD5E1", border: "#94A3B8" },
        { name: "STARRY BLACK", hex: "#1E242B", border: "#0F172A" },
        { name: "DAZZLING SILVER", hex: "#94A3B8", border: "#64748B" },
      ],
      specs: [
        {
          section: "DIMENSION AND CHASSIS",
          rows: [
            ["Length x Width x Height (mm)", "4530 x 1691 x 1730", "4530 x 1691 x 1730"],
            ["Wheelbase (mm)", "2720", "2720"],
            ["Seat Capacity", "8 Seater", "7 Seater (Captain Seat)"],
            ["Suspension", "McPherson Strut + Coil Spring", "McPherson Strut + Semi-Independent"],
            ["Wheel & Tire", '15" Alloy Wheel; 195/60 R15', '15" Two-Tone Alloy; 195/60 R15'],
            ["Brakes", "Disc (front) + Disc (rear)", "Disc (front) + Disc (rear)"],
            ["Steering", "Electric Power Steering (EPS)", "Electric Power Steering (EPS)"],
          ],
        },
        {
          section: "ENGINE AND POWERTRAIN",
          rows: [
            ["Engine Type", "1.485 cc, 4-Cyl Inline DOHC DVVT", "1.485 cc, 4-Cyl Inline DOHC DVVT"],
            ["Max Power", "107 HP @ 5,800 rpm", "107 HP @ 5,800 rpm"],
            ["Max Torque", "142 Nm @ 3,800 - 4,400 rpm", "142 Nm @ 3,800 - 4,400 rpm"],
            ["Fuel Tank Capacity", "42 Liters", "42 Liters"],
            ["Transmission", "5-Speed Manual", "6-Speed ACT (e-Clutch) / MT"],
            ["Drive Layout", "Rear Wheel Drive (RWD)", "Rear Wheel Drive (RWD)"],
          ],
        },
        {
          section: "EXTERIOR & INTERIOR",
          rows: [
            ["Projector Headlamp with LED DRL", "•", "•"],
            ["Front Fog Lamp & Rear Spoiler", "•", "•"],
            ["Double Blower AC System", "•", "•"],
            ["Synthetic Leather Seat & Red Stitch", "-", "•"],
            ["Carbon-Style Center Console", "-", "•"],
            ["Tilt Steering with Audio Control", "•", "•"],
          ],
        },
        {
          section: "SAFETY PROTECTION & CONVENIENCE",
          rows: [
            ["Dual Front SRS Airbags & ISOFIX", "•", "•"],
            ["Anti-lock Braking System (ABS) + EBD", "•", "•"],
            ["Tire Pressure Monitoring System (TPMS)", "-", "•"],
            ["Emergency Stop Signal (ESS)", "•", "•"],
            ["Front & Rear Parking Sensor + Camera", "Rear Sensor", "Sensor + Rear Camera"],
            ['8" Touchscreen Multimedia & USB All Rows', "•", "•"],
          ],
        },
      ],
    };
  }

  const isEv = (car?.category || "").toLowerCase().includes("electric");
  return {
    scriptTitle: name.replace(/^Wuling\s+/i, ""),
    headline:
      car?.category === "SUV"
        ? "DRIVE UNLIMITED WAY"
        : car?.category === "MPV"
          ? "THE REAL SPACIOUS FAMILY MPV"
          : "DRIVING THE FUTURE OF COMFORT",
    isEv,
    priceTag: formatHargaJuta(car?.price || 250000000),
    variantHeaders: ["STANDARD", "PRO / EXCLUSIVE"],
    cardLeftTitle: `SPACIOUS ${car?.seats?.toUpperCase() || "PASSENGER"} CABIN`,
    cardLeftSub: "ERGONOMIC INTERIOR WITH MODERN MULTIMEDIA CONTROL",
    cardRightTitle: (car?.range_or_engine || "HIGH EFFICIENCY POWERTRAIN").toUpperCase(),
    cardRightSub: `${(car?.transmission || "AUTOMATIC").toUpperCase()} TRANSMISSION`,
    featureBoxes: [
      {
        title: "SIGNATURE EXTERIOR DESIGN",
        sub: `${name.toUpperCase()} MODERN AERODYNAMIC STYLING`,
        crop: "left",
      },
      {
        title: "COMFORTABLE CABIN EXPERIENCE",
        sub: `${(car?.seats || "5 PENUMPANG").toUpperCase()} WITH SMART CONNECTIVITY`,
        crop: "center",
      },
      {
        title: "PROVEN SAFETY PROTECTION",
        sub: "HIGH STRENGTH STEEL BODY, ABS, EBD, ESC & AIRBAGS",
        crop: "right",
      },
    ],
    colors: [
      { name: "PRISTINE WHITE", hex: "#F8FAFC", border: "#CBD5E1" },
      { name: "AURORA SILVER", hex: "#CBD5E1", border: "#94A3B8" },
      { name: "TUNGSTEN GREY", hex: "#64748B", border: "#475569" },
      { name: "CARNELIAN RED", hex: "#DC2626", border: "#991B1B" },
      { name: "STARRY BLACK", hex: "#1E242B", border: "#0F172A" },
    ],
    specs: [
      {
        section: "DIMENSION AND CHASSIS",
        rows: [
          ["Vehicle Category", car?.category || "Passenger Vehicle", car?.category || "Passenger Vehicle"],
          ["Seat Capacity", car?.seats || "5 Penumpang", car?.seats || "5 Penumpang"],
          ["Suspension", "MacPherson (front) + Torsion beam / Coil", "MacPherson (front) + Multi-link / Torsion"],
          ["Brakes", "Disc (front) + Disc (rear)", "Disc (front) + Disc (rear)"],
          ["Steering", "Electric Power Steering (EPS)", "Electric Power Steering (EPS)"],
        ],
      },
      {
        section: "POWERTRAIN & PERFORMANCE",
        rows: [
          ["Engine / Range", car?.range_or_engine || "High Efficiency", car?.range_or_engine || "High Efficiency"],
          ["Transmission", car?.transmission || "Automatic", car?.transmission || "Automatic"],
          ["Drive Mode", "Eco / Normal", "Eco / Normal / Sport"],
        ],
      },
      {
        section: "SAFETY PROTECTION & MULTIMEDIA",
        rows: [
          ["High Strength Steel Body & Dual SRS Airbags", "•", "•"],
          ["ABS, EBD, ESC & Hill Hold Control (HHC)", "•", "•"],
          ["Electric Parking Brake (EPB) with AVH", "-", "•"],
          ["ISOFIX & Tire Pressure Monitoring (TPMS)", "•", "•"],
          ["Rear Parking Sensor & Camera", "Rear Camera", "360° Camera"],
          ["Smart Touchscreen + WIND + MyWuling+", "•", "•"],
        ],
      },
    ],
  };
}

/**
 * Memuat gambar dari URL menjadi DataURL dan menghasilkan beberapa crop fokus
 * dari gambar mobil ITU SENDIRI (sehingga seluruh foto pada PDF 100% hanya berasal
 * dari foto mobil yang dipilih, tidak pernah bercampur dengan foto mobil lain).
 */
function loadCarImageVariants(url, timeoutMs = 5000) {
  return new Promise((resolve) => {
    if (!url) {
      resolve(null);
      return;
    }
    const timer = setTimeout(() => resolve(null), timeoutMs);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      clearTimeout(timer);
      try {
        const makeCrop = (sxRatio, syRatio, swRatio, shRatio, outW, outH) => {
          const canvas = document.createElement("canvas");
          canvas.width = outW;
          canvas.height = outH;
          const ctx = canvas.getContext("2d");
          const sx = Math.round(img.width * sxRatio);
          const sy = Math.round(img.height * syRatio);
          const sw = Math.max(1, Math.round(img.width * swRatio));
          const sh = Math.max(1, Math.round(img.height * shRatio));
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
          return canvas.toDataURL("image/jpeg", 0.88);
        };

        resolve({
          full: makeCrop(0, 0, 1, 1, 1000, 600),
          leftFocus: makeCrop(0.02, 0.12, 0.62, 0.72, 720, 420),
          centerFocus: makeCrop(0.18, 0.16, 0.64, 0.68, 720, 420),
          rightFocus: makeCrop(0.34, 0.14, 0.64, 0.72, 720, 420),
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    img.src = url;
  });
}

function hexToRgb(hex) {
  const clean = (hex || "#CBD5E1").replace("#", "");
  const bigint = parseInt(clean, 16);
  if (Number.isNaN(bigint)) return [203, 213, 225];
  return [(bigint >> 16) & 255, (bigint >> 8) & 255, bigint & 255];
}

export default function UserBrochureSection({
  cars = [],
  currentUser,
  initialCarName = "",
  showToast,
}) {
  const [brochureConfig, setBrochureConfig] = useState(() =>
    loadBrochureConfig(),
  );
  const [formData, setFormData] = useState({
    buyPlan: "",
    payment: "",
    priceOffer: "",
    name: currentUser?.name || "",
    email: currentUser?.email || "",
    phone: "",
    city: "",
    carName: initialCarName || "",
    consent: false,
  });
  const [customAnswers, setCustomAnswers] = useState({});

  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [customPdfObjectUrl, setCustomPdfObjectUrl] = useState("");
  const [customPdfStoredName, setCustomPdfStoredName] = useState("");
  const [isBrowserFullscreen, setIsBrowserFullscreen] = useState(false);
  const previewRootRef = useRef(null);

  useEffect(() => {
    const onFsChange = () => {
      setIsBrowserFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const toggleBrowserFullscreen = async () => {
    try {
      if (!document.fullscreenElement && previewRootRef.current) {
        await previewRootRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // ignore if browser blocks fullscreen API
    }
  };

  const closePreviewFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // ignore
    }
    setIsPreviewMode(false);
  };

  useEffect(() => {
    let mounted = true;
    syncBrochureConfigFromSupabase().then((remote) => {
      if (mounted && remote) setBrochureConfig(remote);
    });

    const handleConfigUpdated = (e) => {
      if (e?.detail) {
        setBrochureConfig(e.detail);
      } else {
        setBrochureConfig(loadBrochureConfig());
      }
    };
    const handleStorageChange = (e) => {
      if (e.key === BROCHURE_CONFIG_STORAGE_KEY) {
        setBrochureConfig(loadBrochureConfig());
      }
    };

    window.addEventListener(BROCHURE_CONFIG_EVENT, handleConfigUpdated);
    window.addEventListener("storage", handleStorageChange);
    return () => {
      mounted = false;
      window.removeEventListener(BROCHURE_CONFIG_EVENT, handleConfigUpdated);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  const selectedCar =
    cars.find((c) => c.name === formData.carName) || cars[0] || null;
  const officialAssetRaw = getOfficialBrochureAsset(selectedCar?.name);
  const carOverride = getCarTemplateOverride(brochureConfig, selectedCar);
  const selectedCarKey = getCarTemplateKey(selectedCar);

  useEffect(() => {
    let cancelled = false;
    let objUrl = "";

    const loadBlobPdf = async () => {
      if (!selectedCarKey || !carOverride?.hasIndexedDbPdf) {
        setCustomPdfObjectUrl("");
        setCustomPdfStoredName("");
        return;
      }
      const record = await loadCustomBrochurePdfBlob(selectedCarKey);
      if (cancelled) return;
      if (record?.blob) {
        objUrl = URL.createObjectURL(record.blob);
        setCustomPdfObjectUrl(objUrl);
        setCustomPdfStoredName(record.fileName || "");
      } else {
        setCustomPdfObjectUrl("");
        setCustomPdfStoredName("");
      }
    };

    loadBlobPdf();
    return () => {
      cancelled = true;
      if (objUrl) URL.revokeObjectURL(objUrl);
    };
  }, [
    selectedCarKey,
    carOverride?.hasIndexedDbPdf,
    carOverride?.customPdfUpdatedAt,
  ]);

  const resolvedCustomPdfUrl =
    customPdfObjectUrl ||
    carOverride?.customPdfUrl ||
    carOverride?.customPdfDataUrl ||
    "";

  const customPdfAsset =
    carOverride?.outputMode === "custom-pdf" && resolvedCustomPdfUrl
      ? {
          url: resolvedCustomPdfUrl,
          fileName:
            customPdfStoredName ||
            carOverride.customPdfName ||
            `e-brosur-${(selectedCar?.name || "wuling").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.pdf`,
        }
      : null;
  const officialAsset =
    officialAssetRaw &&
    carOverride?.outputMode !== "custom-template" &&
    !customPdfAsset
      ? officialAssetRaw
      : null;

  const baseProfile = getBrochureProfile(selectedCar);
  const profile = {
    ...baseProfile,
    scriptTitle: carOverride?.scriptTitle?.trim() || baseProfile.scriptTitle,
    headline: carOverride?.headline?.trim() || baseProfile.headline,
    priceTag: carOverride?.priceTag?.trim() || baseProfile.priceTag,
    cardLeftTitle:
      carOverride?.highlight1Title?.trim() || baseProfile.cardLeftTitle,
    cardRightTitle:
      carOverride?.highlight2Title?.trim() || baseProfile.cardRightTitle,
    promoNote: carOverride?.promoNote?.trim() || "",
    heroImageUrl: carOverride?.heroImageUrl?.trim() || selectedCar?.image || "",
  };

  const activeTheme =
    BROCHURE_LAYOUT_THEMES[
      carOverride?.themeId || brochureConfig.layout?.themeId || "classic-blue"
    ] || BROCHURE_LAYOUT_THEMES["classic-blue"];

  const enabledFields = (brochureConfig.fields || []).filter(
    (f) => f.enabled !== false,
  );
  const layoutSettings = brochureConfig.layout || {};
  const nearestDealer = getNearestDealer(formData.city);

  const getFieldValue = (field) => {
    if (field.systemKey && field.systemKey in formData) {
      return formData[field.systemKey];
    }
    return customAnswers[field.id] ?? (field.type === "checkbox" ? false : "");
  };

  const setFieldValue = (field, val) => {
    if (field.systemKey && field.systemKey in formData) {
      setFormData((prev) => ({ ...prev, [field.systemKey]: val }));
    } else {
      setCustomAnswers((prev) => ({ ...prev, [field.id]: val }));
    }
  };

  const handleSubmitForm = (e) => {
    e.preventDefault();
    for (const field of enabledFields) {
      if (field.type === "nearest_dealer" || !field.required) continue;
      const val = getFieldValue(field);
      if (field.type === "consent" || field.type === "checkbox") {
        if (!val) {
          showToast(
            `Harap centang ${field.label || "persetujuan"} terlebih dahulu!`,
            "error",
          );
          return;
        }
      } else if (!String(val || "").trim()) {
        showToast(`Harap isi atau pilih "${field.label}"!`, "error");
        return;
      }
    }

    // Catatan: Notifikasi Admin TIDAK dikirim saat Submit preview, hanya saat user menekan tombol Download PDF.
    setIsPreviewMode(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
    showToast("Preview E-Brosur resmi berhasil disiapkan!");
  };

  const emitBrochureDownloadNotification = async () => {
    const customLabeledAnswers = {};
    enabledFields.forEach((field) => {
      if (!field.systemKey) {
        const val = customAnswers[field.id];
        if (val !== undefined && val !== "" && val !== false) {
          customLabeledAnswers[field.label] =
            val === true ? "Ya" : String(val);
        }
      }
    });

    await recordBrochureDownload({
      customer_name: formData.name.trim() || currentUser?.name || "Customer",
      customer_email:
        formData.email.trim() || currentUser?.email || "guest@wuling.id",
      phone: formData.phone.trim() || "-",
      city: formData.city || "-",
      nearest_dealer: nearestDealer,
      car_id: selectedCar?.id ?? null,
      car_name: selectedCar?.name || formData.carName || "-",
      buy_plan: formData.buyPlan || "-",
      payment: formData.payment || "-",
      price_offer: formData.priceOffer || "-",
      form_answers: customLabeledAnswers,
    });
  };

  const handleDownloadPdf = async () => {
    if (!selectedCar || isDownloadingPdf) return;
    setIsDownloadingPdf(true);

    try {
      // 0. Jika Admin mengunggah PDF kustom untuk unit ini, unduh PDF kustom Admin
      if (customPdfAsset?.url) {
        const link = document.createElement("a");
        link.href = customPdfAsset.url;
        link.download = customPdfAsset.fileName;
        document.body.appendChild(link);
        link.click();
        link.remove();
        await emitBrochureDownloadNotification();
        showToast(`E-Brosur ${selectedCar.name} berhasil diunduh!`);
        return;
      }

      // 1. Jika model ini memiliki file PDF resmi asli Wuling, unduh file resmi aslinya secara langsung
      if (officialAsset?.officialPdfUrl) {
        const response = await fetch(officialAsset.officialPdfUrl);
        if (!response.ok) {
          throw new Error("File PDF resmi tidak ditemukan.");
        }
        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = officialAsset.downloadFileName;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
        await emitBrochureDownloadNotification();
        showToast(`E-Brosur resmi ${selectedCar.name} berhasil diunduh!`);
        return;
      }

      // 2. Untuk model lainnya (atau unit yang memakai Template Layout Update Admin):
      //    Generate PDF 2 halaman bergaya brosur resmi Wuling HANYA menggunakan foto mobil terpilih
      const [{ jsPDF }, { default: autoTable }, carImgs] = await Promise.all([
        import("jspdf"),
        import("jspdf-autotable"),
        loadCarImageVariants(profile.heroImageUrl || selectedCar.image),
      ]);

      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageW = doc.internal.pageSize.getWidth(); // 210
      const pageH = doc.internal.pageSize.getHeight(); // 297

      // ======================================================================
      // HALAMAN 1: COVER — MENGIKUTI LAYOUT & TEMA YANG DIATUR ADMIN
      // ======================================================================
      const slate = activeTheme.pdfSlate || [66, 76, 106];
      const slateDark = activeTheme.pdfDarkText ? [255, 255, 255] : [58, 66, 94];
      const topRgb = activeTheme.pdfSkyTop || [118, 186, 250];
      const botRgb = activeTheme.pdfSkyBottom || [188, 224, 254];

      // Background langit/tema (gradasi 6 pita) + lantai
      const skyBands = Array.from({ length: 6 }, (_, i) => {
        const t = i / 5;
        return [
          Math.round(topRgb[0] + (botRgb[0] - topRgb[0]) * t),
          Math.round(topRgb[1] + (botRgb[1] - topRgb[1]) * t),
          Math.round(topRgb[2] + (botRgb[2] - topRgb[2]) * t),
        ];
      });
      skyBands.forEach((c, i) => {
        doc.setFillColor(c[0], c[1], c[2]);
        doc.rect(0, i * 28, pageW, 28.5, "F");
      });
      doc.setFillColor(196, 197, 200);
      doc.rect(0, 168, pageW, pageH - 168, "F");
      doc.setFillColor(176, 177, 182);
      doc.rect(0, 205, pageW, pageH - 205, "F");

      // Logo Wuling (kiri atas)
      doc.setFont("helvetica", "bold");
      doc.setFontSize(17);
      doc.setTextColor(
        activeTheme.pdfDarkText ? 255 : slate[0],
        activeTheme.pdfDarkText ? 255 : slate[1],
        activeTheme.pdfDarkText ? 255 : slate[2],
      );
      doc.text("WULING", 16, 28);
      doc.setFontSize(5.5);
      doc.setFont("helvetica", "normal");
      doc.text("MOTORS INDONESIA", 16, 32);

      // Nama model script (kanan atas)
      doc.setFont("times", "bolditalic");
      doc.setFontSize(24);
      doc.setTextColor(
        activeTheme.pdfDarkText ? 255 : slate[0],
        activeTheme.pdfDarkText ? 255 : slate[1],
        activeTheme.pdfDarkText ? 255 : slate[2],
      );
      doc.text(profile.scriptTitle, pageW - 16, 28, { align: "right" });

      // Headline besar
      doc.setFont("helvetica", "bold");
      doc.setFontSize(profile.headline.length > 24 ? 26 : 34);
      doc.setTextColor(slateDark[0], slateDark[1], slateDark[2]);
      doc.text(profile.headline, pageW / 2, 78, {
        align: "center",
        maxWidth: pageW - 24,
      });

      // Foto unit (lebar penuh) — hanya foto mobil terpilih
      const heroY = 92;
      const heroH = 112;
      if (carImgs?.full) {
        doc.addImage(carImgs.full, "JPEG", 0, heroY, pageW, heroH);
      } else {
        doc.setFillColor(226, 232, 240);
        doc.rect(0, heroY, pageW, heroH, "F");
        doc.setFontSize(16);
        doc.setTextColor(71, 85, 105);
        doc.text(selectedCar.name, pageW / 2, heroY + heroH / 2, {
          align: "center",
        });
      }

      // "Mulai dari Rp... Juta*"
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(slate[0], slate[1], slate[2]);
      doc.text("Mulai", 38, 218);
      doc.text("dari", 38, 224);
      doc.setFontSize(35);
      doc.text(profile.priceTag, 52, 224);
      doc.setFont("helvetica", "italic");
      doc.setFontSize(7.5);
      doc.setTextColor(71, 85, 105);
      doc.text(
        `*Special price area ${formData.city || "Jakarta"} ${selectedCar.name} • OTR ${formatRupiah(selectedCar.price)}`,
        pageW / 2,
        231,
        { align: "center" },
      );

      // 2 kartu putih bawah (foto unit yang sama, crop detail)
      const cardY = 238;
      const cardH = 46;
      const leftCardW = 132;
      const rightCardX = 14 + leftCardW + 6;
      const rightCardW = pageW - 14 - rightCardX;

      const drawCard = (x, w, imgData, caption) => {
        doc.setFillColor(255, 255, 255);
        doc.roundedRect(x, cardY, w, cardH, 4, 4, "F");
        doc.setFillColor(slate[0], slate[1], slate[2]);
        doc.roundedRect(x + 2.5, cardY + 2.5, w - 5, 31, 2.5, 2.5, "F");
        if (imgData) {
          doc.addImage(imgData, "JPEG", x + 3.5, cardY + 3.5, w - 7, 29);
        }
        doc.setFont("helvetica", "bold");
        doc.setFontSize(6.8);
        doc.setTextColor(slate[0], slate[1], slate[2]);
        const capLines = doc.splitTextToSize(caption, w - 8);
        doc.text(capLines, x + w / 2, cardY + 39.5, { align: "center" });
      };
      drawCard(
        14,
        leftCardW,
        carImgs?.leftFocus || carImgs?.full,
        `${profile.cardLeftTitle} - ${profile.cardLeftSub}`,
      );
      drawCard(
        rightCardX,
        rightCardW,
        carImgs?.rightFocus || carImgs?.full,
        `${profile.cardRightTitle}`,
      );

      // ======================================================================
      // HALAMAN 2: SPECIFICATION — MENGIKUTI LAYOUT HALAMAN 2 BROSUR RESMI
      // ======================================================================
      doc.addPage("a4", "portrait");

      const specBody = [];
      profile.specs.forEach((group) => {
        specBody.push([
          {
            content: group.section,
            colSpan: 3,
            styles: {
              fillColor: [127, 138, 163],
              textColor: [255, 255, 255],
              fontStyle: "normal",
              fontSize: 5.2,
              cellPadding: 0.9,
            },
          },
        ]);
        group.rows.forEach((r) => {
          specBody.push([
            r[0],
            { content: r[1], styles: { halign: "center" } },
            { content: r[2], styles: { halign: "center" } },
          ]);
        });
      });

      autoTable(doc, {
        startY: 7,
        margin: { left: 7, right: 78 },
        tableWidth: 125,
        head: [
          [
            {
              content: "SPECIFICATION",
              styles: { halign: "left", fontSize: 7.5, fontStyle: "normal" },
            },
            {
              content: profile.variantHeaders[0],
              styles: { halign: "center", fontSize: 5.6 },
            },
            {
              content: profile.variantHeaders[1],
              styles: { halign: "center", fontSize: 5.6 },
            },
          ],
        ],
        body: specBody,
        theme: "grid",
        styles: {
          fontSize: 5.1,
          cellPadding: 0.95,
          textColor: [40, 48, 66],
          lineColor: [196, 202, 214],
          lineWidth: 0.15,
          valign: "middle",
        },
        headStyles: {
          fillColor: [74, 85, 112],
          textColor: [255, 255, 255],
          cellPadding: 2.4,
        },
        columnStyles: {
          0: { cellWidth: 55 },
          1: { cellWidth: 35 },
          2: { cellWidth: 35 },
        },
      });

      const tableEnd = doc.lastAutoTable?.finalY || 150;

      // Kolom kanan: tile foto bergaya pill caption (hanya foto unit terpilih)
      const rx = 135;
      const rw = pageW - 7 - rx;
      const drawTile = (x, y, w, h, imgData, caption) => {
        doc.setFillColor(40, 48, 66);
        doc.rect(x, y, w, h, "F");
        if (imgData) doc.addImage(imgData, "JPEG", x, y, w, h);
        doc.setFillColor(78, 86, 108);
        const capW = Math.min(w - 6, doc.getTextWidth(caption) * 0.9 + 8);
        doc.roundedRect(x + 3, y + h - 9, Math.max(capW, 24), 6, 3, 3, "F");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(4.6);
        doc.setTextColor(255, 255, 255);
        doc.text(caption, x + 5.5, y + h - 5, { maxWidth: w - 10 });
      };

      const fb = profile.featureBoxes;
      drawTile(rx, 7, rw, 40, carImgs?.centerFocus || carImgs?.full, fb[0].title);
      const halfTileW = (rw - 3) / 2;
      drawTile(rx, 50, halfTileW, 36, carImgs?.leftFocus || carImgs?.full, fb[1].title);
      drawTile(rx + halfTileW + 3, 50, halfTileW, 36, carImgs?.rightFocus || carImgs?.full, fb[2].title);
      drawTile(rx, 89, halfTileW, 36, carImgs?.rightFocus || carImgs?.full, "PROVEN & TESTED SAFETY");
      drawTile(rx + halfTileW + 3, 89, halfTileW, 36, carImgs?.leftFocus || carImgs?.full, profile.cardRightTitle);

      // IoV & WIND
      doc.setFont("helvetica", "bold");
      doc.setFontSize(15);
      doc.setTextColor(slate[0], slate[1], slate[2]);
      doc.text("IoV", rx + halfTileW / 2, 138, { align: "center" });
      doc.text("wind", rx + halfTileW + 3 + halfTileW / 2, 138, { align: "center" });
      doc.setFont("helvetica", "bold");
      doc.setFontSize(4.6);
      doc.text("Wuling Remote Control App", rx + halfTileW / 2, 143, { align: "center" });
      doc.text("WULING INDONESIAN COMMAND", rx + halfTileW + 3 + halfTileW / 2, 143, { align: "center" });

      // EXTERIOR COLORS — baris foto unit + nama warna
      const colorsTitleY = Math.max(tableEnd + 9, 152);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(6.5);
      doc.setTextColor(40, 48, 66);
      doc.text("EXTERIOR COLORS", 7, colorsTitleY);

      const colorList = profile.colors.slice(0, 6);
      const cGap = 3;
      const cW = (pageW - 14 - cGap * (colorList.length - 1)) / colorList.length;
      colorList.forEach((clr, idx) => {
        const cx = 7 + idx * (cW + cGap);
        const cy = colorsTitleY + 3;
        if (carImgs?.full) {
          doc.addImage(carImgs.full, "JPEG", cx, cy, cW, cW * 0.6);
        }
        const [r, g, b] = hexToRgb(clr.hex);
        const [br, bg, bb] = hexToRgb(clr.border);
        doc.setFillColor(r, g, b);
        doc.setDrawColor(br, bg, bb);
        doc.setLineWidth(0.25);
        doc.roundedRect(cx + 2, cy + cW * 0.6 + 1.5, cW - 4, 2.4, 1, 1, "FD");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(4.8);
        doc.setTextColor(40, 48, 66);
        doc.text(clr.name, cx + cW / 2, cy + cW * 0.6 + 8, { align: "center" });
      });

      // Disclaimer (kiri) + kotak kontak (kanan)
      const infoY = colorsTitleY + cW * 0.6 + 16;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(5.2);
      doc.setTextColor(90, 100, 120);
      doc.text(
        doc.splitTextToSize(
          "Setiap gambar, ilustrasi, dan warna mobil mungkin sedikit berbeda dari sesungguhnya. Materi promosi ini tidak menampilkan detail setiap model secara lengkap.",
          90,
        ),
        7,
        infoY + 3,
      );
      doc.text(
        doc.splitTextToSize(
          "Untuk peningkatan mutu dan penyesuaian dengan perkembangan teknologi, PT SGMW Sales Indonesia sewaktu-waktu dapat mengubah spesifikasi, perlengkapan standar, atau data lain dalam materi promosi.",
          90,
        ),
        7,
        infoY + 14,
      );

      const boxX = 108;
      const boxW = pageW - 7 - boxX;
      doc.setFillColor(232, 234, 238);
      doc.setDrawColor(100, 108, 130);
      doc.setLineWidth(0.3);
      doc.roundedRect(boxX, infoY, boxW, 30, 2, 2, "FD");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(6);
      doc.setTextColor(40, 48, 66);
      doc.text("Untuk Informasi Lebih Lanjut, Hubungi:", boxX + boxW / 2, infoY + 6, { align: "center" });
      doc.setFontSize(6.6);
      doc.setTextColor(200, 30, 40);
      doc.text(nearestDealer, boxX + boxW / 2, infoY + 12, { align: "center" });
      doc.setFont("helvetica", "normal");
      doc.setFontSize(5.4);
      doc.setTextColor(60, 70, 90);
      doc.text(`Pemohon: ${formData.name} (${formData.city})`, boxX + boxW / 2, infoY + 18, { align: "center" });
      doc.text(`${formData.payment} • Rencana ${formData.buyPlan} • ${formData.phone}`, boxX + boxW / 2, infoY + 22.5, { align: "center" });
      doc.setFont("helvetica", "bold");
      doc.text(`OTR: ${formatRupiah(selectedCar.price)}`, boxX + boxW / 2, infoY + 27, { align: "center" });

      // Baris badge garansi / servis / hotline
      const badgeY = infoY + 40;
      const badgeItems = profile.isEv
        ? [
            ["FREE LIFETIME WARRANTY", "FOR CORE EV COMPONENTS*"],
            ["3 DAYS SERVICE", "GUARANTEE*"],
            ["FREE CHARGING DEVICE", "AND INSTALLATION*"],
          ]
        : [
            ["5 YEARS / 100.000 KM", "GENERAL VEHICLE WARRANTY*"],
            ["3 DAYS SERVICE", "GUARANTEE*"],
            ["FREE SERVICE", "FIRST 5 SERVICES*"],
          ];
      const bw = 60;
      badgeItems.forEach((b, i) => {
        const bx = 18 + i * (bw + 4);
        doc.setFillColor(74, 85, 112);
        doc.roundedRect(bx, badgeY, bw, 12, 2.5, 2.5, "F");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(6.2);
        doc.setTextColor(255, 255, 255);
        doc.text(b[0], bx + bw / 2, badgeY + 5, { align: "center" });
        doc.setFontSize(5.2);
        doc.text(b[1], bx + bw / 2, badgeY + 9.2, { align: "center" });
      });

      const badge2Y = badgeY + 16;
      const badge2 = [
        ["7 DAYS INSTALLATION", "HOME CHARGING DEVICE*"],
        [
          "24H WULING HOTLINE SERVICE",
          layoutSettings.hotlineNumber || "0800-100-5050",
        ],
        ["WMS WULING", "MOBILE SERVICE"],
      ];
      const bw2 = [54, 70, 54];
      let bx2 = 14;
      badge2.forEach((b, i) => {
        doc.setFillColor(74, 85, 112);
        doc.roundedRect(bx2, badge2Y, bw2[i], 13, 2.5, 2.5, "F");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(i === 1 ? 6 : 6.2);
        doc.setTextColor(255, 255, 255);
        doc.text(b[0], bx2 + bw2[i] / 2, badge2Y + 5, { align: "center" });
        doc.setFontSize(i === 1 ? 9.5 : 5.4);
        doc.text(b[1], bx2 + bw2[i] / 2, badge2Y + 10.6, { align: "center" });
        bx2 += bw2[i] + 4;
      });

      // Footer sosial media
      doc.setFont("helvetica", "normal");
      doc.setFontSize(6);
      doc.setTextColor(40, 48, 66);
      doc.text(
        layoutSettings.footerText ||
          "www.wuling.id     Wuling Motors Indonesia     @WulingMotorsID     @wulingmotorsid     @wulingmotorsid",
        10,
        pageH - 9,
      );
      doc.setFontSize(4.8);
      doc.text("*) S&K Berlaku", pageW - 10, pageH - 5, { align: "right" });

      const safeFileName = (selectedCar.name || "wuling")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-");
      doc.save(`e-brosur-${safeFileName}.pdf`);
      await emitBrochureDownloadNotification();
      showToast(`E-Brosur ${selectedCar.name} berhasil diunduh!`);
    } catch (err) {
      console.error("Gagal mengunduh PDF brosur:", err);
      showToast("Gagal mengunduh file PDF brosur.", "error");
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  // ==========================================================================
  // TAMPILAN 1: FORM WAJIB ISI SEBELUM PREVIEW & DOWNLOAD BROSUR
  // ==========================================================================
  if (!isPreviewMode) {
    return (
      <section className="max-w-xl mx-auto">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-stone-50/60">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-red-600 block">
                {layoutSettings.formBadge || "Layanan E-Brochure Resmi"}
              </span>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 mt-0.5">
                {layoutSettings.formTitle || "Formulir Download Brosur Wuling"}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {layoutSettings.formSubtitle ||
                  "Lengkapi data di bawah ini untuk melihat preview dan mengunduh E-Brosur resmi sesuai unit mobil yang dipilih."}
              </p>
            </div>
            <WulingLogo className="h-5 w-auto object-contain shrink-0 hidden sm:block" />
          </div>

          {formData.carName && selectedCar && (
            <div className="mx-6 mt-5 p-3 rounded-xl bg-stone-50 border border-slate-200 flex items-center gap-3">
              <img
                src={profile.heroImageUrl || selectedCar.image}
                alt={selectedCar.name}
                className="w-16 h-11 rounded-lg object-cover shrink-0 bg-slate-200"
              />
              <div className="min-w-0 flex-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-red-600 block">
                  Unit Brosur Dipilih
                </span>
                <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                  {selectedCar.name}
                </p>
              </div>
              {customPdfAsset ? (
                <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-bold shrink-0">
                  Brosur Terbaru Admin
                </span>
              ) : (
                officialAsset && (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold shrink-0">
                    PDF Resmi Wuling
                  </span>
                )
              )}
            </div>
          )}

          <form onSubmit={handleSubmitForm} className="p-6 space-y-4 text-sm">
            {enabledFields.map((field) => {
              const val = getFieldValue(field);

              if (field.type === "radio") {
                return (
                  <div key={field.id} className="space-y-2.5">
                    <label className="block font-semibold text-slate-800 text-sm">
                      {field.label}
                      {field.required && (
                        <span className="text-red-600 ml-1">*</span>
                      )}
                    </label>
                    <div className="space-y-2">
                      {(field.options || []).map((opt) => (
                        <label
                          key={opt}
                          className="flex items-center gap-2.5 cursor-pointer text-slate-700 text-sm"
                        >
                          <input
                            type="radio"
                            name={field.id}
                            value={opt}
                            checked={val === opt}
                            onChange={(e) =>
                              setFieldValue(field, e.target.value)
                            }
                            className="w-4 h-4 accent-slate-700"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                );
              }

              if (field.type === "city") {
                return (
                  <div key={field.id}>
                    <select
                      required={field.required}
                      value={val}
                      onChange={(e) => setFieldValue(field, e.target.value)}
                      className={`w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:border-slate-600 ${
                        !val ? "text-slate-400" : "text-slate-800"
                      }`}
                    >
                      <option value="">{field.placeholder || field.label}</option>
                      {INDONESIAN_CITIES.map((ct) => (
                        <option key={ct} value={ct} className="text-slate-800">
                          {ct}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              }

              if (field.type === "nearest_dealer") {
                return (
                  <div key={field.id}>
                    <input
                      type="text"
                      readOnly
                      value={formData.city ? nearestDealer : ""}
                      placeholder={field.placeholder || field.label}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-200/75 text-slate-600 text-sm cursor-not-allowed"
                    />
                  </div>
                );
              }

              if (field.type === "car_select") {
                return (
                  <div key={field.id}>
                    <select
                      required={field.required}
                      value={val}
                      onChange={(e) => setFieldValue(field, e.target.value)}
                      className={`w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:border-slate-600 ${
                        !val ? "text-slate-400" : "text-slate-800"
                      }`}
                    >
                      <option value="">
                        {field.placeholder || field.label}
                      </option>
                      {cars.map((c) => (
                        <option
                          key={c.id || c.name}
                          value={c.name}
                          className="text-slate-800"
                        >
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              }

              if (field.type === "select") {
                return (
                  <div key={field.id} className="space-y-1">
                    <label className="block font-semibold text-slate-800 text-xs">
                      {field.label}
                      {field.required && (
                        <span className="text-red-600 ml-1">*</span>
                      )}
                    </label>
                    <select
                      required={field.required}
                      value={val}
                      onChange={(e) => setFieldValue(field, e.target.value)}
                      className={`w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:border-slate-600 ${
                        !val ? "text-slate-400" : "text-slate-800"
                      }`}
                    >
                      <option value="">
                        {field.placeholder || `Pilih ${field.label}`}
                      </option>
                      {(field.options || []).map((opt) => (
                        <option key={opt} value={opt} className="text-slate-800">
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              }

              if (field.type === "textarea") {
                return (
                  <div key={field.id} className="space-y-1">
                    {!field.systemKey && (
                      <label className="block font-semibold text-slate-800 text-xs">
                        {field.label}
                        {field.required && (
                          <span className="text-red-600 ml-1">*</span>
                        )}
                      </label>
                    )}
                    <textarea
                      rows={3}
                      required={field.required}
                      placeholder={field.placeholder || field.label}
                      value={val}
                      onChange={(e) => setFieldValue(field, e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-slate-600"
                    />
                  </div>
                );
              }

              if (field.type === "consent" || field.type === "checkbox") {
                return (
                  <label
                    key={field.id}
                    className="flex items-start gap-2.5 cursor-pointer pt-1"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(val)}
                      onChange={(e) => setFieldValue(field, e.target.checked)}
                      className="mt-1 w-4 h-4 rounded border-slate-300 accent-slate-700 shrink-0"
                    />
                    <span className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                      {field.placeholder || field.label}
                    </span>
                  </label>
                );
              }

              return (
                <div key={field.id} className="space-y-1">
                  {!field.systemKey && (
                    <label className="block font-semibold text-slate-800 text-xs">
                      {field.label}
                      {field.required && (
                        <span className="text-red-600 ml-1">*</span>
                      )}
                    </label>
                  )}
                  <input
                    type={field.type || "text"}
                    required={field.required}
                    placeholder={field.placeholder || field.label}
                    value={val}
                    onChange={(e) => setFieldValue(field, e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-slate-600"
                  />
                </div>
              );
            })}

            <button
              type="submit"
              className="w-full py-3.5 rounded-lg bg-[#354458] hover:bg-[#273342] text-white font-semibold text-sm transition shadow-xs"
            >
              {layoutSettings.submitButtonText || "Submit"}
            </button>
          </form>
        </div>
      </section>
    );
  }

  // ==========================================================================
  // TAMPILAN 2: PREVIEW E-BROSUR FULL SCREEN SEBELUM DOWNLOAD PDF
  // ==========================================================================
  return (
    <ModalPortal
      fullScreen
      zClass="z-[95]"
      backdropClass="bg-slate-950"
      onClose={closePreviewFullscreen}
    >
      <div
        ref={previewRootRef}
        className="w-full h-full flex flex-col bg-slate-950 text-slate-100"
      >
        {/* Top Action Bar Fullscreen */}
        <header className="bg-slate-900/95 border-b border-slate-800 px-3 sm:px-6 py-2.5 sm:py-3 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={closePreviewFullscreen}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 transition shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Form</span>
            </button>

            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-400 hidden sm:flex items-center justify-center shrink-0">
              <Eye className="w-4 h-4" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xs sm:text-sm font-bold text-white truncate">
                  Preview E-Brosur: {selectedCar?.name}
                </h2>
                <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px] font-bold">
                  <CheckCircle2 className="w-3 h-3" />
                  {customPdfAsset
                    ? "Brosur Terbaru Admin"
                    : officialAsset
                      ? "Brosur Resmi Wuling"
                      : "Siap Diunduh"}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 truncate hidden sm:block">
                Pemohon: <strong className="text-slate-200">{formData.name}</strong> ({formData.city}) • Dealer:{" "}
                <strong className="text-slate-200">{nearestDealer}</strong> •{" "}
                <strong className="text-slate-200">{formData.payment}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleBrowserFullscreen}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 transition"
              title="Masuk/Keluar Layar Penuh Browser"
            >
              {isBrowserFullscreen ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">
                {isBrowserFullscreen ? "Keluar Fullscreen" : "Fullscreen"}
              </span>
            </button>

            {(customPdfAsset?.url || officialAsset?.officialPdfUrl) && (
              <a
                href={customPdfAsset?.url || officialAsset?.officialPdfUrl}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 transition"
                title="Buka PDF di tab baru"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Tab Baru</span>
              </a>
            )}

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isDownloadingPdf}
              className="px-3.5 sm:px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition shadow-sm"
            >
              <FileDown className="w-4 h-4" />
              <span>
                {isDownloadingPdf
                  ? "Menyiapkan PDF..."
                  : "Download Brosur (PDF)"}
              </span>
            </button>
          </div>
        </header>

        {/* Area Konten Fullscreen */}
        <div
          className={`flex-1 min-h-0 ${
            customPdfAsset
              ? "flex flex-col overflow-hidden bg-slate-900"
              : "overflow-y-auto px-3 sm:px-6 py-4 sm:py-6 space-y-6 bg-slate-950"
          }`}
        >
          {customPdfAsset ? (
            <div className="w-full h-full flex-1 flex flex-col">
              <iframe
                src={`${customPdfAsset.url}#navpanes=0&view=FitH`}
                title={`Preview PDF ${selectedCar?.name}`}
                className="w-full h-full flex-1 border-0 bg-slate-900"
              />
            </div>
          ) : officialAsset ? (
            <div
              className={`${
                officialAsset.isLandscape ? "max-w-6xl" : "max-w-5xl"
              } w-full mx-auto space-y-6`}
            >
              {officialAsset.previewPages.map((pageImgUrl, index) => (
                <div
                  key={pageImgUrl}
                  className="bg-white rounded-2xl border border-slate-700 shadow-2xl overflow-hidden"
                >
                  <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs text-slate-300">
                    <span className="font-semibold flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-red-500" />
                      {officialAsset.label}
                    </span>
                    <span className="font-bold text-slate-400">
                      Halaman {index + 1} / {officialAsset.previewPages.length}
                    </span>
                  </div>
                  <div className="bg-slate-900 overflow-x-auto">
                    <img
                      src={pageImgUrl}
                      alt={`${selectedCar?.name} - Halaman ${index + 1}`}
                      className={`w-full h-auto block ${
                        officialAsset.isLandscape ? "min-w-[680px] sm:min-w-0" : ""
                      }`}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* ====================================================================
               MODE B: PREVIEW E-BROSUR SESUAI LAYOUT & TEMA TERBARU DARI ADMIN
               ==================================================================== */
            <div className="max-w-5xl w-full mx-auto space-y-6">
          {/* HALAMAN 1 */}
          <div
            className={`rounded-2xl overflow-hidden border border-slate-300 shadow-md bg-gradient-to-b ${activeTheme.coverGradient} text-white`}
          >
            <div className="p-5 sm:p-10 space-y-6">
              {/* Top Bar: Wuling Logo + TKDN / Dibangun di Indonesia */}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="bg-white/95 px-3 py-1.5 rounded-lg inline-block">
                    <WulingLogo className="h-5 sm:h-6 w-auto object-contain" />
                  </div>
                </div>
                <div className="flex items-center gap-3 text-right">
                  {profile.isEv && (
                    <div className="hidden sm:flex items-center rounded-lg overflow-hidden border border-white/40 shadow-xs">
                      <span className="bg-[#193a7a] text-white font-extrabold text-xs px-2.5 py-1.5">
                        EV
                      </span>
                      <span className="bg-white text-[#193a7a] font-extrabold text-[10px] px-2 py-1.5 border-t-2 border-red-600">
                        RESMI
                      </span>
                    </div>
                  )}
                  <div className="leading-none">
                    <span className="text-[9px] font-bold tracking-wider uppercase block text-white/90">
                      {layoutSettings.dealerSignature ||
                        "WULING DIBANGUN DI INDONESIA"}
                    </span>
                    <span className="text-sm sm:text-base font-extrabold tracking-wide block">
                      INDONESIA
                    </span>
                    <span className="text-[9px] font-bold bg-white text-slate-800 px-1.5 py-0.5 rounded-xs inline-block mt-0.5">
                      UNTUK ANDA
                    </span>
                  </div>
                </div>
              </div>

              {/* Script Title & Spaced Headline */}
              <div className="text-center space-y-2 py-2">
                <div className="font-serif italic font-bold text-3xl sm:text-5xl text-white drop-shadow-xs">
                  {profile.scriptTitle}
                </div>
                <h1 className="text-sm sm:text-2xl font-bold tracking-[0.22em] text-white uppercase">
                  {profile.headline}
                </h1>
              </div>

              {/* Hero Photo Mobil Ini Saja */}
              <div className="bg-white/95 p-2 sm:p-3 rounded-2xl shadow-lg">
                <div className="aspect-[16/9] rounded-xl overflow-hidden bg-stone-100">
                  <img
                    src={profile.heroImageUrl || selectedCar?.image}
                    alt={selectedCar?.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Harga Mulai Dari */}
              {layoutSettings.showPriceOnCover !== false && (
                <div className="text-center">
                  <div className="inline-flex items-baseline gap-2 bg-white/95 text-slate-900 px-5 py-2.5 rounded-2xl shadow-sm">
                    <span className="text-xs sm:text-sm font-bold text-slate-600">
                      Mulai dari
                    </span>
                    <span className="text-2xl sm:text-3xl font-extrabold text-[#1e293b]">
                      {profile.priceTag}
                    </span>
                  </div>
                </div>
              )}

              {profile.promoNote && (
                <div className="text-center">
                  <span className="inline-block px-4 py-1.5 rounded-xl bg-white/15 border border-white/25 text-xs font-semibold text-white">
                    {profile.promoNote}
                  </span>
                </div>
              )}

              {/* 2 Kartu Highlight Bawah — HANYA crop detail dari foto unit */}
              <div className="grid sm:grid-cols-2 gap-4 pt-1">
                <div className="rounded-2xl overflow-hidden border-2 border-white/85 bg-slate-900/90 shadow-md">
                  <div className="h-36 sm:h-44 overflow-hidden">
                    <img
                      src={profile.heroImageUrl || selectedCar?.image}
                      alt={`${selectedCar?.name} highlight 1`}
                      className="w-full h-full object-cover object-left scale-125"
                    />
                  </div>
                  <div className="p-3.5">
                    <p className="text-xs font-extrabold uppercase tracking-wide text-white">
                      {profile.cardLeftTitle}
                    </p>
                    <p className="text-[11px] text-slate-200 mt-0.5">
                      {profile.cardLeftSub}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl overflow-hidden border-2 border-white/85 bg-slate-900/90 shadow-md">
                  <div className="h-36 sm:h-44 overflow-hidden">
                    <img
                      src={profile.heroImageUrl || selectedCar?.image}
                      alt={`${selectedCar?.name} highlight 2`}
                      className="w-full h-full object-cover object-right scale-125"
                    />
                  </div>
                  <div className="p-3.5">
                    <p className="text-xs font-extrabold uppercase tracking-wide text-white">
                      {profile.cardRightTitle}
                    </p>
                    <p className="text-[11px] text-slate-200 mt-0.5">
                      {profile.cardRightSub}
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-[10px] text-stone-300 pt-1">
                *) Harga OTR {formatRupiah(selectedCar?.price || 0)} area{" "}
                {formData.city || "Jakarta"} ({nearestDealer}). Syarat &amp;
                ketentuan berlaku.
              </p>
            </div>
          </div>

          {/* HALAMAN 2 */}
          <div className="rounded-2xl overflow-hidden border border-slate-300 shadow-md bg-white p-4 sm:p-8 space-y-6">
            <h3 className="text-xs sm:text-sm font-semibold tracking-[0.25em] text-[#2d4c73] uppercase">
              TABLE OF SPECIFICATIONS
            </h3>

            <div className="grid lg:grid-cols-12 gap-5 items-start">
              {/* Tabel Spesifikasi Kiri */}
              <div className="lg:col-span-7 border border-slate-300 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[11px]">
                    <thead className="bg-[#1c2d48] text-white">
                      <tr>
                        <th className="p-2.5 font-bold uppercase tracking-wider">
                          {selectedCar?.name}
                        </th>
                        <th className="p-2.5 text-center font-bold">
                          {profile.variantHeaders[0]}
                        </th>
                        <th className="p-2.5 text-center font-bold">
                          {profile.variantHeaders[1]}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {profile.specs.map((group) => (
                        <React.Fragment key={group.section}>
                          <tr className="bg-[#263852] text-white">
                            <td
                              colSpan={3}
                              className="px-2.5 py-1.5 font-bold text-[10px] uppercase tracking-wider"
                            >
                              {group.section}
                            </td>
                          </tr>
                          {group.rows.map((row) => (
                            <tr
                              key={row[0]}
                              className="border-t border-slate-200 even:bg-sky-50/50"
                            >
                              <td className="p-2 font-medium text-slate-700">
                                {row[0]}
                              </td>
                              <td className="p-2 text-center text-slate-800">
                                {row[1]}
                              </td>
                              <td className="p-2 text-center text-slate-800 font-semibold">
                                {row[2]}
                              </td>
                            </tr>
                          ))}
                        </React.Fragment>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Kolom Kanan: 3 Foto Highlight (100% hanya foto mobil ini), WIND/MyWuling+, Warna & Kontak */}
              <div className="lg:col-span-5 space-y-4">
                {profile.featureBoxes.map((fb, idx) => (
                  <div
                    key={fb.title}
                    className="rounded-xl overflow-hidden bg-[#182130] text-white shadow-xs"
                  >
                    <div className="h-28 overflow-hidden">
                      <img
                        src={selectedCar?.image}
                        alt={`${selectedCar?.name} feature ${idx + 1}`}
                        className={`w-full h-full object-cover scale-110 ${
                          idx === 0
                            ? "object-left"
                            : idx === 1
                              ? "object-center"
                              : "object-right"
                        }`}
                      />
                    </div>
                    <div className="p-2.5">
                      <div className="text-[10.5px] font-extrabold uppercase tracking-wide">
                        {fb.title}
                      </div>
                      <div className="text-[9.5px] text-slate-300 leading-snug mt-0.5">
                        {fb.sub}
                      </div>
                    </div>
                  </div>
                ))}

                {/* Surrounded With Comforting Technology */}
                <div className="pt-1 text-center space-y-2">
                  <div className="text-[10px] tracking-[0.16em] text-slate-500 uppercase border-b border-slate-200 pb-1">
                    SURROUNDED WITH COMFORTING TECHNOLOGY
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2.5 rounded-xl bg-stone-50 border border-slate-200">
                      <div className="text-base font-extrabold text-[#1c2d48]">
                        WIND
                      </div>
                      <div className="text-[9px] text-slate-500">
                        Wuling Indonesian Command
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-stone-50 border border-slate-200">
                      <div className="text-base font-extrabold text-[#1c2d48]">
                        MyWULING+
                      </div>
                      <div className="text-[9px] text-slate-500">
                        Smart Connectivity App
                      </div>
                    </div>
                  </div>
                </div>

                {/* Exterior Colors dengan Thumbnail Mobil Ini Sendiri */}
                <div className="space-y-2 pt-1">
                  <h4 className="text-[11px] font-extrabold text-[#1c2d48] uppercase tracking-wider">
                    EXTERIOR COLORS
                  </h4>
                  <div className="grid grid-cols-3 gap-2">
                    {profile.colors.map((clr) => (
                      <div
                        key={clr.name}
                        className="p-2 rounded-xl bg-stone-50 border border-slate-200 text-center space-y-1.5"
                      >
                        <img
                          src={selectedCar?.image}
                          alt={`${selectedCar?.name} ${clr.name}`}
                          className="w-full h-11 object-cover rounded-md"
                        />
                        <div
                          style={{
                            backgroundColor: clr.hex,
                            borderColor: clr.border,
                          }}
                          className="w-full h-2.5 rounded-full border"
                        />
                        <span className="text-[9px] font-extrabold text-slate-700 block leading-tight">
                          {clr.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Kotak Untuk Informasi Lebih Lanjut, Hubungi */}
                <div className="p-4 rounded-xl bg-slate-100 border border-slate-300 text-center space-y-1">
                  <span className="text-[11px] font-bold text-slate-800 block">
                    Untuk Informasi Lebih Lanjut, Hubungi:
                  </span>
                  <span className="text-xs font-extrabold text-red-600 block">
                    {nearestDealer}
                  </span>
                  <span className="text-[11px] text-slate-600 block">
                    Pemohon: <strong>{formData.name}</strong> ({formData.city})
                  </span>
                  <span className="text-[11px] text-slate-600 block">
                    Pembayaran: <strong>{formData.payment}</strong> • Rencana:{" "}
                    <strong>{formData.buyPlan}</strong>
                  </span>
                </div>
              </div>
            </div>

            {/* Warranty & Hotline */}
            {layoutSettings.showWarrantyBadges !== false && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-3 border-t border-slate-200">
                <div className="p-3 rounded-xl bg-[#334155] text-white flex items-center gap-2.5">
                  <Sparkles className="w-5 h-5 text-amber-300 shrink-0" />
                  <div className="leading-tight">
                    <span className="text-[10px] font-extrabold block">
                      {profile.isEv
                        ? "FREE LIFETIME WARRANTY"
                        : "5 YEARS / 100.000 KM"}
                    </span>
                    <span className="text-[9px] text-slate-200">
                      {profile.isEv
                        ? "FOR CORE EV COMPONENTS*"
                        : "GENERAL VEHICLE WARRANTY*"}
                    </span>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#334155] text-white flex items-center gap-2.5">
                  <PhoneCall className="w-5 h-5 text-sky-300 shrink-0" />
                  <div className="leading-tight">
                    <span className="text-[10px] font-extrabold block">
                      24H WULING HOTLINE SERVICE
                    </span>
                    <span className="text-xs font-extrabold text-white">
                      {layoutSettings.hotlineNumber || "0800-100-5050"}
                    </span>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#334155] text-white flex items-center gap-2.5">
                  <Wrench className="w-5 h-5 text-emerald-300 shrink-0" />
                  <div className="leading-tight">
                    <span className="text-[10px] font-extrabold block">
                      WMS • WULING MOBILE SERVICE
                    </span>
                    <span className="text-[9px] text-slate-200">
                      JARINGAN DILER SELURUH INDONESIA
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Footer Resmi */}
            <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 font-medium">
              <span>
                {layoutSettings.footerText ||
                  "www.wuling.id • Wuling Motors Indonesia • @WulingMotorsID • @wulingmotorsid"}
              </span>
              <span>*S&amp;K Berlaku</span>
            </div>
          </div>
        </div>
          )}

          {/* Tombol Download Bawah (Untuk Mode Non-Iframe agar mudah dijangkau setelah scroll) */}
          {!customPdfAsset && (
            <div className="max-w-5xl w-full mx-auto flex justify-end pb-4">
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={isDownloadingPdf}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition shadow-sm"
              >
                <FileDown className="w-4 h-4" />
                <span>
                  {isDownloadingPdf
                    ? "Menyiapkan File PDF..."
                    : `Download E-Brosur ${selectedCar?.name || "Wuling"} (PDF)`}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </ModalPortal>
  );
}
