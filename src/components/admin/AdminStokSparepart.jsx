import React, { useState } from "react";
import { Plus, Trash2, Eye, Edit3, Save, X } from "lucide-react";
import {
  supabase,
  isSupabaseConfigured,
  formatRupiah,
} from "../../lib/supabaseClient";
import ModalPortal from "../ModalPortal";

export default function AdminStokSparepart({
  spareparts,
  setSpareparts,
  partCategories,
  onTransactionLogged,
  requestConfirm,
  showToast,
}) {
  const [partCategoryFilter, setPartCategoryFilter] = useState("Semua");
  const [newPartForm, setNewPartForm] = useState({
    code: "",
    name: "",
    category: "Komponen EV & Baterai",
    price: "",
    stock: "",
  });

  // Modal Detail & Edit Sparepart
  const [selectedPartModal, setSelectedPartModal] = useState(null);
  const [isEditingPart, setIsEditingPart] = useState(false);
  const [editPartForm, setEditPartForm] = useState(null);

  const openPartDetail = (part) => {
    setSelectedPartModal(part);
    setEditPartForm({ ...part });
    setIsEditingPart(false);
  };

  const handleSaveEditedPart = async (e) => {
    e.preventDefault();
    if (!editPartForm) return;

    const commitEdit = async () => {
      const prevPart = spareparts.find((p) => p.id === editPartForm.id);
      const prevStock = Number(prevPart?.stock ?? editPartForm.stock);

      const payload = {
        code: editPartForm.code.toUpperCase(),
        name: editPartForm.name,
        category: editPartForm.category,
        price: Number(editPartForm.price),
        stock: Math.max(0, Number(editPartForm.stock)),
      };

      if (isSupabaseConfigured) {
        const { error } = await supabase
          .from("spareparts")
          .update(payload)
          .eq("id", editPartForm.id);

        if (error) {
          showToast("Gagal memperbarui sparepart: " + error.message, "error");
          return;
        }

        const diff = payload.stock - prevStock;
        if (diff !== 0) {
          const { data: trxData } = await supabase
            .from("stock_transactions")
            .insert([
              {
                item_type: "Sparepart",
                item_code: payload.code,
                item_name: payload.name,
                transaction_type: diff > 0 ? "Masuk" : "Keluar",
                quantity: Math.abs(diff),
                note: "Penyesuaian stok via edit sparepart",
              },
            ])
            .select()
            .single();
          if (trxData && onTransactionLogged) onTransactionLogged(trxData);
        }
      }

      const updatedItem = { ...editPartForm, ...payload };
      setSpareparts(
        spareparts.map((p) => (p.id === updatedItem.id ? updatedItem : p)),
      );
      setSelectedPartModal(updatedItem);
      setIsEditingPart(false);
      showToast(`Data sparepart ${updatedItem.name} berhasil diperbarui!`);
    };

    if (requestConfirm) {
      requestConfirm({
        title: "Simpan Perubahan Sparepart?",
        message: `Apakah Anda yakin ingin menyimpan pembaruan sparepart "${editPartForm.name}" (${editPartForm.code.toUpperCase()})?`,
        confirmLabel: "Ya, Simpan",
        tone: "primary",
        onConfirm: commitEdit,
      });
      return;
    }

    await commitEdit();
  };

  const handleAddSparepart = async (e) => {
    e.preventDefault();
    if (!newPartForm.code || !newPartForm.name || !newPartForm.price) {
      showToast("Kode, nama sparepart, dan harga wajib diisi!", "error");
      return;
    }

    const commitAdd = async () => {
      const newItemPayload = {
        code: newPartForm.code.toUpperCase(),
        name: newPartForm.name,
        category: newPartForm.category,
        price: Number(newPartForm.price),
        stock: Math.max(0, Number(newPartForm.stock || 0)),
      };

      let savedItem = { id: Date.now(), ...newItemPayload };

      if (isSupabaseConfigured) {
        const { data, error } = await supabase
          .from("spareparts")
          .insert([newItemPayload])
          .select();

        if (error) {
          showToast("Gagal menyimpan ke database: " + error.message, "error");
          return;
        }
        if (data && data.length > 0) {
          savedItem = data[0];
        }

        if (savedItem.stock > 0) {
          const { data: trxData } = await supabase
            .from("stock_transactions")
            .insert([
              {
                item_type: "Sparepart",
                item_code: savedItem.code,
                item_name: savedItem.name,
                transaction_type: "Masuk",
                quantity: savedItem.stock,
                note: "Penambahan stok sparepart baru",
              },
            ])
            .select()
            .single();
          if (trxData && onTransactionLogged) onTransactionLogged(trxData);
        }
      }

      setSpareparts([savedItem, ...spareparts]);
      setNewPartForm({
        code: "",
        name: "",
        category: "Komponen EV & Baterai",
        price: "",
        stock: "",
      });
      showToast(`Sparepart ${savedItem.name} berhasil ditambahkan!`);
    };

    if (requestConfirm) {
      requestConfirm({
        title: "Tambah Sparepart Baru?",
        message: `Apakah Anda yakin ingin menambahkan sparepart "${newPartForm.name}" (${newPartForm.code.toUpperCase()}, stok ${Number(newPartForm.stock || 0)} pcs)?`,
        confirmLabel: "Ya, Tambah",
        tone: "primary",
        onConfirm: commitAdd,
      });
      return;
    }

    await commitAdd();
  };

  const handleUpdatePartStock = async (id, delta) => {
    const target = spareparts.find((p) => p.id === id);
    if (!target || delta === 0) return;
    const nextStock = Number(target.stock || 0) + delta;
    if (nextStock < 0) {
      showToast(
        `Stok sparepart tidak mencukupi. Tersedia: ${target.stock} pcs.`,
        "error",
      );
      return;
    }

    const commitStockUpdate = async () => {
      let finalStock = nextStock;

      if (isSupabaseConfigured) {
        const { data, error } = await supabase.rpc("adjust_inventory_stock", {
          p_item_type: "Sparepart",
          p_item_id: id,
          p_delta: delta,
          p_note:
            delta > 0
              ? "Penambahan stok sparepart manual"
              : "Pengurangan stok sparepart",
        });

        if (error) {
          showToast("Gagal memperbarui stok: " + error.message, "error");
          return;
        }
        if (data?.new_stock !== undefined && data?.new_stock !== null) {
          finalStock = data.new_stock;
        }
        if (data?.transaction && onTransactionLogged) {
          onTransactionLogged(data.transaction);
        }
      }

      setSpareparts(
        spareparts.map((p) => (p.id === id ? { ...p, stock: finalStock } : p)),
      );
    };

    if (requestConfirm) {
      const isAdd = delta > 0;
      requestConfirm({
        title: isAdd ? "Tambah Stok Sparepart?" : "Kurangi Stok Sparepart?",
        message: `Apakah Anda yakin ingin ${isAdd ? `menambah +${delta}` : `mengurangi ${delta}`} pcs stok "${target.name}" (${target.code})?`,
        confirmLabel: isAdd ? "Ya, Tambah Stok" : "Ya, Kurangi Stok",
        tone: isAdd ? "primary" : "danger",
        onConfirm: commitStockUpdate,
      });
      return;
    }

    await commitStockUpdate();
  };

  const handleDeleteSparepart = async (id) => {
    const target = spareparts.find((p) => p.id === id);
    const commitDelete = async () => {
      if (isSupabaseConfigured) {
        const { error } = await supabase
          .from("spareparts")
          .delete()
          .eq("id", id);
        if (error) {
          showToast("Gagal menghapus sparepart: " + error.message, "error");
          return;
        }
      }
      setSpareparts(spareparts.filter((p) => p.id !== id));
      showToast("Item sparepart dihapus.");
    };

    if (requestConfirm) {
      requestConfirm({
        title: "Hapus Item Sparepart?",
        message: `Apakah Anda yakin ingin menghapus permanen "${target?.name || "sparepart ini"}" (${target?.code || "-"}) dari gudang?`,
        confirmLabel: "Ya, Hapus Sparepart",
        tone: "danger",
        onConfirm: commitDelete,
      });
      return;
    }

    await commitDelete();
  };

  return (
    <>
      {/* Form Tambah Sparepart */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
          <Plus className="w-4 h-4 text-red-600" />
          <span>Tambah Stok Sparepart Baru</span>
        </h3>

        <form
          onSubmit={handleAddSparepart}
          className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3.5"
        >
          <input
            type="text"
            required
            placeholder="Kode Part (mis. WL-EV-005)"
            value={newPartForm.code}
            onChange={(e) =>
              setNewPartForm({ ...newPartForm, code: e.target.value })
            }
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
          />
          <input
            type="text"
            required
            placeholder="Nama Suku Cadang"
            value={newPartForm.name}
            onChange={(e) =>
              setNewPartForm({ ...newPartForm, name: e.target.value })
            }
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
          />
          <select
            value={newPartForm.category}
            onChange={(e) =>
              setNewPartForm({
                ...newPartForm,
                category: e.target.value,
              })
            }
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
          >
            {partCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <input
            type="number"
            required
            placeholder="Harga Satuan (Rp)"
            value={newPartForm.price}
            onChange={(e) =>
              setNewPartForm({ ...newPartForm, price: e.target.value })
            }
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
          />
          <div className="flex gap-2">
            <input
              type="number"
              min="0"
              placeholder="Stok Awal"
              value={newPartForm.stock}
              onChange={(e) =>
                setNewPartForm({
                  ...newPartForm,
                  stock: e.target.value,
                })
              }
              className="w-24 px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
            <button
              type="submit"
              className="flex-1 py-2 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs transition"
            >
              Simpan
            </button>
          </div>
        </form>
      </div>

      {/* Filter Kategori Sparepart */}
      <div className="flex flex-wrap items-center gap-2">
        {["Semua", ...partCategories].map((cat) => (
          <button
            key={cat}
            onClick={() => setPartCategoryFilter(cat)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
              partCategoryFilter === cat
                ? "bg-red-600 text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Daftar Sparepart Dikelompokkan per Kategori */}
      <div className="space-y-6">
        {(partCategoryFilter === "Semua"
          ? partCategories
          : [partCategoryFilter]
        ).map((category) => {
          const categoryParts = spareparts.filter(
            (p) => p.category === category,
          );
          const categoryQty = categoryParts.reduce(
            (s, p) => s + Number(p.stock || 0),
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
                    Kategori: {category}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {categoryParts.length} jenis suku cadang
                  </p>
                </div>
                <span className="px-3 py-1 rounded-lg bg-amber-50 text-amber-800 text-xs font-bold">
                  Total: {categoryQty} Pcs
                </span>
              </div>

              {categoryParts.length === 0 ? (
                <p className="text-xs text-slate-400 py-2">
                  Belum ada data sparepart pada kategori ini.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-stone-50 text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="p-3">Kode Part</th>
                        <th className="p-3">Nama Sparepart</th>
                        <th className="p-3">Harga Satuan</th>
                        <th className="p-3">Stok Tersedia</th>
                        <th className="p-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {categoryParts.map((part) => (
                        <tr key={part.id}>
                          <td className="p-3 font-mono font-semibold text-slate-600">
                            {part.code}
                          </td>
                          <td className="p-3 font-semibold text-slate-900">
                            {part.name}
                          </td>
                          <td className="p-3 font-semibold text-red-600">
                            {formatRupiah(part.price)}
                          </td>
                          <td className="p-3">
                            <div className="inline-flex items-center gap-2 bg-stone-50 border border-slate-200 rounded-lg px-2 py-1">
                              <button
                                onClick={() =>
                                  handleUpdatePartStock(part.id, -1)
                                }
                                className="w-5 h-5 rounded bg-white border border-slate-200 hover:bg-slate-100 font-bold text-slate-700"
                              >
                                -
                              </button>
                              <span className="font-bold text-slate-900 min-w-[45px] text-center">
                                {part.stock} Pcs
                              </span>
                              <button
                                onClick={() =>
                                  handleUpdatePartStock(part.id, 1)
                                }
                                className="w-5 h-5 rounded bg-white border border-slate-200 hover:bg-slate-100 font-bold text-slate-700"
                              >
                                +
                              </button>
                            </div>
                          </td>
                          <td className="p-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                onClick={() => openPartDetail(part)}
                                className="px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-slate-200 text-slate-700 font-semibold inline-flex items-center gap-1 transition"
                                title="Lihat Detail & Edit Sparepart"
                              >
                                <Eye className="w-3.5 h-3.5 text-red-600" />
                                <span>Detail</span>
                              </button>
                              <button
                                onClick={() => handleDeleteSparepart(part.id)}
                                className="p-1.5 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 transition"
                                title="Hapus Sparepart"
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
              )}
            </div>
          );
        })}
      </div>

      {/* MODAL DETAIL & EDIT SPAREPART */}
      {selectedPartModal && (
        <ModalPortal onClose={() => setSelectedPartModal(null)}>
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-xl animate-modal">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-red-600 uppercase">
                  {isEditingPart ? "Edit Data Sparepart" : "Detail Sparepart"}
                </span>
                <h4 className="font-bold text-base text-slate-900">
                  {selectedPartModal.name}
                </h4>
              </div>
              <div className="flex items-center gap-2">
                {!isEditingPart && (
                  <button
                    onClick={() => setIsEditingPart(true)}
                    className="px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold flex items-center gap-1.5 transition"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Sparepart</span>
                  </button>
                )}
                <button
                  onClick={() => setSelectedPartModal(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6">
              {!isEditingPart ? (
                <div className="grid sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-stone-50 border border-slate-100">
                    <span className="text-slate-400 block text-[11px]">
                      Kode Part Resmi
                    </span>
                    <span className="font-mono font-bold text-slate-900">
                      {selectedPartModal.code}
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-stone-50 border border-slate-100">
                    <span className="text-slate-400 block text-[11px]">
                      Kategori Gudang
                    </span>
                    <span className="font-bold text-slate-900">
                      {selectedPartModal.category}
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-stone-50 border border-slate-100">
                    <span className="text-slate-400 block text-[11px]">
                      Harga Satuan (HET)
                    </span>
                    <span className="font-bold text-red-600 text-sm">
                      {formatRupiah(selectedPartModal.price)}
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-stone-50 border border-slate-100">
                    <span className="text-slate-400 block text-[11px]">
                      Stok Gudang
                    </span>
                    <span className="font-bold text-emerald-700">
                      {selectedPartModal.stock} Pcs
                    </span>
                  </div>
                  <div className="sm:col-span-2 p-3.5 rounded-xl bg-stone-50 border border-slate-100">
                    <span className="text-slate-400 block text-[11px]">
                      Total Nilai Aset Item Ini
                    </span>
                    <span className="font-bold text-slate-900">
                      {formatRupiah(
                        Number(selectedPartModal.price) *
                          Number(selectedPartModal.stock),
                      )}
                    </span>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSaveEditedPart} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-3.5 text-xs">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Kode Part
                      </label>
                      <input
                        type="text"
                        required
                        value={editPartForm.code}
                        onChange={(e) =>
                          setEditPartForm({
                            ...editPartForm,
                            code: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Kategori
                      </label>
                      <select
                        value={editPartForm.category}
                        onChange={(e) =>
                          setEditPartForm({
                            ...editPartForm,
                            category: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white"
                      >
                        {partCategories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-semibold text-slate-700 mb-1">
                        Nama Sparepart
                      </label>
                      <input
                        type="text"
                        required
                        value={editPartForm.name}
                        onChange={(e) =>
                          setEditPartForm({
                            ...editPartForm,
                            name: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Harga Satuan (Rp)
                      </label>
                      <input
                        type="number"
                        required
                        value={editPartForm.price}
                        onChange={(e) =>
                          setEditPartForm({
                            ...editPartForm,
                            price: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Stok Gudang (Pcs)
                      </label>
                      <input
                        type="number"
                        min="0"
                        required
                        value={editPartForm.stock}
                        onChange={(e) =>
                          setEditPartForm({
                            ...editPartForm,
                            stock: e.target.value,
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
                      onClick={() => setIsEditingPart(false)}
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
