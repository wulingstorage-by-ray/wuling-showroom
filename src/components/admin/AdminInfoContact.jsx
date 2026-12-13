import React, { useState } from "react";
import {
  Plus,
  Edit3,
  Trash2,
  Phone,
  Clock,
  ImagePlus,
  Save,
  X,
  UserCircle2,
  MessageCircle,
} from "lucide-react";
import ModalPortal from "../ModalPortal";
import { formatWaNumber } from "../../lib/contactsData";

function resizeContactPhotoToDataUrl(file, maxWidth = 480, quality = 0.82) {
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
      img.onerror = () => reject(new Error("File gambar tidak valid."));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.readAsDataURL(file);
  });
}

const EMPTY_FORM = {
  name: "",
  role: "",
  phone_display: "",
  hours: "Senin - Sabtu • 08:30 - 17:00 WIB",
  photo_url: "",
  note: "",
  default_message: "",
};

export default function AdminInfoContact({
  contacts = [],
  onAddContact,
  onUpdateContact,
  onDeleteContact,
  requestConfirm,
  showToast,
}) {
  const [newForm, setNewForm] = useState(EMPTY_FORM);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState(null);
  const [photoError, setPhotoError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handlePickPhoto = async (e, mode) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setPhotoError("Pilih file gambar (JPG, PNG, WebP).");
      return;
    }
    setPhotoError("");
    try {
      const dataUrl = await resizeContactPhotoToDataUrl(file);
      if (mode === "new") {
        setNewForm((prev) => ({ ...prev, photo_url: dataUrl }));
      } else {
        setEditingContact((prev) =>
          prev ? { ...prev, photo_url: dataUrl } : prev,
        );
      }
    } catch (err) {
      setPhotoError(err.message || "Gagal memproses foto CS.");
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!newForm.name.trim() || !newForm.phone_display.trim()) {
      if (showToast) {
        showToast("Nama CS dan nomor kontak wajib diisi!", "error");
      }
      return;
    }

    const payload = {
      ...newForm,
      name: newForm.name.trim(),
      role: newForm.role.trim() || "Customer Service Showroom",
      phone_display: newForm.phone_display.trim(),
      wa_number: formatWaNumber(newForm.phone_display),
      hours: newForm.hours.trim() || "Senin - Sabtu • 08:30 - 17:00 WIB",
      note: newForm.note.trim(),
      default_message:
        newForm.default_message.trim() ||
        `Halo ${newForm.name.trim()}, saya ingin konsultasi layanan Wuling Showroom.`,
    };

    const commitAdd = async () => {
      setIsSubmitting(true);
      const ok = await onAddContact(payload);
      setIsSubmitting(false);
      if (ok) {
        setNewForm(EMPTY_FORM);
        setPhotoError("");
        setIsAddModalOpen(false);
      }
    };

    if (requestConfirm) {
      requestConfirm({
        title: "Tambah Contact Person CS?",
        message: `Apakah Anda yakin ingin menambahkan "${payload.name}" (${payload.phone_display}) ke daftar Info Contact?`,
        confirmLabel: "Ya, Tambah Contact",
        tone: "primary",
        onConfirm: commitAdd,
      });
      return;
    }

    await commitAdd();
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editingContact) return;
    if (!editingContact.name.trim() || !editingContact.phone_display.trim()) {
      if (showToast) {
        showToast("Nama CS dan nomor kontak wajib diisi!", "error");
      }
      return;
    }

    const payload = {
      ...editingContact,
      name: editingContact.name.trim(),
      role: editingContact.role.trim() || "Customer Service Showroom",
      phone_display: editingContact.phone_display.trim(),
      wa_number: formatWaNumber(editingContact.phone_display),
      hours:
        editingContact.hours.trim() || "Senin - Sabtu • 08:30 - 17:00 WIB",
      note: editingContact.note.trim(),
      default_message:
        editingContact.default_message.trim() ||
        `Halo ${editingContact.name.trim()}, saya ingin konsultasi layanan Wuling Showroom.`,
    };

    const commitUpdate = async () => {
      setIsSubmitting(true);
      const ok = await onUpdateContact(payload);
      setIsSubmitting(false);
      if (ok) {
        setEditingContact(null);
        setPhotoError("");
      }
    };

    if (requestConfirm) {
      requestConfirm({
        title: "Simpan Perubahan Contact?",
        message: `Apakah Anda yakin ingin memperbarui data contact "${payload.name}"?`,
        confirmLabel: "Ya, Simpan Perubahan",
        tone: "primary",
        onConfirm: commitUpdate,
      });
      return;
    }

    await commitUpdate();
  };

  const confirmDelete = (contact) => {
    if (requestConfirm) {
      requestConfirm({
        title: "Hapus Contact Person?",
        message: `Apakah Anda yakin ingin menghapus "${contact.name}" dari daftar Info Contact? Kontak ini juga akan hilang dari halaman user.`,
        confirmLabel: "Ya, Hapus Contact",
        tone: "danger",
        onConfirm: () => onDeleteContact(contact.id),
      });
      return;
    }
    onDeleteContact(contact.id);
  };

  return (
    <>
      {/* Toolbar Atas: Daftar Contact Person + 1 Tombol Tambah CS */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-base text-slate-900">
            Daftar Info Contact Showroom
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Kelola daftar Customer Service &amp; PIC WhatsApp yang tampil di
            halaman user (<strong>{contacts.length}</strong> contact terdaftar).
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setPhotoError("");
            setIsAddModalOpen(true);
          }}
          className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition shadow-xs shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Contact Person</span>
        </button>
      </div>

      {/* Daftar Contact Person */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-4">
        {contacts.length === 0 ? (
          <div className="p-8 rounded-xl bg-stone-50 border border-dashed border-slate-200 text-center text-xs text-slate-500">
            Belum ada contact person. Klik tombol &ldquo;+ Tambah Contact
            Person&rdquo; di atas.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {contacts.map((c) => (
              <div
                key={c.id}
                className="p-4 sm:p-5 rounded-2xl bg-stone-50 border border-slate-200 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  {c.photo_url ? (
                    <img
                      src={c.photo_url}
                      alt={c.name}
                      className="w-16 h-16 rounded-2xl object-cover border border-slate-200 bg-white shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-red-50 border border-red-100 text-red-600 flex items-center justify-center shrink-0">
                      <UserCircle2 className="w-8 h-8" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1 space-y-1">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-red-600 block leading-snug">
                      {c.role}
                    </span>
                    <h4 className="font-bold text-sm text-slate-900 truncate">
                      {c.name}
                    </h4>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-white border border-slate-200 font-mono text-xs font-semibold text-slate-700">
                      <Phone className="w-3 h-3 text-emerald-600" />
                      <span>{c.phone_display}</span>
                    </div>
                  </div>
                </div>

                {c.note && (
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {c.note}
                  </p>
                )}

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-200/80">
                  <span className="text-[11px] text-slate-400 flex items-center gap-1 min-w-0 truncate">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{c.hours}</span>
                  </span>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setPhotoError("");
                        setEditingContact({ ...c });
                      }}
                      className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold inline-flex items-center gap-1 transition"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-red-600" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => confirmDelete(c)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200 text-slate-600 text-xs font-semibold inline-flex items-center gap-1 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Edit Contact Person */}
      {editingContact && (
        <ModalPortal onClose={() => setEditingContact(null)}>
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-xl animate-modal">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white z-10">
              <div>
                <span className="text-[11px] font-bold text-red-600 uppercase">
                  Edit Info Contact
                </span>
                <h4 className="font-bold text-base text-slate-900">
                  {editingContact.name}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setEditingContact(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-6 space-y-4 text-xs">
              <div className="flex items-center gap-4 p-3 rounded-xl bg-stone-50 border border-slate-200">
                {editingContact.photo_url ? (
                  <img
                    src={editingContact.photo_url}
                    alt={editingContact.name}
                    className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                    <UserCircle2 className="w-8 h-8" />
                  </div>
                )}
                <div className="flex-1 space-y-2">
                  <label className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 font-semibold inline-flex items-center gap-1.5 cursor-pointer transition">
                    <ImagePlus className="w-3.5 h-3.5 text-red-600" />
                    <span>Ganti Foto CS</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handlePickPhoto(e, "edit")}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    placeholder="Atau tempel URL foto..."
                    value={editingContact.photo_url || ""}
                    onChange={(e) =>
                      setEditingContact({
                        ...editingContact,
                        photo_url: e.target.value,
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Nama CS
                  </label>
                  <input
                    type="text"
                    required
                    value={editingContact.name}
                    onChange={(e) =>
                      setEditingContact({
                        ...editingContact,
                        name: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Nomor HP / WhatsApp
                  </label>
                  <input
                    type="text"
                    required
                    value={editingContact.phone_display}
                    onChange={(e) =>
                      setEditingContact({
                        ...editingContact,
                        phone_display: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Jabatan / Role
                </label>
                <input
                  type="text"
                  value={editingContact.role}
                  onChange={(e) =>
                    setEditingContact({
                      ...editingContact,
                      role: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Jam Layanan
                </label>
                <input
                  type="text"
                  value={editingContact.hours}
                  onChange={(e) =>
                    setEditingContact({
                      ...editingContact,
                      hours: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Catatan Layanan
                </label>
                <textarea
                  rows={2}
                  value={editingContact.note}
                  onChange={(e) =>
                    setEditingContact({
                      ...editingContact,
                      note: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1 flex items-center gap-1">
                  <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Pesan Default WhatsApp</span>
                </label>
                <textarea
                  rows={2}
                  value={editingContact.default_message}
                  onChange={(e) =>
                    setEditingContact({
                      ...editingContact,
                      default_message: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingContact(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-stone-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-semibold inline-flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? "Menyimpan..." : "Simpan Perubahan"}</span>
                </button>
              </div>
            </form>
          </div>
        </ModalPortal>
      )}

      {/* Modal Tambah Contact Person (CS) */}
      {isAddModalOpen && (
        <ModalPortal
          zClass="z-[70]"
          onClose={() => {
            setIsAddModalOpen(false);
            setPhotoError("");
          }}
        >
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-2xl animate-modal">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
              <div>
                <h4 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                  <Plus className="w-4 h-4 text-red-600" />
                  <span>Tambah Contact Person (CS)</span>
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tambahkan Customer Service &amp; PIC WhatsApp ke halaman user.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsAddModalOpen(false);
                  setPhotoError("");
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleCreateSubmit}
              className="p-6 space-y-4 text-xs"
            >
              <div className="grid sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Nama CS <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Mis. Andi Pratama"
                    value={newForm.name}
                    onChange={(e) =>
                      setNewForm({ ...newForm, name: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Jabatan / Role
                  </label>
                  <input
                    type="text"
                    placeholder="Mis. Sales Executive"
                    value={newForm.role}
                    onChange={(e) =>
                      setNewForm({ ...newForm, role: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Nomor WhatsApp <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Mis. 0812-8800-1122"
                    value={newForm.phone_display}
                    onChange={(e) =>
                      setNewForm({
                        ...newForm,
                        phone_display: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Jam Layanan
                  </label>
                  <input
                    type="text"
                    placeholder="Mis. Senin - Sabtu • 08:30 - 17:00"
                    value={newForm.hours}
                    onChange={(e) =>
                      setNewForm({ ...newForm, hours: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block font-semibold text-slate-700">
                  Foto CS
                </label>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    placeholder="URL Foto CS (https://...) atau upload foto"
                    value={newForm.photo_url}
                    onChange={(e) =>
                      setNewForm({ ...newForm, photo_url: e.target.value })
                    }
                    className="flex-1 min-w-[180px] px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                  <label className="px-3.5 py-2.5 rounded-xl bg-stone-100 hover:bg-slate-200 border border-slate-300 text-slate-700 font-semibold inline-flex items-center gap-1.5 cursor-pointer transition shrink-0">
                    <ImagePlus className="w-3.5 h-3.5 text-red-600" />
                    <span>Pilih Foto CS</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handlePickPhoto(e, "new")}
                      className="hidden"
                    />
                  </label>
                </div>
                {photoError && (
                  <p className="text-[11px] text-red-600 font-semibold">
                    {photoError}
                  </p>
                )}
                {newForm.photo_url && (
                  <div className="flex items-center gap-3 p-2 rounded-xl bg-stone-50 border border-slate-200">
                    <img
                      src={newForm.photo_url}
                      alt="Preview foto CS"
                      className="w-10 h-10 rounded-xl object-cover bg-slate-200 shrink-0"
                    />
                    <span className="text-[11px] text-slate-500 truncate flex-1">
                      {newForm.photo_url.startsWith("data:image/")
                        ? "Foto CS lokal siap disimpan"
                        : newForm.photo_url}
                    </span>
                    <button
                      type="button"
                      onClick={() => setNewForm({ ...newForm, photo_url: "" })}
                      className="text-[11px] font-semibold text-red-600 hover:underline shrink-0"
                    >
                      Hapus
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Catatan Layanan
                </label>
                <input
                  type="text"
                  placeholder="Mis. Konsultasi unit EV & kredit"
                  value={newForm.note}
                  onChange={(e) =>
                    setNewForm({ ...newForm, note: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Pesan Default WhatsApp (Opsional)
                </label>
                <input
                  type="text"
                  placeholder="Otomatis terisi jika dikosongkan"
                  value={newForm.default_message}
                  onChange={(e) =>
                    setNewForm({
                      ...newForm,
                      default_message: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddModalOpen(false);
                    setPhotoError("");
                  }}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-stone-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-semibold inline-flex items-center gap-1.5 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? "Menyimpan..." : "Simpan Contact"}</span>
                </button>
              </div>
            </form>
          </div>
        </ModalPortal>
      )}
    </>
  );
}
