import React, { useState } from "react";
import { Plus, Trash2, Eye, Edit3, Save, X, ImagePlus } from "lucide-react";
import { formatRupiah } from "../../lib/supabaseClient";
import ModalPortal from "../ModalPortal";

function resizeImageFileToDataUrl(file, maxWidth = 960, quality = 0.82) {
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

export default function AdminStokMobil({
  cars,
  carCategories,
  newCarForm,
  setNewCarForm,
  handleAddCar,
  handleDeleteCar,
  onUpdateCarStock,
  onUpdateCar,
  requestConfirm,
}) {
  const [carCategoryFilter, setCarCategoryFilter] = useState("Semua");
  const [selectedCarModal, setSelectedCarModal] = useState(null);
  const [isEditingCar, setIsEditingCar] = useState(false);
  const [editCarForm, setEditCarForm] = useState(null);
  const [imageUploadError, setImageUploadError] = useState("");

  const handlePickCarImage = async (e, targetMode) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setImageUploadError("Pilih file gambar (JPG, PNG, WebP).");
      return;
    }
    setImageUploadError("");
    try {
      const dataUrl = await resizeImageFileToDataUrl(file);
      if (targetMode === "new") {
        setNewCarForm((prev) => ({ ...prev, image: dataUrl }));
      } else {
        setEditCarForm((prev) => (prev ? { ...prev, image: dataUrl } : prev));
      }
    } catch (err) {
      setImageUploadError(err.message || "Gagal memproses gambar.");
    }
  };

  const openCarDetail = (car) => {
    setSelectedCarModal(car);
    setEditCarForm({ ...car });
    setIsEditingCar(false);
  };

  const handleSaveEditedCar = async (e) => {
    e.preventDefault();
    if (!editCarForm) return;

    const commitSave = async () => {
      const success = await onUpdateCar(editCarForm);
      if (success) {
        setSelectedCarModal({
          ...editCarForm,
          price: Number(editCarForm.price),
          stock: Number(editCarForm.stock),
        });
        setIsEditingCar(false);
      }
    };

    if (requestConfirm) {
      requestConfirm({
        title: "Simpan Perubahan Unit Mobil?",
        message: `Apakah Anda yakin ingin menyimpan pembaruan data unit "${editCarForm.name}" (Stok: ${editCarForm.stock} unit)?`,
        confirmLabel: "Ya, Simpan Perubahan",
        tone: "primary",
        onConfirm: commitSave,
      });
      return;
    }

    await commitSave();
  };

  return (
    <>
      {/* Form Tambah Unit Mobil */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
          <Plus className="w-4 h-4 text-red-600" />
          <span>Tambah Unit Mobil Baru</span>
        </h3>

        <form
          onSubmit={handleAddCar}
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5"
        >
          <input
            type="text"
            required
            placeholder="Nama Model (mis. Wuling Cloud EV)"
            value={newCarForm.name}
            onChange={(e) =>
              setNewCarForm({ ...newCarForm, name: e.target.value })
            }
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
          />
          <select
            value={newCarForm.category}
            onChange={(e) =>
              setNewCarForm({ ...newCarForm, category: e.target.value })
            }
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
          >
            <option value="Electric Vehicle">Electric Vehicle</option>
            <option value="SUV">SUV</option>
            <option value="MPV">MPV</option>
          </select>
          <input
            type="number"
            required
            placeholder="Harga OTR (angka saja)"
            value={newCarForm.price}
            onChange={(e) =>
              setNewCarForm({ ...newCarForm, price: e.target.value })
            }
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
          />
          <input
            type="text"
            placeholder="Jarak / Mesin (mis. 460 km EV)"
            value={newCarForm.range_or_engine}
            onChange={(e) =>
              setNewCarForm({
                ...newCarForm,
                range_or_engine: e.target.value,
              })
            }
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
          />
          <input
            type="text"
            placeholder="Transmisi (mis. Automatic EV)"
            value={newCarForm.transmission}
            onChange={(e) =>
              setNewCarForm({ ...newCarForm, transmission: e.target.value })
            }
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
          />
          <input
            type="text"
            placeholder="Kapasitas (mis. 5 Penumpang)"
            value={newCarForm.seats}
            onChange={(e) =>
              setNewCarForm({ ...newCarForm, seats: e.target.value })
            }
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
          />
          <input
            type="number"
            min="0"
            placeholder="Stok Awal"
            value={newCarForm.stock}
            onChange={(e) =>
              setNewCarForm({ ...newCarForm, stock: e.target.value })
            }
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
          />
          <input
            type="text"
            placeholder="Badge (mis. Unit Baru)"
            value={newCarForm.badge}
            onChange={(e) =>
              setNewCarForm({ ...newCarForm, badge: e.target.value })
            }
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
          />
          <div className="sm:col-span-2 space-y-2">
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                placeholder="URL Foto Mobil (https://...) atau pilih gambar"
                value={newCarForm.image}
                onChange={(e) =>
                  setNewCarForm({ ...newCarForm, image: e.target.value })
                }
                className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
              />
              <label className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-slate-200 border border-slate-300 text-slate-700 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer transition shrink-0">
                <ImagePlus className="w-3.5 h-3.5 text-red-600" />
                <span>Pilih Image</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handlePickCarImage(e, "new")}
                  className="hidden"
                />
              </label>
            </div>
            {imageUploadError && (
              <p className="text-[11px] text-red-600 font-semibold">
                {imageUploadError}
              </p>
            )}
            {newCarForm.image && (
              <div className="flex items-center gap-3 p-2 rounded-xl bg-stone-50 border border-slate-200">
                <img
                  src={newCarForm.image}
                  alt="Preview mobil baru"
                  className="w-16 h-10 rounded-lg object-cover bg-slate-200 shrink-0"
                />
                <span className="text-[11px] text-slate-500 truncate flex-1">
                  {newCarForm.image.startsWith("data:image/")
                    ? "Gambar lokal siap disimpan"
                    : newCarForm.image}
                </span>
              <button
                type="button"
                onClick={() => setNewCarForm({ ...newCarForm, image: "" })}
                className="text-[11px] font-semibold text-red-600 hover:underline shrink-0"
              >
                Hapus
              </button>
              </div>
            )}
          </div>
          <input
            type="text"
            placeholder="Deskripsi singkat kendaraan..."
            value={newCarForm.description}
            onChange={(e) =>
              setNewCarForm({ ...newCarForm, description: e.target.value })
            }
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
          />
          <button
            type="submit"
            className="py-2 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs transition"
          >
            Simpan Mobil
          </button>
        </form>
      </div>

      {/* Filter Jenis Mobil */}
      <div className="flex flex-wrap items-center gap-2">
        {["Semua", ...carCategories].map((cat) => (
          <button
            key={cat}
            onClick={() => setCarCategoryFilter(cat)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
              carCategoryFilter === cat
                ? "bg-red-600 text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Daftar Mobil Dikelompokkan per Jenis */}
      <div className="space-y-6">
        {(carCategoryFilter === "Semua"
          ? carCategories
          : [carCategoryFilter]
        ).map((category) => {
          const categoryCars = cars.filter((c) => c.category === category);
          const categoryStock = categoryCars.reduce(
            (s, c) => s + Number(c.stock || 0),
            0,
          );

          return (
            <div
              key={category}
              className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-bold text-base text-slate-900">
                    Jenis: {category}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {categoryCars.length} model kendaraan terdaftar
                  </p>
                </div>
                <span className="px-3 py-1 rounded-lg bg-red-50 text-red-700 text-xs font-bold">
                  Total: {categoryStock} Unit
                </span>
              </div>

              {categoryCars.length === 0 ? (
                <p className="text-xs text-slate-400 py-2">
                  Belum ada unit mobil pada jenis ini.
                </p>
              ) : (
                <>
                  {/* Tampilan Kartu Mobile (< md) agar nama & spesifikasi tidak bertabrakan */}
                  <div className="md:hidden space-y-3">
                    {categoryCars.map((car) => (
                      <div
                        key={car.id}
                        className="p-4 rounded-xl bg-stone-50 border border-slate-200 space-y-3"
                      >
                        <div className="flex items-start gap-3">
                          <img
                            src={car.image}
                            alt={car.name}
                            className="w-20 h-14 rounded-lg object-cover bg-stone-200 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <span className="font-bold text-sm text-slate-900 block leading-snug">
                              {car.name}
                            </span>
                            {car.badge && (
                              <span className="inline-block mt-0.5 text-[11px] font-medium text-slate-500">
                                {car.badge}
                              </span>
                            )}
                            <p className="text-[11px] text-slate-600 mt-1">
                              {car.range_or_engine} • {car.seats}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70">
                          <div>
                            <span className="text-[10px] text-slate-400 block">
                              Harga OTR
                            </span>
                            <span className="text-xs font-bold text-red-600">
                              {formatRupiah(car.price)}
                            </span>
                          </div>

                          <div className="inline-flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-2 py-1">
                            <button
                              type="button"
                              onClick={() => onUpdateCarStock(car.id, -1)}
                              className="w-6 h-6 rounded bg-stone-50 border border-slate-200 hover:bg-slate-100 font-bold text-slate-700"
                            >
                              -
                            </button>
                            <span className="text-xs font-bold text-slate-900 min-w-[48px] text-center">
                              {car.stock} Unit
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateCarStock(car.id, 1)}
                              className="w-6 h-6 rounded bg-stone-50 border border-slate-200 hover:bg-slate-100 font-bold text-slate-700"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openCarDetail(car)}
                            className="flex-1 py-2 px-3 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition"
                          >
                            <Eye className="w-3.5 h-3.5 text-red-600" />
                            <span>Detail & Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCar(car.id)}
                            className="py-2 px-3 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-red-50 hover:text-red-600 hover:border-red-200 text-xs font-semibold inline-flex items-center justify-center gap-1 transition"
                            title="Hapus Mobil"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Tampilan Tabel Desktop (>= md) */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full min-w-[700px] text-left text-xs">
                      <thead className="bg-stone-50 text-slate-500 border-b border-slate-200">
                        <tr>
                          <th className="p-3">Model Mobil</th>
                          <th className="p-3">Spesifikasi</th>
                          <th className="p-3">Harga OTR</th>
                          <th className="p-3">Atur Stok</th>
                          <th className="p-3 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {categoryCars.map((car) => (
                          <tr key={car.id}>
                            <td className="p-3">
                              <div className="flex items-center gap-3 min-w-[190px]">
                                <img
                                  src={car.image}
                                  alt={car.name}
                                  className="w-12 h-8 rounded-md object-cover bg-stone-100 shrink-0"
                                />
                                <div className="min-w-0">
                                  <span className="font-semibold text-slate-900 block">
                                    {car.name}
                                  </span>
                                  <span className="text-[11px] text-slate-400">
                                    {car.badge}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="p-3 text-slate-600">
                              {car.range_or_engine} • {car.seats}
                            </td>
                            <td className="p-3 font-semibold text-red-600 whitespace-nowrap">
                              {formatRupiah(car.price)}
                            </td>
                            <td className="p-3">
                              <div className="inline-flex items-center gap-2 bg-stone-50 border border-slate-200 rounded-lg px-2 py-1">
                                <button
                                  onClick={() => onUpdateCarStock(car.id, -1)}
                                  className="w-5 h-5 rounded bg-white border border-slate-200 hover:bg-slate-100 font-bold text-slate-700"
                                >
                                  -
                                </button>
                                <span className="font-bold text-slate-900 min-w-[40px] text-center">
                                  {car.stock} Unit
                                </span>
                                <button
                                  onClick={() => onUpdateCarStock(car.id, 1)}
                                  className="w-5 h-5 rounded bg-white border border-slate-200 hover:bg-slate-100 font-bold text-slate-700"
                                >
                                  +
                                </button>
                              </div>
                            </td>
                            <td className="p-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  onClick={() => openCarDetail(car)}
                                  className="px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-slate-200 text-slate-700 font-semibold inline-flex items-center gap-1 transition"
                                  title="Lihat Detail & Edit Mobil"
                                >
                                  <Eye className="w-3.5 h-3.5 text-red-600" />
                                  <span>Detail</span>
                                </button>
                                <button
                                  onClick={() => handleDeleteCar(car.id)}
                                  className="p-1.5 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 transition"
                                  title="Hapus Mobil"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* MODAL DETAIL & EDIT STOK MOBIL */}
      {selectedCarModal && (
        <ModalPortal onClose={() => setSelectedCarModal(null)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-xl animate-modal">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white z-10">
              <div>
                <span className="text-[11px] font-bold text-red-600 uppercase">
                  {isEditingCar ? "Mode Edit Unit Mobil" : "Detail Unit Mobil"}
                </span>
                <h4 className="font-bold text-base text-slate-900">
                  {selectedCarModal.name}
                </h4>
              </div>
              <div className="flex items-center gap-2">
                {!isEditingCar && (
                  <button
                    onClick={() => setIsEditingCar(true)}
                    className="px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold flex items-center gap-1.5 transition"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Mobil</span>
                  </button>
                )}
                <button
                  onClick={() => setSelectedCarModal(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6">
              {!isEditingCar ? (
                <div className="space-y-5">
                  <div className="relative aspect-[16/9] rounded-xl overflow-hidden bg-stone-100 border border-slate-200">
                    <img
                      src={selectedCarModal.image}
                      alt={selectedCarModal.name}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-lg bg-white/95 text-slate-900 text-xs font-bold">
                      {selectedCarModal.badge}
                    </span>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-stone-50 border border-slate-100">
                      <span className="text-slate-400 block text-[11px]">
                        Jenis / Kategori
                      </span>
                      <span className="font-bold text-slate-900">
                        {selectedCarModal.category}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-stone-50 border border-slate-100">
                      <span className="text-slate-400 block text-[11px]">
                        Harga OTR
                      </span>
                      <span className="font-bold text-red-600 text-sm">
                        {formatRupiah(selectedCarModal.price)}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-stone-50 border border-slate-100">
                      <span className="text-slate-400 block text-[11px]">
                        Performa / Mesin / Jarak
                      </span>
                      <span className="font-bold text-slate-900">
                        {selectedCarModal.range_or_engine || "-"}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-stone-50 border border-slate-100">
                      <span className="text-slate-400 block text-[11px]">
                        Transmisi & Kapasitas
                      </span>
                      <span className="font-bold text-slate-900">
                        {selectedCarModal.transmission || "-"} •{" "}
                        {selectedCarModal.seats || "-"}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-stone-50 border border-slate-100">
                      <span className="text-slate-400 block text-[11px]">
                        Stok Tersedia
                      </span>
                      <span className="font-bold text-emerald-700">
                        {selectedCarModal.stock} Unit
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-stone-50 border border-slate-100">
                      <span className="text-slate-400 block text-[11px]">
                        Label Badge
                      </span>
                      <span className="font-bold text-slate-900">
                        {selectedCarModal.badge || "-"}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-stone-50 border border-slate-100 text-xs space-y-1">
                    <span className="text-slate-400 block text-[11px]">
                      Deskripsi Kendaraan
                    </span>
                    <p className="text-slate-700 leading-relaxed">
                      {selectedCarModal.description || "Tidak ada deskripsi."}
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSaveEditedCar} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-3.5 text-xs">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Nama Model Mobil
                      </label>
                      <input
                        type="text"
                        required
                        value={editCarForm.name}
                        onChange={(e) =>
                          setEditCarForm({
                            ...editCarForm,
                            name: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Jenis / Kategori
                      </label>
                      <select
                        value={editCarForm.category}
                        onChange={(e) =>
                          setEditCarForm({
                            ...editCarForm,
                            category: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white"
                      >
                        <option value="Electric Vehicle">
                          Electric Vehicle
                        </option>
                        <option value="SUV">SUV</option>
                        <option value="MPV">MPV</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Harga OTR (Rp)
                      </label>
                      <input
                        type="number"
                        required
                        value={editCarForm.price}
                        onChange={(e) =>
                          setEditCarForm({
                            ...editCarForm,
                            price: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Stok Unit
                      </label>
                      <input
                        type="number"
                        min="0"
                        required
                        value={editCarForm.stock}
                        onChange={(e) =>
                          setEditCarForm({
                            ...editCarForm,
                            stock: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Jarak Tempuh / Mesin
                      </label>
                      <input
                        type="text"
                        value={editCarForm.range_or_engine || ""}
                        onChange={(e) =>
                          setEditCarForm({
                            ...editCarForm,
                            range_or_engine: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Transmisi
                      </label>
                      <input
                        type="text"
                        value={editCarForm.transmission || ""}
                        onChange={(e) =>
                          setEditCarForm({
                            ...editCarForm,
                            transmission: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Kapasitas Penumpang
                      </label>
                      <input
                        type="text"
                        value={editCarForm.seats || ""}
                        onChange={(e) =>
                          setEditCarForm({
                            ...editCarForm,
                            seats: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Badge / Label
                      </label>
                      <input
                        type="text"
                        value={editCarForm.badge || ""}
                        onChange={(e) =>
                          setEditCarForm({
                            ...editCarForm,
                            badge: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                      />
                    </div>
                    <div className="sm:col-span-2 space-y-2">
                      <label className="block font-semibold text-slate-700">
                        Foto Mobil (URL atau Pilih Image)
                      </label>
                      <div className="flex flex-wrap gap-2">
                        <input
                          type="text"
                          value={editCarForm.image || ""}
                          onChange={(e) =>
                            setEditCarForm({
                              ...editCarForm,
                              image: e.target.value,
                            })
                          }
                          className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl border border-slate-300"
                        />
                        <label className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-slate-200 border border-slate-300 text-slate-700 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer transition shrink-0">
                          <ImagePlus className="w-3.5 h-3.5 text-red-600" />
                          <span>Pilih Image</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handlePickCarImage(e, "edit")}
                            className="hidden"
                          />
                        </label>
                      </div>
                      {editCarForm.image && (
                        <img
                          src={editCarForm.image}
                          alt="Preview edit mobil"
                          className="w-28 h-16 rounded-xl object-cover border border-slate-200"
                        />
                      )}
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-semibold text-slate-700 mb-1">
                        Deskripsi Kendaraan
                      </label>
                      <textarea
                        rows={3}
                        value={editCarForm.description || ""}
                        onChange={(e) =>
                          setEditCarForm({
                            ...editCarForm,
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
                      onClick={() => setIsEditingCar(false)}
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
