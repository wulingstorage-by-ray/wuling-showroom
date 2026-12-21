import React, { useState } from "react";
import {
  Ticket,
  Plus,
  Trash2,
  Eye,
  Edit3,
  Save,
  X,
  Search,
  RotateCcw,
  Power,
  CheckCircle2,
  Calendar,
  ImagePlus,
} from "lucide-react";
import ModalPortal from "../ModalPortal";

const VOUCHER_CATEGORIES = [
  "Booking Servis",
  "Sparepart",
  "Pembelian Mobil",
  "Umum",
];

const EMPTY_VOUCHER_FORM = {
  code: "",
  title: "",
  category: "Booking Servis",
  discount_label: "",
  description: "",
  image_url: "",
  quota: "",
  valid_until: "",
};

function resizeJpegFileToDataUrl(file, maxWidth = 960, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => reject(new Error("File gambar JPEG tidak valid."));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.readAsDataURL(file);
  });
}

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
  const [categoryFilter, setCategoryFilter] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("Semua");
  const [sortBy, setSortBy] = useState("default");

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newForm, setNewForm] = useState(EMPTY_VOUCHER_FORM);

  const [selectedVoucherModal, setSelectedVoucherModal] = useState(null);
  const [isEditingVoucher, setIsEditingVoucher] = useState(false);
  const [editForm, setEditForm] = useState(null);

  const [claimSearch, setClaimSearch] = useState("");
  const [imageUploadError, setImageUploadError] = useState("");

  const handlePickVoucherJpeg = async (e, targetMode) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const isJpeg =
      file.type === "image/jpeg" || /\.(jpe?g)$/i.test(file.name || "");
    if (!isJpeg) {
      const msg = "Hanya menerima file foto berformat JPEG (.jpg / .jpeg).";
      setImageUploadError(msg);
      showToast?.(msg, "error");
      return;
    }
    setImageUploadError("");
    try {
      const dataUrl = await resizeJpegFileToDataUrl(file);
      if (targetMode === "new") {
        setNewForm((prev) => ({ ...prev, image_url: dataUrl }));
      } else {
        setEditForm((prev) => (prev ? { ...prev, image_url: dataUrl } : prev));
      }
      showToast?.("Foto JPEG voucher berhasil dimuat!");
    } catch (err) {
      setImageUploadError(err.message || "Gagal memproses foto JPEG.");
    }
  };

  const openVoucherDetail = (voucher) => {
    setSelectedVoucherModal(voucher);
    setEditForm({ ...voucher, image_url: voucher.image_url || "" });
    setImageUploadError("");
    setIsEditingVoucher(false);
  };

  const getVoucherStatus = (v) => {
    if (v.is_active === false) return "Nonaktif";
    const remaining = Math.max(
      0,
      Number(v.quota || 0) - Number(v.claimed_count || 0),
    );
    if (remaining <= 0) return "Habis";
    return "Aktif";
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isFilterActive =
    Boolean(normalizedQuery) ||
    categoryFilter !== "Semua" ||
    statusFilter !== "Semua" ||
    sortBy !== "default";

  const resetFilters = () => {
    setSearchQuery("");
    setCategoryFilter("Semua");
    setStatusFilter("Semua");
    setSortBy("default");
  };

  const filterAndSortVouchers = (list) => {
    const filtered = list.filter((v) => {
      const matchSearch =
        !normalizedQuery ||
        (v.code || "").toLowerCase().includes(normalizedQuery) ||
        (v.title || "").toLowerCase().includes(normalizedQuery) ||
        (v.discount_label || "").toLowerCase().includes(normalizedQuery) ||
        (v.description || "").toLowerCase().includes(normalizedQuery) ||
        (v.category || "").toLowerCase().includes(normalizedQuery);

      const st = getVoucherStatus(v);
      const matchStatus = statusFilter === "Semua" || st === statusFilter;

      return matchSearch && matchStatus;
    });

    if (sortBy === "quota-asc") {
      return [...filtered].sort(
        (a, b) => Number(a.quota || 0) - Number(b.quota || 0),
      );
    }
    if (sortBy === "quota-desc") {
      return [...filtered].sort(
        (a, b) => Number(b.quota || 0) - Number(a.quota || 0),
      );
    }
    if (sortBy === "claimed-desc") {
      return [...filtered].sort(
        (a, b) => Number(b.claimed_count || 0) - Number(a.claimed_count || 0),
      );
    }
    if (sortBy === "title-asc") {
      return [...filtered].sort((a, b) =>
        (a.title || "").localeCompare(b.title || ""),
      );
    }
    return filtered;
  };

  const extraCategories = vouchers
    .map((v) => v.category || "Umum")
    .filter((cat) => !VOUCHER_CATEGORIES.includes(cat));
  const allCategories = Array.from(
    new Set([...VOUCHER_CATEGORIES, ...extraCategories]),
  );

  const visibleCategories =
    categoryFilter === "Semua" ? allCategories : [categoryFilter];

  const totalMatchedVouchers = filterAndSortVouchers(
    vouchers.filter(
      (v) =>
        categoryFilter === "Semua" ||
        (v.category || "Umum") === categoryFilter,
    ),
  ).length;

  const handleAddSubmit = (e) => {
    e.preventDefault();
    const code = newForm.code.trim().toUpperCase();
    if (!code || !newForm.title.trim()) {
      showToast?.("Kode kupon dan judul voucher wajib diisi!", "error");
      return;
    }

    const payload = {
      code,
      title: newForm.title.trim(),
      category: newForm.category,
      discount_label: newForm.discount_label.trim(),
      description: newForm.description.trim(),
      image_url: (newForm.image_url || "").trim(),
      quota: Math.max(1, Number(newForm.quota || 50)),
      claimed_count: 0,
      valid_until: newForm.valid_until || "2026-12-31",
      is_active: true,
    };

    const commitAdd = async () => {
      const ok = await onAddVoucher(payload);
      if (ok !== false) {
        setNewForm(EMPTY_VOUCHER_FORM);
        setIsAddModalOpen(false);
      }
    };

    if (requestConfirm) {
      requestConfirm({
        title: "Tambah Kupon & Voucher Baru?",
        message: `Apakah Anda yakin ingin menambahkan voucher "${payload.title}" (${payload.code}, kuota ${payload.quota})?`,
        confirmLabel: "Ya, Tambah Voucher",
        tone: "primary",
        onConfirm: commitAdd,
      });
      return;
    }

    commitAdd();
  };

  const handleSaveEditedVoucher = async (e) => {
    e.preventDefault();
    if (!editForm || !editForm.code?.trim() || !editForm.title?.trim()) {
      showToast?.("Kode dan judul voucher wajib diisi!", "error");
      return;
    }

    const updatedPayload = {
      ...editForm,
      code: editForm.code.trim().toUpperCase(),
      title: editForm.title.trim(),
      discount_label: (editForm.discount_label || "").trim(),
      description: (editForm.description || "").trim(),
      image_url: (editForm.image_url || "").trim(),
      quota: Math.max(1, Number(editForm.quota || 1)),
      valid_until: editForm.valid_until || "2026-12-31",
    };

    const commitSave = async () => {
      const ok = await onUpdateVoucher(updatedPayload);
      if (ok !== false) {
        setSelectedVoucherModal(updatedPayload);
        setIsEditingVoucher(false);
      }
    };

    if (requestConfirm) {
      requestConfirm({
        title: "Simpan Perubahan Voucher?",
        message: `Apakah Anda yakin ingin menyimpan pembaruan kupon "${updatedPayload.code}" (${updatedPayload.title})?`,
        confirmLabel: "Ya, Simpan Perubahan",
        tone: "primary",
        onConfirm: commitSave,
      });
      return;
    }

    await commitSave();
  };

  const handleUpdateQuota = (voucher, delta) => {
    const nextQuota = Math.max(1, Number(voucher.quota || 1) + delta);
    if (nextQuota === Number(voucher.quota || 1)) return;
    const isAdd = delta > 0;
    const commitQuota = async () => {
      await onUpdateVoucher({ ...voucher, quota: nextQuota });
    };
    if (requestConfirm) {
      requestConfirm({
        title: isAdd ? "Tambah Kuota Voucher?" : "Kurangi Kuota Voucher?",
        message: `Apakah Anda yakin ingin mengubah kuota "${voucher.code}" dari ${voucher.quota} menjadi ${nextQuota}?`,
        confirmLabel: "Ya, Ubah Kuota",
        tone: isAdd ? "primary" : "danger",
        onConfirm: commitQuota,
      });
      return;
    }
    commitQuota();
  };

  const handleToggleActive = (voucher) => {
    const nextActive = voucher.is_active === false;
    const commitToggle = async () => {
      const ok = await onUpdateVoucher({ ...voucher, is_active: nextActive });
      if (ok !== false && selectedVoucherModal?.id === voucher.id) {
        setSelectedVoucherModal({ ...voucher, is_active: nextActive });
        setEditForm({ ...voucher, is_active: nextActive });
      }
    };
    if (requestConfirm) {
      requestConfirm({
        title: nextActive ? "Aktifkan Voucher?" : "Nonaktifkan Voucher?",
        message: `Apakah Anda yakin ingin ${nextActive ? "mengaktifkan" : "menonaktifkan"} kupon "${voucher.code}" (${voucher.title})?`,
        confirmLabel: nextActive ? "Ya, Aktifkan" : "Ya, Nonaktifkan",
        tone: nextActive ? "primary" : "danger",
        onConfirm: commitToggle,
      });
      return;
    }
    commitToggle();
  };

  const handleDelete = (voucher) => {
    const commitDelete = async () => {
      await onDeleteVoucher(voucher.id);
      if (selectedVoucherModal?.id === voucher.id) {
        setSelectedVoucherModal(null);
      }
    };
    if (requestConfirm) {
      requestConfirm({
        title: "Hapus Kupon & Voucher?",
        message: `Apakah Anda yakin ingin menghapus permanen kupon "${voucher.code}" (${voucher.title})?`,
        confirmLabel: "Ya, Hapus Voucher",
        tone: "danger",
        onConfirm: commitDelete,
      });
      return;
    }
    commitDelete();
  };

  const filteredClaims = voucherClaims.filter((c) => {
    const q = claimSearch.trim().toLowerCase();
    if (!q) return true;
    return [
      c.claim_code,
      c.voucher_code,
      c.voucher_title,
      c.customer_name,
      c.customer_email,
      c.status,
      c.used_in,
    ]
      .filter(Boolean)
      .some((val) => String(val).toLowerCase().includes(q));
  });

  return (
    <>
      {/* Toolbar Atas: Pencarian, Filter & 1 Tombol Tambah Voucher (Mirip Manajemen Stok Mobil) */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-base text-slate-900">
              Pencarian &amp; Filter Kupon &amp; Voucher
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Menampilkan <strong>{totalMatchedVouchers}</strong> dari{" "}
              <strong>{vouchers.length}</strong> kupon promo terdaftar
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setNewForm(EMPTY_VOUCHER_FORM);
              setImageUploadError("");
              setIsAddModalOpen(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition shadow-xs shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Voucher</span>
          </button>
        </div>

        {/* Input Search + Filter Status + Sort */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="sm:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari kode kupon, judul promo, benefit, atau deskripsi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-stone-50 border border-slate-200 text-xs focus:outline-none focus:border-red-600 focus:bg-white"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-stone-50 border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:border-red-600 focus:bg-white"
          >
            <option value="Semua">Semua Status Voucher</option>
            <option value="Aktif">Aktif (Tersedia)</option>
            <option value="Nonaktif">Nonaktif</option>
            <option value="Habis">Kuota Habis</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-stone-50 border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:border-red-600 focus:bg-white"
          >
            <option value="default">Urutan Default</option>
            <option value="quota-asc">Kuota: Paling Sedikit</option>
            <option value="quota-desc">Kuota: Paling Banyak</option>
            <option value="claimed-desc">Klaim: Terbanyak</option>
            <option value="title-asc">Judul Voucher (A - Z)</option>
          </select>
        </div>

        {/* Filter Kategori Pills + Reset */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            {["Semua", ...allCategories].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                  categoryFilter === cat
                    ? "bg-red-600 text-white"
                    : "bg-stone-100 border border-slate-200/80 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {isFilterActive && (
            <button
              type="button"
              onClick={resetFilters}
              className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filter</span>
            </button>
          )}
        </div>
      </div>

      {/* Daftar Voucher Dikelompokkan per Kategori (Mirip Daftar Mobil Dikelompokkan per Jenis) */}
      {totalMatchedVouchers === 0 ? (
        <div className="bg-white p-10 rounded-2xl border border-dashed border-slate-200 text-center space-y-3">
          <p className="text-xs font-semibold text-slate-700">
            Tidak ada kupon &amp; voucher yang cocok dengan pencarian atau filter
            saat ini.
          </p>
          {isFilterActive && (
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-red-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Pencarian &amp; Filter</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {visibleCategories.map((category) => {
            const categoryVouchers = filterAndSortVouchers(
              vouchers.filter((v) => (v.category || "Umum") === category),
            );
            if (
              categoryVouchers.length === 0 &&
              (Boolean(normalizedQuery) || statusFilter !== "Semua")
            ) {
              return null;
            }
            const totalRemaining = categoryVouchers.reduce(
              (s, v) =>
                s + Math.max(0, Number(v.quota || 0) - Number(v.claimed_count || 0)),
              0,
            );

            return (
              <div
                key={category}
                className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-4"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-bold text-base text-slate-900">
                      Kategori: {category}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {categoryVouchers.length} kupon &amp; voucher terdaftar
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-lg bg-red-50 text-red-700 text-xs font-bold">
                    Sisa: {totalRemaining} Kuota
                  </span>
                </div>

                {categoryVouchers.length === 0 ? (
                  <p className="text-xs text-slate-400 py-2">
                    Belum ada voucher pada kategori ini.
                  </p>
                ) : (
                  <>
                    {/* Tampilan Kartu Mobile (< md) */}
                    <div className="md:hidden space-y-3">
                      {categoryVouchers.map((v) => {
                        const st = getVoucherStatus(v);
                        return (
                          <div
                            key={v.id}
                            className="p-4 rounded-xl bg-stone-50 border border-slate-200 space-y-3"
                          >
                            <div className="flex items-start gap-3">
                              {v.image_url ? (
                                <img
                                  src={v.image_url}
                                  alt={v.title}
                                  className="w-12 h-12 rounded-xl object-cover border border-slate-200 bg-stone-100 shrink-0"
                                />
                              ) : (
                                <div className="w-11 h-11 rounded-xl bg-red-50 border border-red-100 text-red-600 flex items-center justify-center shrink-0">
                                  <Ticket className="w-5 h-5" />
                                </div>
                              )}
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-mono text-[11px] font-bold text-red-600">
                                    {v.code}
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                      st === "Aktif"
                                        ? "bg-emerald-100 text-emerald-800"
                                        : st === "Habis"
                                          ? "bg-amber-100 text-amber-800"
                                          : "bg-slate-200 text-slate-600"
                                    }`}
                                  >
                                    {st}
                                  </span>
                                </div>
                                <span className="font-bold text-sm text-slate-900 block leading-snug mt-0.5">
                                  {v.title}
                                </span>
                                {v.discount_label && (
                                  <span className="inline-block mt-0.5 text-[11px] font-semibold text-emerald-700">
                                    {v.discount_label}
                                  </span>
                                )}
                                <p className="text-[11px] text-slate-500 mt-1">
                                  s/d {v.valid_until} • Terklaim:{" "}
                                  {v.claimed_count || 0}/{v.quota}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70">
                              <button
                                type="button"
                                onClick={() => handleToggleActive(v)}
                                className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-[11px] font-semibold inline-flex items-center gap-1"
                              >
                                <Power className="w-3 h-3" />
                                <span>
                                  {v.is_active !== false
                                    ? "Nonaktifkan"
                                    : "Aktifkan"}
                                </span>
                              </button>

                              <div className="inline-flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-2 py-1">
                                <button
                                  type="button"
                                  onClick={() => handleUpdateQuota(v, -1)}
                                  className="w-6 h-6 rounded bg-stone-50 border border-slate-200 hover:bg-slate-100 font-bold text-slate-700"
                                >
                                  -
                                </button>
                                <span className="text-xs font-bold text-slate-900 min-w-[54px] text-center">
                                  {v.quota} Kuota
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateQuota(v, 1)}
                                  className="w-6 h-6 rounded bg-stone-50 border border-slate-200 hover:bg-slate-100 font-bold text-slate-700"
                                >
                                  +
                                </button>
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openVoucherDetail(v)}
                                className="flex-1 py-2 px-3 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition"
                              >
                                <Eye className="w-3.5 h-3.5 text-red-600" />
                                <span>Detail &amp; Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(v)}
                                className="py-2 px-3 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-red-50 hover:text-red-600 hover:border-red-200 text-xs font-semibold inline-flex items-center justify-center gap-1 transition"
                                title="Hapus Voucher"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Hapus</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Tampilan Tabel Desktop (>= md) */}
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full min-w-[740px] text-left text-xs">
                        <thead className="bg-stone-50 text-slate-500 border-b border-slate-200">
                          <tr>
                            <th className="p-3">Kode &amp; Nama Voucher</th>
                            <th className="p-3">Benefit Promo</th>
                            <th className="p-3">Berlaku &amp; Terklaim</th>
                            <th className="p-3">Status</th>
                            <th className="p-3">Atur Kuota</th>
                            <th className="p-3 text-right">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {categoryVouchers.map((v) => {
                            const st = getVoucherStatus(v);
                            return (
                              <tr key={v.id}>
                                <td className="p-3">
                                  <div className="flex items-center gap-3 min-w-[210px]">
                                    {v.image_url ? (
                                      <img
                                        src={v.image_url}
                                        alt={v.title}
                                        className="w-12 h-9 rounded-md object-cover border border-slate-200 bg-stone-100 shrink-0"
                                      />
                                    ) : (
                                      <div className="w-10 h-8 rounded-md bg-red-50 border border-red-100 text-red-600 flex items-center justify-center shrink-0">
                                        <Ticket className="w-4 h-4" />
                                      </div>
                                    )}
                                    <div className="min-w-0">
                                      <span className="font-semibold text-slate-900 block">
                                        {v.title}
                                      </span>
                                      <span className="font-mono text-[11px] font-bold text-red-600">
                                        {v.code}
                                      </span>
                                    </div>
                                  </div>
                                </td>
                                <td className="p-3 font-semibold text-emerald-700">
                                  {v.discount_label || "-"}
                                </td>
                                <td className="p-3 text-slate-600 whitespace-nowrap">
                                  <div>s/d {v.valid_until || "-"}</div>
                                  <div className="text-[11px] text-slate-400">
                                    Terklaim: {v.claimed_count || 0} / {v.quota}
                                  </div>
                                </td>
                                <td className="p-3">
                                  <button
                                    type="button"
                                    onClick={() => handleToggleActive(v)}
                                    title="Klik untuk ubah status aktif/nonaktif"
                                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition ${
                                      st === "Aktif"
                                        ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                        : st === "Habis"
                                          ? "bg-amber-50 text-amber-700"
                                          : "bg-slate-200 text-slate-600 hover:bg-slate-300"
                                    }`}
                                  >
                                    {st}
                                  </button>
                                </td>
                                <td className="p-3">
                                  <div className="inline-flex items-center gap-2 bg-stone-50 border border-slate-200 rounded-lg px-2 py-1">
                                    <button
                                      type="button"
                                      onClick={() => handleUpdateQuota(v, -1)}
                                      className="w-5 h-5 rounded bg-white border border-slate-200 hover:bg-slate-100 font-bold text-slate-700"
                                    >
                                      -
                                    </button>
                                    <span className="font-bold text-slate-900 min-w-[48px] text-center">
                                      {v.quota} Kuota
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleUpdateQuota(v, 1)}
                                      className="w-5 h-5 rounded bg-white border border-slate-200 hover:bg-slate-100 font-bold text-slate-700"
                                    >
                                      +
                                    </button>
                                  </div>
                                </td>
                                <td className="p-3 text-right">
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => openVoucherDetail(v)}
                                      className="px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-slate-200 text-slate-700 font-semibold inline-flex items-center gap-1 transition"
                                      title="Lihat Detail & Edit Voucher"
                                    >
                                      <Eye className="w-3.5 h-3.5 text-red-600" />
                                      <span>Detail</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDelete(v)}
                                      className="p-1.5 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 transition"
                                      title="Hapus Voucher"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Riwayat Claim Voucher Pelanggan */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-bold text-base text-slate-900">
              Riwayat Claim Voucher Pelanggan ({voucherClaims.length})
            </h3>
            <p className="text-xs text-slate-500">
              Verifikasi kode klaim dan tandai voucher pelanggan yang telah
              ditukarkan di showroom.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari kode klaim atau customer..."
              value={claimSearch}
              onChange={(e) => setClaimSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-2 rounded-xl bg-stone-50 border border-slate-200 text-xs focus:outline-none focus:border-red-600 focus:bg-white"
            />
          </div>
        </div>

        {filteredClaims.length === 0 ? (
          <div className="p-8 rounded-2xl bg-stone-50 border border-dashed border-slate-200 text-center text-xs text-slate-500">
            {voucherClaims.length === 0
              ? "Belum ada pelanggan yang mengklaim voucher."
              : "Tidak ada riwayat klaim yang sesuai dengan pencarian."}
          </div>
        ) : (
          <>
            <div className="md:hidden space-y-3">
              {filteredClaims.map((claim) => (
                <div
                  key={claim.id}
                  className="p-4 rounded-xl bg-stone-50 border border-slate-200 space-y-2.5 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono font-bold text-red-600 block">
                        {claim.claim_code}
                      </span>
                      <span className="font-bold text-sm text-slate-900">
                        {claim.voucher_title}
                      </span>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                        claim.status === "Tersedia"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {claim.status}
                    </span>
                  </div>
                  <div className="text-slate-600">
                    Customer: <strong>{claim.customer_name}</strong> (
                    {claim.customer_email})
                  </div>
                  {claim.used_in && (
                    <div className="text-[11px] text-slate-500">
                      Digunakan di: {claim.used_in}
                    </div>
                  )}
                  {claim.status === "Tersedia" && onMarkClaimUsed && (
                    <button
                      type="button"
                      onClick={() => onMarkClaimUsed(claim)}
                      className="w-full py-2 rounded-xl bg-slate-900 hover:bg-red-600 text-white font-semibold inline-flex items-center justify-center gap-1.5 transition"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Tandai Dipakai</span>
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead className="bg-stone-50 text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="p-3">Kode Klaim</th>
                    <th className="p-3">Voucher &amp; Promo</th>
                    <th className="p-3">Customer</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredClaims.map((claim) => (
                    <tr key={claim.id}>
                      <td className="p-3 font-mono font-bold text-red-600">
                        {claim.claim_code}
                      </td>
                      <td className="p-3">
                        <div className="font-semibold text-slate-900">
                          {claim.voucher_title}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Kode: {claim.voucher_code}
                          {claim.used_in ? ` • ${claim.used_in}` : ""}
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="font-semibold text-slate-800">
                          {claim.customer_name}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {claim.customer_email}
                        </div>
                      </td>
                      <td className="p-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            claim.status === "Tersedia"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-200 text-slate-600"
                          }`}
                        >
                          {claim.status}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        {claim.status === "Tersedia" && onMarkClaimUsed ? (
                          <button
                            type="button"
                            onClick={() => onMarkClaimUsed(claim)}
                            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-red-600 text-white font-semibold inline-flex items-center gap-1 transition"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Tandai Dipakai</span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400">
                            Selesai
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* MODAL TAMBAH KUPON & VOUCHER BARU (Mirip Modal Tambah Unit Mobil Baru) */}
      {isAddModalOpen && (
        <ModalPortal onClose={() => setIsAddModalOpen(false)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-xl animate-modal">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white z-10">
              <div>
                <span className="text-[11px] font-bold text-red-600 uppercase">
                  Form Voucher Baru
                </span>
                <h4 className="font-bold text-base text-slate-900">
                  Tambah Kupon &amp; Voucher Baru
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="p-6 space-y-4 text-xs">
              <div className="grid sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Kode Kupon *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Mis. SERVISHEMAT25"
                    value={newForm.code}
                    onChange={(e) =>
                      setNewForm({
                        ...newForm,
                        code: e.target.value.toUpperCase(),
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono uppercase"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Kategori Voucher *
                  </label>
                  <select
                    value={newForm.category}
                    onChange={(e) =>
                      setNewForm({ ...newForm, category: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white"
                  >
                    {VOUCHER_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Judul Voucher *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Mis. Diskon Tune Up EV 25%"
                    value={newForm.title}
                    onChange={(e) =>
                      setNewForm({ ...newForm, title: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Kuota Klaim *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="Mis. 50"
                    value={newForm.quota}
                    onChange={(e) =>
                      setNewForm({ ...newForm, quota: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Label Benefit Promo
                  </label>
                  <input
                    type="text"
                    placeholder="Mis. Potongan Rp 200.000"
                    value={newForm.discount_label}
                    onChange={(e) =>
                      setNewForm({ ...newForm, discount_label: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Berlaku Sampai *
                  </label>
                  <input
                    type="date"
                    required
                    value={newForm.valid_until}
                    onChange={(e) =>
                      setNewForm({ ...newForm, valid_until: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              {/* Upload Foto Voucher (JPEG) */}
              <div className="space-y-2">
                <label className="block font-semibold text-slate-700">
                  Foto Voucher / Banner Promo (JPEG)
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder="URL foto JPEG (https://...jpg) atau pilih file"
                    value={
                      (newForm.image_url || "").startsWith("data:")
                        ? ""
                        : newForm.image_url || ""
                    }
                    onChange={(e) => {
                      setImageUploadError("");
                      setNewForm({ ...newForm, image_url: e.target.value });
                    }}
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                  <label className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-red-600 text-white font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition shrink-0">
                    <ImagePlus className="w-4 h-4" />
                    <span>Pilih Foto JPEG</span>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,image/jpeg"
                      onChange={(e) => handlePickVoucherJpeg(e, "new")}
                      className="hidden"
                    />
                  </label>
                </div>
                {imageUploadError && (
                  <p className="text-[11px] font-semibold text-red-600">
                    {imageUploadError}
                  </p>
                )}
                {newForm.image_url && (
                  <div className="flex items-center gap-3 p-2.5 rounded-xl bg-stone-50 border border-slate-200">
                    <img
                      src={newForm.image_url}
                      alt="Pratinjau foto voucher"
                      className="w-24 h-16 rounded-lg object-cover border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="text-[11px] font-semibold text-emerald-700 block">
                        Foto JPEG siap disimpan
                      </span>
                      <span className="text-[10px] text-slate-500 truncate block">
                        {newForm.image_url.startsWith("data:")
                          ? "File JPEG lokal terkompresi"
                          : newForm.image_url}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setNewForm({ ...newForm, image_url: "" })
                      }
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-red-50 hover:text-red-600 text-[11px] font-semibold shrink-0"
                    >
                      Hapus
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Deskripsi &amp; Syarat Penggunaan Voucher
                </label>
                <textarea
                  rows={3}
                  placeholder="Deskripsi singkat manfaat voucher dan ketentuan pemakaian..."
                  value={newForm.description}
                  onChange={(e) =>
                    setNewForm({ ...newForm, description: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-stone-50 text-slate-700 font-semibold transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold inline-flex items-center gap-1.5 transition"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Simpan Voucher</span>
                </button>
              </div>
            </form>
          </div>
        </ModalPortal>
      )}

      {/* MODAL DETAIL & EDIT VOUCHER (Mirip Modal Detail & Edit Stok Mobil) */}
      {selectedVoucherModal && (
        <ModalPortal onClose={() => setSelectedVoucherModal(null)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-xl animate-modal">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white z-10">
              <div>
                <span className="text-[11px] font-bold text-red-600 uppercase">
                  {isEditingVoucher
                    ? "Mode Edit Kupon Voucher"
                    : "Detail Kupon Voucher"}
                </span>
                <h4 className="font-bold text-base text-slate-900">
                  {selectedVoucherModal.title}
                </h4>
              </div>
              <div className="flex items-center gap-2">
                {!isEditingVoucher && (
                  <button
                    type="button"
                    onClick={() => setIsEditingVoucher(true)}
                    className="px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold flex items-center gap-1.5 transition"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Voucher</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedVoucherModal(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6">
              {!isEditingVoucher ? (
                <div className="space-y-5">
                  {selectedVoucherModal.image_url && (
                    <div className="rounded-xl overflow-hidden border border-slate-200 aspect-[16/9] bg-stone-100">
                      <img
                        src={selectedVoucherModal.image_url}
                        alt={selectedVoucherModal.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="p-5 rounded-xl bg-gradient-to-r from-slate-900 via-slate-800 to-red-950 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-bold text-red-300 uppercase tracking-wider block">
                        Kode Promo Resmi
                      </span>
                      <span className="text-2xl font-mono font-bold tracking-wide">
                        {selectedVoucherModal.code}
                      </span>
                    </div>
                    <span
                      className={`self-start sm:self-center px-3 py-1 rounded-full text-xs font-bold ${
                        selectedVoucherModal.is_active !== false
                          ? "bg-emerald-500 text-white"
                          : "bg-slate-600 text-slate-200"
                      }`}
                    >
                      {getVoucherStatus(selectedVoucherModal)}
                    </span>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-stone-50 border border-slate-100">
                      <span className="text-slate-400 block text-[11px]">
                        Kategori Promo
                      </span>
                      <span className="font-bold text-slate-900">
                        {selectedVoucherModal.category}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-stone-50 border border-slate-100">
                      <span className="text-slate-400 block text-[11px]">
                        Label Benefit
                      </span>
                      <span className="font-bold text-emerald-700 text-sm">
                        {selectedVoucherModal.discount_label || "-"}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-stone-50 border border-slate-100">
                      <span className="text-slate-400 block text-[11px]">
                        Kuota &amp; Klaim
                      </span>
                      <span className="font-bold text-slate-900">
                        {selectedVoucherModal.claimed_count || 0} terklaim dari{" "}
                        {selectedVoucherModal.quota} kuota
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-stone-50 border border-slate-100">
                      <span className="text-slate-400 block text-[11px]">
                        Masa Berlaku
                      </span>
                      <span className="font-bold text-slate-900 inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-red-600" />
                        s/d {selectedVoucherModal.valid_until || "-"}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-stone-50 border border-slate-100 text-xs space-y-1">
                    <span className="text-slate-400 block text-[11px]">
                      Deskripsi &amp; Syarat Voucher
                    </span>
                    <p className="text-slate-700 leading-relaxed">
                      {selectedVoucherModal.description ||
                        "Tidak ada deskripsi tambahan."}
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(selectedVoucherModal)}
                      className="px-4 py-2 rounded-xl border border-slate-300 hover:bg-stone-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <Power className="w-3.5 h-3.5" />
                      <span>
                        {selectedVoucherModal.is_active !== false
                          ? "Nonaktifkan Voucher"
                          : "Aktifkan Voucher"}
                      </span>
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSaveEditedVoucher} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-3.5 text-xs">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Kode Kupon
                      </label>
                      <input
                        type="text"
                        required
                        value={editForm.code}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            code: e.target.value.toUpperCase(),
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 font-mono uppercase"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Kategori Voucher
                      </label>
                      <select
                        value={editForm.category}
                        onChange={(e) =>
                          setEditForm({ ...editForm, category: e.target.value })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white"
                      >
                        {VOUCHER_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Judul Voucher
                      </label>
                      <input
                        type="text"
                        required
                        value={editForm.title}
                        onChange={(e) =>
                          setEditForm({ ...editForm, title: e.target.value })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Kuota Klaim
                      </label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={editForm.quota}
                        onChange={(e) =>
                          setEditForm({ ...editForm, quota: e.target.value })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Label Benefit Promo
                      </label>
                      <input
                        type="text"
                        value={editForm.discount_label || ""}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            discount_label: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Berlaku Sampai
                      </label>
                      <input
                        type="date"
                        required
                        value={editForm.valid_until || ""}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            valid_until: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                      />
                    </div>
                    <div className="sm:col-span-2 space-y-2">
                      <label className="block font-semibold text-slate-700">
                        Foto Voucher / Banner Promo (JPEG)
                      </label>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          placeholder="URL foto JPEG (https://...jpg) atau pilih file"
                          value={
                            (editForm.image_url || "").startsWith("data:")
                              ? ""
                              : editForm.image_url || ""
                          }
                          onChange={(e) => {
                            setImageUploadError("");
                            setEditForm({
                              ...editForm,
                              image_url: e.target.value,
                            });
                          }}
                          className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300"
                        />
                        <label className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-red-600 text-white font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition shrink-0">
                          <ImagePlus className="w-4 h-4" />
                          <span>Pilih Foto JPEG</span>
                          <input
                            type="file"
                            accept=".jpg,.jpeg,image/jpeg"
                            onChange={(e) => handlePickVoucherJpeg(e, "edit")}
                            className="hidden"
                          />
                        </label>
                      </div>
                      {imageUploadError && (
                        <p className="text-[11px] font-semibold text-red-600">
                          {imageUploadError}
                        </p>
                      )}
                      {editForm.image_url && (
                        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-stone-50 border border-slate-200">
                          <img
                            src={editForm.image_url}
                            alt="Pratinjau foto voucher"
                            className="w-24 h-16 rounded-lg object-cover border border-slate-200 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <span className="text-[11px] font-semibold text-emerald-700 block">
                              Foto JPEG aktif
                            </span>
                            <span className="text-[10px] text-slate-500 truncate block">
                              {editForm.image_url.startsWith("data:")
                                ? "File JPEG lokal terkompresi"
                                : editForm.image_url}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setEditForm({ ...editForm, image_url: "" })
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-red-50 hover:text-red-600 text-[11px] font-semibold shrink-0"
                          >
                            Hapus
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-semibold text-slate-700 mb-1">
                        Deskripsi &amp; Syarat Penggunaan
                      </label>
                      <textarea
                        rows={3}
                        value={editForm.description || ""}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            description: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold flex items-center gap-1.5 transition"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Simpan Perubahan</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditingVoucher(false)}
                      className="px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-stone-50 text-slate-700 text-xs font-semibold"
                    >
                      Batal
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </ModalPortal>
      )}
    </>
  );
}
