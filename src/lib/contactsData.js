export const INITIAL_CONTACTS = [
  {
    id: "sales-ev",
    name: "Andi Pratama",
    role: "Senior Sales Executive (Unit EV & Hybrid)",
    hours: "Senin - Minggu • 08:30 - 17:30 WIB",
    phone_display: "0812-8800-1122",
    wa_number: "6281288001122",
    photo_url:
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80",
    note: "Konsultasi harga OTR, promo EV, simulasi kredit & inden unit terbaru.",
    default_message:
      "Halo Mas Andi (Sales Wuling Kramat Jati), saya ingin konsultasi unit mobil & promo terbaru.",
  },
  {
    id: "sales-testdrive",
    name: "Sinta Dewi",
    role: "Customer Relations & Test Drive Advisor",
    hours: "Senin - Sabtu • 09:00 - 17:00 WIB",
    phone_display: "0813-9900-3344",
    wa_number: "6281399003344",
    photo_url:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
    note: "Penjadwalan Test Drive di showroom maupun kunjungan ke rumah/kantor.",
    default_message:
      "Halo Mbak Sinta, saya ingin menjadwalkan sesi Test Drive unit Wuling.",
  },
  {
    id: "sparepart-gudang",
    name: "Raka Wijaya",
    role: "PIC Gudang & Suku Cadang Resmi",
    hours: "Senin - Sabtu • 08:30 - 16:30 WIB",
    phone_display: "0857-7700-5566",
    wa_number: "6285777005566",
    photo_url:
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80",
    note: "Cek ketersediaan sparepart, home charger 7kW, oli & estimasi pemesanan.",
    default_message:
      "Halo Mas Raka (Gudang Sparepart Wuling), saya ingin menanyakan ketersediaan suku cadang.",
  },
  {
    id: "service-bengkel",
    name: "Dimas Putra",
    role: "Service Advisor & Emergency 24 Jam",
    hours: "Setiap Hari • Layanan Darurat 24 Jam",
    phone_display: "0821-6600-7788",
    wa_number: "6282166007788",
    photo_url:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    note: "Booking servis berkala, pengecekan baterai EV & bantuan darurat jalan raya.",
    default_message:
      "Halo Mas Dimas (Servis Wuling Kramat Jati), saya ingin konsultasi layanan servis kendaraan.",
  },
];

export function formatWaNumber(rawPhone) {
  const digits = String(rawPhone || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("62")) return digits;
  return `62${digits}`;
}

export function normalizeContact(contact) {
  const phoneDisplay =
    contact?.phone_display || contact?.phoneDisplay || "";
  const waNumber =
    contact?.wa_number ||
    contact?.waNumber ||
    formatWaNumber(phoneDisplay);

  return {
    id: contact?.id ?? Date.now(),
    name: contact?.name || "",
    role: contact?.role || "",
    hours: contact?.hours || "Senin - Sabtu • 08:30 - 17:00 WIB",
    phone_display: phoneDisplay,
    wa_number: waNumber,
    photo_url: contact?.photo_url || contact?.photoUrl || "",
    note: contact?.note || "",
    default_message:
      contact?.default_message ||
      contact?.defaultMessage ||
      `Halo ${contact?.name || "Tim Wuling"}, saya ingin konsultasi layanan Wuling Showroom.`,
  };
}
