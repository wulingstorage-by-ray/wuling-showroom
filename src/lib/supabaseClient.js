import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL ||
  "https://gqlpobvihduiyttifzut.supabase.co";
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "";

export const isSupabaseConfigured = Boolean(
  SUPABASE_URL &&
  SUPABASE_ANON_KEY &&
  SUPABASE_URL !== "https://YOUR_PROJECT_ID.supabase.co",
);

export const supabase = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

export const formatRupiah = (angka) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(angka);
};

export const INITIAL_CARS = [
  {
    id: 1,
    name: "Wuling Air ev Long Range",
    category: "Electric Vehicle",
    price: 275000000,
    range_or_engine: "300 km (Full Charge)",
    transmission: "Single Reduction Gear",
    seats: "4 Penumpang",
    stock: 6,
    badge: "Terlaris EV",
    image:
      "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=1000&q=80",
    description:
      "Mobil listrik kompak perkotaan dengan biaya operasional super hemat, Easy Home Charging, dan fitur perintah suara berbahasa Indonesia (WIND).",
  },
  {
    id: 2,
    name: "Wuling BinguoEV Premium Range",
    category: "Electric Vehicle",
    price: 372000000,
    range_or_engine: "410 km (DC Fast Charging)",
    transmission: "Automatic EV",
    seats: "5 Penumpang",
    stock: 4,
    badge: "Iconic Design",
    image:
      "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=1000&q=80",
    description:
      "Hatchback listrik bergaya retro-klasik ikonik dengan kabin luas, 15 kompartemen penyimpanan, serta dukungan pengisian cepat DC.",
  },
  {
    id: 3,
    name: "Wuling Cloud EV",
    category: "Electric Vehicle",
    price: 398000000,
    range_or_engine: "460 km (High Efficiency)",
    transmission: "Automatic EV",
    seats: "5 Penumpang",
    stock: 4,
    badge: "New Flagship EV",
    image:
      "https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=1000&q=80",
    description:
      "Medium hatchback listrik dengan kenyamanan layaknya sofa rumah (Italian Bubble Sofa Style), layar kontrol 15.6 inci, dan kamera 360 derajat.",
  },
  {
    id: 4,
    name: "Wuling Almaz RS Pro Hybrid",
    category: "SUV",
    price: 442000000,
    range_or_engine: "2.0L Atkinson Hybrid",
    transmission: "Dedicated Hybrid Transmission",
    seats: "7 Penumpang",
    stock: 3,
    badge: "Smart SUV",
    image:
      "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1000&q=80",
    description:
      "SUV pintar berteknologi ADAS, Internet of Vehicle (IoV), Panoramic Sunroof, dan efisiensi bahan bakar luar biasa.",
  },
  {
    id: 5,
    name: "Wuling New Confero S",
    category: "MPV",
    price: 207700000,
    range_or_engine: "1.5L DOHC DVVT",
    transmission: "Manual 5-Speed / ACT",
    seats: "8 Penumpang",
    stock: 8,
    badge: "Keluarga Favorit",
    image:
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1000&q=80",
    description:
      "MPV keluarga tangguh dengan kabin ekstra lega hingga baris ketiga, Captain Seat opsional, dan perawatan purna jual terjangkau.",
  },
];

export const INITIAL_BOOKINGS = [
  {
    id: 101,
    customer_name: "Budi Santoso",
    customer_email: "budi@example.com",
    phone: "081234567890",
    car_name: "Wuling BinguoEV Premium Range",
    booking_date: "2026-12-10",
    booking_time: "10:00",
    status: "Confirmed",
  },
  {
    id: 102,
    customer_name: "Siti Rahmawati",
    customer_email: "siti@example.com",
    phone: "085678912345",
    car_name: "Wuling Air ev Long Range",
    booking_date: "2026-12-12",
    booking_time: "14:00",
    status: "Pending",
  },
];
