import React, { useEffect, useState } from "react";
import {
  FileText,
  Plus,
  Edit3,
  Trash2,
  RotateCcw,
  ArrowUp,
  ArrowDown,
  Car,
  ListChecks,
  Upload,
  CheckCircle2,
  Eye,
  X,
  Lock,
  ExternalLink,
  FileUp,
  Maximize2,
} from "lucide-react";
import ModalPortal from "../ModalPortal";
import { getOfficialBrochureAsset } from "../../lib/brochureAssets";
import {
  deleteCustomBrochurePdfBlob,
  formatPdfFileSize,
  getCarTemplateKey,
  getDefaultBrochureConfig,
  loadBrochureConfig,
  loadCustomBrochurePdfBlob,
  saveBrochureConfig,
  saveCustomBrochurePdfBlob,
  syncBrochureConfigFromSupabase,
} from "../../lib/brochureConfig";

const FIELD_TYPE_OPTIONS = [
  { value: "text", label: "Teks Singkat" },
  { value: "textarea", label: "Teks Panjang / Catatan" },
  { value: "email", label: "Email" },
  { value: "tel", label: "Nomor Telepon / WA" },
  { value: "number", label: "Angka" },
  { value: "radio", label: "Pilihan Radio (Satu Pilihan)" },
  { value: "select", label: "Dropdown Pilihan" },
  { value: "checkbox", label: "Checkbox Persetujuan" },
];

const EMPTY_FIELD_FORM = {
  id: "",
  label: "",
  type: "text",
  placeholder: "",
  optionsText: "",
  required: true,
  enabled: true,
  systemKey: null,
};

export default function AdminUpdateBrosur({
  cars = [],
  requestConfirm,
  showToast,
}) {
  const [subTab, setSubTab] = useState("upload-pdf"); // "upload-pdf" | "form"
  const [config, setConfig] = useState(() => loadBrochureConfig());
  const [isSaving, setIsSaving] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // State modal tambah/edit field form user
  const [isFieldModalOpen, setIsFieldModalOpen] = useState(false);
  const [editingFieldId, setEditingFieldId] = useState(null);
  const [fieldForm, setFieldForm] = useState(EMPTY_FIELD_FORM);

  // State mobil terpilih & preview objectUrl PDF yang diupload
  const [selectedCarKey, setSelectedCarKey] = useState("");
  const [uploadedPdfRecord, setUploadedPdfRecord] = useState(null);
  const [uploadedPdfPreviewUrl, setUploadedPdfPreviewUrl] = useState("");
  const [externalPdfUrlInput, setExternalPdfUrlInput] = useState("");
  const [isAdminPreviewFullscreen, setIsAdminPreviewFullscreen] =
    useState(false);

  useEffect(() => {
    let mounted = true;
    syncBrochureConfigFromSupabase().then((remote) => {
      if (mounted && remote) setConfig(remote);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const selectedCar =
    cars.find((c) => getCarTemplateKey(c) === selectedCarKey) || cars[0] || null;
  const activeCarKey = getCarTemplateKey(selectedCar);
  const currentCarOverride =
    (activeCarKey && config.carTemplates?.[activeCarKey]) || {};
  const officialAsset = getOfficialBrochureAsset(selectedCar?.name);

  // Muat PDF tersimpan (IndexedDB) setiap kali mobil yang dipilih berubah
  useEffect(() => {
    let cancelled = false;
    let localObjUrl = "";

    const loadActivePdf = async () => {
      if (!activeCarKey) {
        setUploadedPdfRecord(null);
        setUploadedPdfPreviewUrl("");
        return;
      }
      const record = await loadCustomBrochurePdfBlob(activeCarKey);
      if (cancelled) return;
      if (record?.blob) {
        localObjUrl = URL.createObjectURL(record.blob);
        setUploadedPdfRecord(record);
        setUploadedPdfPreviewUrl(localObjUrl);
      } else {
        setUploadedPdfRecord(null);
        setUploadedPdfPreviewUrl("");
      }
    };

    loadActivePdf();

    return () => {
      cancelled = true;
      if (localObjUrl) URL.revokeObjectURL(localObjUrl);
    };
  }, [activeCarKey, currentCarOverride?.customPdfUpdatedAt]);

  const persistConfig = async (nextConfig, toastMessage) => {
    setIsSaving(true);
    try {
      const saved = await saveBrochureConfig(nextConfig);
      setConfig(saved);
      if (showToast && toastMessage) showToast(toastMessage);
    } finally {
      setIsSaving(false);
    }
  };

  // ==================== UPLOAD / HAPUS PDF BROSUR ====================
  const processUploadedPdfFile = async (file) => {
    if (!file || !activeCarKey || !selectedCar) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      if (showToast) showToast("Pilih file berformat PDF (.pdf).", "error");
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      if (showToast) {
        showToast("Ukuran file PDF maksimal 25 MB.", "error");
      }
      return;
    }

    setIsSaving(true);
    try {
      const savedRecord = await saveCustomBrochurePdfBlob(activeCarKey, file);
      const nextConfig = {
        ...config,
        carTemplates: {
          ...config.carTemplates,
          [activeCarKey]: {
            ...(config.carTemplates?.[activeCarKey] || {}),
            outputMode: "custom-pdf",
            hasIndexedDbPdf: true,
            customPdfName: savedRecord.fileName,
            customPdfSize: savedRecord.size,
            customPdfUpdatedAt: savedRecord.updatedAt,
            customPdfUrl: "",
          },
        },
      };
      const saved = await saveBrochureConfig(nextConfig);
      setConfig(saved);
      setUploadedPdfRecord(savedRecord);
      setExternalPdfUrlInput("");
      if (showToast) {
        showToast(
          `Brosur PDF untuk ${selectedCar.name} berhasil diperbarui!`,
        );
      }
    } catch (err) {
      if (showToast) {
        showToast(err?.message || "Gagal menyimpan file PDF brosur.", "error");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) processUploadedPdfFile(file);
  };

  const handleDropPdf = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) processUploadedPdfFile(file);
  };

  const handleSaveExternalPdfUrl = async (e) => {
    e.preventDefault();
    const urlTrimmed = externalPdfUrlInput.trim();
    if (!urlTrimmed || !activeCarKey || !selectedCar) return;
    await deleteCustomBrochurePdfBlob(activeCarKey);
    await persistConfig(
      {
        ...config,
        carTemplates: {
          ...config.carTemplates,
          [activeCarKey]: {
            ...(config.carTemplates?.[activeCarKey] || {}),
            outputMode: "custom-pdf",
            hasIndexedDbPdf: false,
            customPdfUrl: urlTrimmed,
            customPdfName: urlTrimmed.split("/").pop() || `${selectedCar.name}.pdf`,
            customPdfSize: 0,
            customPdfUpdatedAt: new Date().toISOString(),
          },
        },
      },
      `Link PDF brosur untuk ${selectedCar.name} berhasil disimpan!`,
    );
    setExternalPdfUrlInput("");
  };

  const handleRemoveCustomPdf = () => {
    if (!activeCarKey || !selectedCar) return;
    const commitRemove = async () => {
      await deleteCustomBrochurePdfBlob(activeCarKey);
      const nextCarTemplates = { ...(config.carTemplates || {}) };
      delete nextCarTemplates[activeCarKey];
      await persistConfig(
        { ...config, carTemplates: nextCarTemplates },
        `PDF kustom untuk ${selectedCar.name} dihapus (kembali ke brosur bawaan).`,
      );
      setUploadedPdfRecord(null);
      setUploadedPdfPreviewUrl("");
    };

    if (requestConfirm) {
      requestConfirm({
        title: "Hapus PDF Upload Brosur?",
        message: `Apakah Anda yakin ingin menghapus PDF upload untuk "${selectedCar.name}" dan mengembalikannya ke brosur bawaan?`,
        confirmLabel: "Ya, Hapus PDF",
        tone: "danger",
        onConfirm: commitRemove,
      });
      return;
    }
    commitRemove();
  };

  // ==================== KELOLA FIELD FORM USER ====================
  const openAddFieldModal = () => {
    setEditingFieldId(null);
    setFieldForm(EMPTY_FIELD_FORM);
    setIsFieldModalOpen(true);
  };

  const openEditFieldModal = (field) => {
    setEditingFieldId(field.id);
    setFieldForm({
      id: field.id,
      label: field.label || "",
      type: field.type || "text",
      placeholder: field.placeholder || "",
      optionsText: Array.isArray(field.options) ? field.options.join("\n") : "",
      required: Boolean(field.required),
      enabled: field.enabled !== false,
      systemKey: field.systemKey || null,
    });
    setIsFieldModalOpen(true);
  };

  const handleSaveFieldModal = async (e) => {
    e.preventDefault();
    const labelTrimmed = fieldForm.label.trim();
    if (!labelTrimmed) {
      if (showToast) showToast("Label pertanyaan/isian wajib diisi!", "error");
      return;
    }

    const needsOptions =
      fieldForm.type === "radio" || fieldForm.type === "select";
    const parsedOptions = fieldForm.optionsText
      .split(/\r?\n|,/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (needsOptions && parsedOptions.length === 0) {
      if (showToast) {
        showToast(
          "Isi minimal 1 pilihan opsi (pisahkan dengan enter atau koma).",
          "error",
        );
      }
      return;
    }

    let nextFields = [...config.fields];
    if (editingFieldId) {
      nextFields = nextFields.map((f) =>
        f.id === editingFieldId
          ? {
              ...f,
              label: labelTrimmed,
              type:
                f.systemKey &&
                ["city", "nearest_dealer", "car_select", "consent"].includes(
                  f.type,
                )
                  ? f.type
                  : fieldForm.type,
              placeholder: fieldForm.placeholder.trim(),
              options: parsedOptions,
              required: fieldForm.required,
              enabled: fieldForm.enabled,
            }
          : f,
      );
    } else {
      const slugBase = labelTrimmed
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "");
      const uniqueId = `custom_${slugBase || "field"}_${Date.now().toString(36)}`;
      nextFields.push({
        id: uniqueId,
        name: uniqueId,
        label: labelTrimmed,
        type: fieldForm.type,
        placeholder: fieldForm.placeholder.trim() || labelTrimmed,
        options: parsedOptions,
        required: fieldForm.required,
        enabled: fieldForm.enabled,
        systemKey: null,
      });
    }

    setIsFieldModalOpen(false);
    await persistConfig(
      { ...config, fields: nextFields },
      editingFieldId
        ? `Field "${labelTrimmed}" berhasil diperbarui!`
        : `Field baru "${labelTrimmed}" berhasil ditambahkan ke form brosur!`,
    );
  };

  const handleDeleteField = (field) => {
    if (field.systemKey === "carName") {
      if (showToast) {
        showToast(
          "Field Pilihan Mobil tidak dapat dihapus karena tersinkron dengan Produk Mobil.",
          "error",
        );
      }
      return;
    }

    const commitDelete = async () => {
      const nextFields = config.fields.filter((f) => f.id !== field.id);
      await persistConfig(
        { ...config, fields: nextFields },
        `Field "${field.label}" dihapus dari formulir brosur.`,
      );
    };

    if (requestConfirm) {
      requestConfirm({
        title: "Hapus Field Formulir Brosur?",
        message: `Apakah Anda yakin ingin menghapus field "${field.label}" dari form Download Brosur user?`,
        confirmLabel: "Ya, Hapus Field",
        tone: "danger",
        onConfirm: commitDelete,
      });
      return;
    }
    commitDelete();
  };

  const handleToggleFieldEnabled = async (fieldId) => {
    const target = config.fields.find((f) => f.id === fieldId);
    if (target?.systemKey === "carName") {
      if (showToast) {
        showToast(
          "Pilihan Mobil selalu aktif agar user bisa memilih unit.",
          "error",
        );
      }
      return;
    }
    const nextFields = config.fields.map((f) =>
      f.id === fieldId ? { ...f, enabled: f.enabled === false } : f,
    );
    await persistConfig({ ...config, fields: nextFields });
  };

  const handleMoveField = async (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= config.fields.length) return;
    const nextFields = [...config.fields];
    const [moved] = nextFields.splice(index, 1);
    nextFields.splice(targetIndex, 0, moved);
    await persistConfig({ ...config, fields: nextFields });
  };

  const handleResetDefault = () => {
    const commitReset = async () => {
      await Promise.all(
        cars.map((c) => deleteCustomBrochurePdfBlob(getCarTemplateKey(c))),
      );
      const def = getDefaultBrochureConfig();
      await persistConfig(
        def,
        "Pengaturan formulir & file brosur dikembalikan ke default.",
      );
      setUploadedPdfRecord(null);
      setUploadedPdfPreviewUrl("");
    };
    if (requestConfirm) {
      requestConfirm({
        title: "Reset Pengaturan Brosur?",
        message:
          "Semua field kustom dan PDF brosur yang diupload akan dikembalikan ke pengaturan awal.",
        confirmLabel: "Ya, Reset Default",
        tone: "danger",
        onConfirm: commitReset,
      });
      return;
    }
    commitReset();
  };

  const activeCustomPdfSrc =
    uploadedPdfPreviewUrl || currentCarOverride?.customPdfUrl || "";
  const hasCustomPdf = Boolean(
    uploadedPdfRecord ||
      currentCarOverride?.customPdfUrl ||
      currentCarOverride?.hasIndexedDbPdf,
  );

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-red-600 block">
            Pengelolaan E-Brosur User
          </span>
          <h2 className="text-xl font-bold text-slate-900 mt-0.5">
            Update Brosur (Upload PDF) &amp; Form User
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Pilih mobil dari Produk Mobil lalu langsung upload file PDF brosur
            tanpa perlu mengetik ulang satu per satu.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab("upload-pdf")}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition ${
              subTab === "upload-pdf"
                ? "bg-red-600 text-white shadow-xs"
                : "bg-stone-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <FileUp className="w-3.5 h-3.5" />
            <span>Upload Brosur PDF</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab("form")}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition ${
              subTab === "form"
                ? "bg-red-600 text-white shadow-xs"
                : "bg-stone-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <ListChecks className="w-3.5 h-3.5" />
            <span>Form Isian User</span>
          </button>

          <button
            type="button"
            onClick={handleResetDefault}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-stone-50 text-slate-600 text-xs font-semibold inline-flex items-center gap-1.5 transition"
            title="Kembalikan pengaturan awal"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Info sinkronisasi Produk Mobil */}
      <div className="bg-stone-100/80 border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0">
            <Car className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900">
              Pilihan Mobil Tersinkron Otomatis dengan Produk Mobil ({cars.length}{" "}
              Unit)
            </div>
            <p className="text-[11px] text-slate-600 mt-0.5">
              Setiap unit mobil di Produk Mobil muncul di daftar ini &amp; di
              pilihan Download Brosur user.
            </p>
          </div>
        </div>
      </div>

      {/* ==================== TAB 1: UPLOAD BROSUR PDF SEDERHANA ==================== */}
      {subTab === "upload-pdf" && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Kolom Kiri: Pilih Mobil + Dropzone Upload PDF */}
          <div className="lg:col-span-5 space-y-5">
            {/* Pilih Mobil */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
              <div>
                <h3 className="font-bold text-sm text-slate-900">
                  1. Pilih Unit Mobil
                </h3>
                <p className="text-[11px] text-slate-500">
                  Klik unit mobil yang brosur PDF-nya ingin diperbarui.
                </p>
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {cars.map((car) => {
                  const key = getCarTemplateKey(car);
                  const isActive = key === activeCarKey;
                  const ov = config.carTemplates?.[key];
                  const hasCustom = Boolean(ov?.hasIndexedDbPdf || ov?.customPdfUrl);
                  const hasOfficial = Boolean(getOfficialBrochureAsset(car.name));

                  return (
                    <button
                      key={car.id || car.name}
                      type="button"
                      onClick={() => setSelectedCarKey(key)}
                      className={`w-full p-2.5 rounded-xl border text-left flex items-center gap-3 transition ${
                        isActive
                          ? "bg-red-50/70 border-red-400 shadow-xs"
                          : "bg-stone-50/60 border-slate-200 hover:bg-stone-100"
                      }`}
                    >
                      <img
                        src={car.image}
                        alt={car.name}
                        className="w-12 h-9 rounded-lg object-cover bg-slate-200 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-900 truncate">
                          {car.name}
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-[10px] text-slate-500">
                            {car.category}
                          </span>
                          <span className="text-slate-300">•</span>
                          {hasCustom ? (
                            <span className="text-[10px] font-bold text-indigo-700">
                              PDF Upload Admin
                            </span>
                          ) : hasOfficial ? (
                            <span className="text-[10px] font-semibold text-emerald-700">
                              PDF Resmi Bawaan
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-500">
                              Template Otomatis
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Area Upload PDF */}
            {selectedCar && (
              <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
                <div>
                  <h3 className="font-bold text-sm text-slate-900">
                    2. Upload File PDF Brosur — {selectedCar.name}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Cukup upload file PDF jadi (seperti brosur Wuling resmi).
                    Langsung aktif di halaman Preview &amp; Download User.
                  </p>
                </div>

                {/* Drag & Drop + File Picker */}
                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDropPdf}
                  className={`block p-6 rounded-2xl border-2 border-dashed text-center cursor-pointer transition ${
                    isDragging
                      ? "border-red-500 bg-red-50/70"
                      : "border-slate-300 bg-stone-50/80 hover:border-red-400 hover:bg-red-50/30"
                  }`}
                >
                  <div className="w-11 h-11 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-2.5">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div className="text-xs font-bold text-slate-900">
                    {isSaving
                      ? "Menyimpan PDF..."
                      : "Klik untuk Pilih PDF atau Seret File ke Sini"}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Format .pdf • Maksimal 25 MB
                  </p>
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={handleFileInputChange}
                    className="hidden"
                  />
                </label>

                {/* Status PDF Aktif */}
                {hasCustomPdf && (
                  <div className="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-2.5 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2 min-w-0">
                        <FileText className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <div className="font-bold text-indigo-950 truncate">
                            {uploadedPdfRecord?.fileName ||
                              currentCarOverride?.customPdfName ||
                              "Brosur PDF Aktif"}
                          </div>
                          <div className="text-[11px] text-indigo-700">
                            {uploadedPdfRecord?.size
                              ? `Ukuran: ${formatPdfFileSize(uploadedPdfRecord.size)}`
                              : currentCarOverride?.customPdfSize
                                ? `Ukuran: ${formatPdfFileSize(currentCarOverride.customPdfSize)}`
                                : "Link PDF Eksternal"}
                          </div>
                        </div>
                      </div>

                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold shrink-0">
                        Aktif
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleRemoveCustomPdf}
                      className="w-full py-2 px-3 rounded-xl bg-white hover:bg-red-50 border border-red-200 text-red-600 font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus PDF Upload (Kembali ke Bawaan)</span>
                    </button>
                  </div>
                )}

                {/* Opsi Alternatif URL PDF */}
                <form
                  onSubmit={handleSaveExternalPdfUrl}
                  className="pt-2 border-t border-slate-100 space-y-2"
                >
                  <label className="block text-[11px] font-semibold text-slate-600">
                    Atau gunakan URL file PDF online (opsional):
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      placeholder="https://.../brosur-wuling.pdf"
                      value={externalPdfUrlInput}
                      onChange={(e) => setExternalPdfUrlInput(e.target.value)}
                      className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-red-600"
                    />
                    <button
                      type="submit"
                      disabled={!externalPdfUrlInput.trim() || isSaving}
                      className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-red-600 disabled:opacity-40 text-white text-xs font-semibold transition shrink-0"
                    >
                      Pakai URL
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>

          {/* Kolom Kanan: Preview PDF Aktif */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
              <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 bg-stone-50/70">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-red-600" />
                  <span className="text-xs font-bold text-slate-900">
                    Preview Brosur: {selectedCar?.name || "-"}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {(activeCustomPdfSrc || officialAsset) && (
                    <button
                      type="button"
                      onClick={() => setIsAdminPreviewFullscreen(true)}
                      className="px-3 py-1 rounded-lg bg-slate-900 hover:bg-red-600 text-white text-[11px] font-semibold inline-flex items-center gap-1 transition"
                    >
                      <Maximize2 className="w-3 h-3" />
                      <span>Full Screen</span>
                    </button>
                  )}
                  {activeCustomPdfSrc ? (
                    <a
                      href={activeCustomPdfSrc}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1 rounded-lg bg-white border border-slate-200 hover:bg-stone-100 text-[11px] font-semibold text-slate-700 inline-flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Buka Tab Baru</span>
                    </a>
                  ) : (
                    officialAsset?.officialPdfUrl && (
                      <a
                        href={officialAsset.officialPdfUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1 rounded-lg bg-white border border-slate-200 hover:bg-stone-100 text-[11px] font-semibold text-slate-700 inline-flex items-center gap-1"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Buka Tab Baru</span>
                      </a>
                    )
                  )}

                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>
                      {hasCustomPdf
                        ? "PDF Upload Admin"
                        : officialAsset
                          ? "PDF Resmi Wuling"
                          : "Generate Otomatis"}
                    </span>
                  </span>
                </div>
              </div>

              {activeCustomPdfSrc ? (
                <div className="bg-stone-100">
                  <iframe
                    src={`${activeCustomPdfSrc}#navpanes=0&view=FitH`}
                    title={`Preview PDF ${selectedCar?.name}`}
                    className="w-full h-[640px] border-0"
                  />
                </div>
              ) : officialAsset ? (
                <div className="p-4 space-y-4 bg-stone-100 max-h-[680px] overflow-y-auto">
                  {officialAsset.previewPages.map((imgUrl, idx) => (
                    <div
                      key={imgUrl}
                      className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs"
                    >
                      <div className="px-3 py-1.5 bg-stone-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600 flex justify-between">
                        <span>{officialAsset.label}</span>
                        <span>Halaman {idx + 1}</span>
                      </div>
                      <img
                        src={imgUrl}
                        alt={`${selectedCar?.name} halaman ${idx + 1}`}
                        className="w-full h-auto block"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-10 text-center space-y-3 bg-stone-50/50">
                  <FileText className="w-10 h-10 text-slate-400 mx-auto" />
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-slate-800">
                      Belum Ada File PDF Khusus untuk {selectedCar?.name}
                    </p>
                    <p className="text-xs text-slate-500 max-w-md mx-auto">
                      Saat ini user akan menerima PDF otomatis dari spesifikasi &amp;
                      foto mobil ini. Upload file PDF di sebelah kiri jika ingin
                      menggantinya dengan file brosur PDF langsung.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: KELOLA FORM ISIAN USER ==================== */}
      {subTab === "form" && (
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-bold text-base text-slate-900">
                Daftar Kolom Isian Formulir User
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Tambah, edit, nonaktifkan, ubah urutan, atau hapus field yang wajib
                diisi user sebelum mengunduh E-Brosur.
              </p>
            </div>

            <button
              type="button"
              onClick={openAddFieldModal}
              className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition shadow-xs shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Field Form</span>
            </button>
          </div>

          <div className="space-y-3">
            {config.fields.map((field, index) => {
              const isCarSelect = field.systemKey === "carName";
              const isEnabled = field.enabled !== false;
              const typeLabel =
                field.type === "city"
                  ? "Dropdown Kota (Otomatis)"
                  : field.type === "nearest_dealer"
                    ? "Dealer Terdekat (Otomatis)"
                    : field.type === "car_select"
                      ? "Dropdown Mobil (Sync Produk Mobil)"
                      : field.type === "consent"
                        ? "Persetujuan Pemasaran"
                        : FIELD_TYPE_OPTIONS.find((t) => t.value === field.type)
                            ?.label || field.type;

              return (
                <div
                  key={field.id}
                  className={`p-4 rounded-xl border flex flex-col lg:flex-row lg:items-center justify-between gap-3 transition ${
                    isEnabled
                      ? "bg-stone-50/70 border-slate-200"
                      : "bg-slate-100/70 border-slate-200 opacity-70"
                  }`}
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-slate-400">
                        #{index + 1}
                      </span>
                      <span className="text-sm font-bold text-slate-900">
                        {field.label}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-semibold text-slate-600">
                        {typeLabel}
                      </span>
                      {field.required ? (
                        <span className="px-2 py-0.5 rounded-md bg-red-50 text-red-700 text-[10px] font-bold">
                          Wajib Diisi
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md bg-slate-200/70 text-slate-600 text-[10px] font-semibold">
                          Opsional
                        </span>
                      )}
                      {isCarSelect && (
                        <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10px] font-bold inline-flex items-center gap-1">
                          <Lock className="w-3 h-3" />
                          Sync Produk Mobil
                        </span>
                      )}
                    </div>

                    {field.placeholder && (
                      <p className="text-xs text-slate-500 truncate">
                        Placeholder / Teks: {field.placeholder}
                      </p>
                    )}

                    {Array.isArray(field.options) && field.options.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {field.options.map((opt) => (
                          <span
                            key={opt}
                            className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px] text-slate-600"
                          >
                            {opt}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => handleMoveField(index, -1)}
                      className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-stone-100 text-slate-600 disabled:opacity-40"
                      title="Naikkan urutan"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={index === config.fields.length - 1}
                      onClick={() => handleMoveField(index, 1)}
                      className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-stone-100 text-slate-600 disabled:opacity-40"
                      title="Turunkan urutan"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>

                    {!isCarSelect && (
                      <button
                        type="button"
                        onClick={() => handleToggleFieldEnabled(field.id)}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition ${
                          isEnabled
                            ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                            : "bg-white border-slate-200 text-slate-500"
                        }`}
                      >
                        {isEnabled ? "Tampil" : "Disembunyikan"}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => openEditFieldModal(field)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-stone-100 text-slate-700 text-xs font-semibold inline-flex items-center gap-1 transition"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    {!isCarSelect && (
                      <button
                        type="button"
                        onClick={() => handleDeleteField(field)}
                        className="p-2 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 transition"
                        title="Hapus Field"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Modal Tambah / Edit Field Form */}
      {isFieldModalOpen && (
        <ModalPortal
          zClass="z-[70]"
          onClose={() => setIsFieldModalOpen(false)}
        >
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden animate-modal">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h4 className="font-bold text-sm text-slate-900">
                  {editingFieldId
                    ? "Edit Kolom Isian Formulir"
                    : "Tambah Kolom Isian Baru"}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Perubahan langsung diterapkan ke formulir Download Brosur user.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsFieldModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleSaveFieldModal}
              className="p-6 space-y-4 text-xs"
            >
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Label / Pertanyaan <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Warna Pilihan / Nomor WhatsApp"
                  value={fieldForm.label}
                  onChange={(e) =>
                    setFieldForm({ ...fieldForm, label: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                />
              </div>

              {!fieldForm.systemKey && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Tipe Input
                  </label>
                  <select
                    value={fieldForm.type}
                    onChange={(e) =>
                      setFieldForm({ ...fieldForm, type: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-semibold"
                  >
                    {FIELD_TYPE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Placeholder / Teks Bantuan
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Masukkan warna unit yang diminati"
                  value={fieldForm.placeholder}
                  onChange={(e) =>
                    setFieldForm({ ...fieldForm, placeholder: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                />
              </div>

              {(fieldForm.type === "radio" || fieldForm.type === "select") && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Daftar Pilihan Opsi (1 baris per opsi atau pisahkan koma)
                  </label>
                  <textarea
                    rows={3}
                    placeholder={"Pristine White\nAvocado Green\nGalaxy Blue"}
                    value={fieldForm.optionsText}
                    onChange={(e) =>
                      setFieldForm({
                        ...fieldForm,
                        optionsText: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>
              )}

              <div className="flex flex-wrap items-center gap-5 pt-1">
                <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={fieldForm.required}
                    onChange={(e) =>
                      setFieldForm({ ...fieldForm, required: e.target.checked })
                    }
                    className="w-4 h-4 accent-red-600"
                  />
                  <span>Wajib Diisi User</span>
                </label>

                {fieldForm.systemKey !== "carName" && (
                  <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={fieldForm.enabled}
                      onChange={(e) =>
                        setFieldForm({
                          ...fieldForm,
                          enabled: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-red-600"
                    />
                    <span>Tampilkan di Form</span>
                  </label>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsFieldModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-stone-50 text-slate-700 font-semibold transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold transition"
                >
                  {editingFieldId ? "Simpan Perubahan" : "Tambah Field"}
                </button>
              </div>
            </form>
          </div>
        </ModalPortal>
      )}
      {/* Modal Fullscreen Preview PDF Admin */}
      {isAdminPreviewFullscreen && (activeCustomPdfSrc || officialAsset) && (
        <ModalPortal
          fullScreen
          zClass="z-[95]"
          backdropClass="bg-slate-950"
          onClose={() => setIsAdminPreviewFullscreen(false)}
        >
          <div className="w-full h-full flex flex-col bg-slate-950 text-white">
            <div className="px-4 sm:px-6 py-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <FileText className="w-4 h-4 text-red-500 shrink-0" />
                <span className="text-xs sm:text-sm font-bold truncate">
                  Preview Full Screen: {selectedCar?.name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsAdminPreviewFullscreen(false)}
                className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-red-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"
              >
                <X className="w-4 h-4" />
                <span>Tutup</span>
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto">
              {activeCustomPdfSrc ? (
                <iframe
                  src={`${activeCustomPdfSrc}#navpanes=0&view=FitH`}
                  title={`Fullscreen PDF ${selectedCar?.name}`}
                  className="w-full h-full border-0"
                />
              ) : (
                <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-5">
                  {officialAsset.previewPages.map((imgUrl, idx) => (
                    <img
                      key={imgUrl}
                      src={imgUrl}
                      alt={`${selectedCar?.name} halaman ${idx + 1}`}
                      className="w-full h-auto rounded-xl shadow-lg block"
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </ModalPortal>
      )}
    </div>
  );
}
