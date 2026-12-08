import React, { useState } from "react";
import {
  UserPlus,
  Search,
  Trash2,
  MessageSquareText,
  Eye,
  Save,
  X,
  Briefcase,
  Award,
} from "lucide-react";
import { supabase, isSupabaseConfigured } from "../../lib/supabaseClient";
import { ALL_DEPARTMENTS } from "../../lib/roleUtils";

export default function AdminKaryawan({
  employees,
  setEmployees,
  requestConfirm,
  showToast,
}) {
  const [employeeSearch, setEmployeeSearch] = useState("");
  const [newEmployeeForm, setNewEmployeeForm] = useState({
    nip: "",
    name: "",
    email: "",
    role: "",
    department: "Penjualan (Sales)",
    phone: "",
    status: "Aktif",
  });

  // Modal Detail Karyawan (Admin hanya bisa ubah Bidang/Divisi & Kontrol Statistik KPI)
  const [selectedEmpModal, setSelectedEmpModal] = useState(null);
  const [editDept, setEditDept] = useState("Penjualan (Sales)");
  const [editKpiScore, setEditKpiScore] = useState(0);
  const [editTargetAchieved, setEditTargetAchieved] = useState(0);
  const [editTargetGoal, setEditTargetGoal] = useState(10);

  const openEmployeeDetail = (emp) => {
    setSelectedEmpModal(emp);
    setEditDept(emp.department || "Penjualan (Sales)");
    setEditKpiScore(emp.performance_score ?? 0);
    setEditTargetAchieved(emp.target_achieved ?? 0);
    setEditTargetGoal(emp.target_goal ?? 10);
  };

  const handleSaveEmployeeAdminChanges = async (e) => {
    e.preventDefault();
    if (!selectedEmpModal) return;

    const commitSave = async () => {
      const payload = {
        department: editDept,
        performance_score: Number(editKpiScore),
        target_achieved: Number(editTargetAchieved),
        target_goal: Math.max(1, Number(editTargetGoal)),
      };

      if (isSupabaseConfigured) {
        const { error } = await supabase
          .from("employees")
          .update(payload)
          .eq("id", selectedEmpModal.id);

        if (error) {
          showToast(
            "Gagal memperbarui data karyawan: " + error.message,
            "error",
          );
          return;
        }
      }

      const updatedEmp = { ...selectedEmpModal, ...payload };
      setEmployees(
        employees.map((emp) => (emp.id === updatedEmp.id ? updatedEmp : emp)),
      );
      setSelectedEmpModal(updatedEmp);
      showToast(
        `Bidang kerja & statistik ${updatedEmp.name} berhasil diperbarui!`,
      );
    };

    if (requestConfirm) {
      requestConfirm({
        title: "Simpan Perubahan Data Karyawan?",
        message: `Apakah Anda yakin ingin memperbarui bidang (${editDept}) dan skor KPI (${editKpiScore}) untuk ${selectedEmpModal.name}?`,
        confirmLabel: "Ya, Simpan Perubahan",
        tone: "primary",
        onConfirm: commitSave,
      });
      return;
    }

    await commitSave();
  };

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    if (!newEmployeeForm.name || !newEmployeeForm.role) {
      showToast("Nama dan jabatan karyawan wajib diisi!", "error");
      return;
    }

    const commitAdd = async () => {
      const newEmpPayload = {
        nip:
          newEmployeeForm.nip ||
          `WLG-JKT-${String(employees.length + 1).padStart(3, "0")}`,
        name: newEmployeeForm.name,
        email: newEmployeeForm.email || null,
        role: newEmployeeForm.role,
        department: newEmployeeForm.department,
        phone: newEmployeeForm.phone || "-",
        status: newEmployeeForm.status,
        performance_score: 0,
        target_achieved: 0,
        target_goal: 10,
      };

      let savedEmp = { id: Date.now(), ...newEmpPayload };

      if (isSupabaseConfigured) {
        const { data, error } = await supabase
          .from("employees")
          .insert([newEmpPayload])
          .select();

        if (error) {
          showToast("Gagal menyimpan karyawan: " + error.message, "error");
          return;
        }
        if (data && data.length > 0) {
          savedEmp = data[0];
        }
      }

      setEmployees([savedEmp, ...employees]);
      setNewEmployeeForm({
        nip: "",
        name: "",
        email: "",
        role: "",
        department: "Penjualan (Sales)",
        phone: "",
        status: "Aktif",
      });
      showToast(`Data karyawan ${savedEmp.name} berhasil ditambahkan!`);
    };

    if (requestConfirm) {
      requestConfirm({
        title: "Tambah Karyawan Baru?",
        message: `Apakah Anda yakin ingin menambahkan "${newEmployeeForm.name}" (${newEmployeeForm.role} - ${newEmployeeForm.department})?`,
        confirmLabel: "Ya, Tambah Karyawan",
        tone: "primary",
        onConfirm: commitAdd,
      });
      return;
    }

    await commitAdd();
  };

  const handleDeleteEmployee = async (id) => {
    const target = employees.find((emp) => emp.id === id);
    const commitDelete = async () => {
      if (isSupabaseConfigured) {
        const { error } = await supabase.from("employees").delete().eq("id", id);
        if (error) {
          showToast("Gagal menghapus karyawan: " + error.message, "error");
          return;
        }
      }
      setEmployees(employees.filter((emp) => emp.id !== id));
      showToast("Data karyawan dihapus.");
    };

    if (requestConfirm) {
      requestConfirm({
        title: "Hapus Data Karyawan?",
        message: `Apakah Anda yakin ingin menghapus permanen data karyawan "${target?.name || "ini"}" (${target?.nip || "-"})?`,
        confirmLabel: "Ya, Hapus",
        tone: "danger",
        onConfirm: commitDelete,
      });
      return;
    }

    await commitDelete();
  };

  const handleToggleEmployeeStatus = async (id) => {
    const target = employees.find((emp) => emp.id === id);
    if (!target) return;
    const nextStatus = target.status === "Aktif" ? "Cuti" : "Aktif";
    const nextReason = nextStatus === "Aktif" ? "" : target.leave_reason || "";

    const commitToggle = async () => {
      if (isSupabaseConfigured) {
        await supabase
          .from("employees")
          .update({ status: nextStatus, leave_reason: nextReason })
          .eq("id", id);
      }

      setEmployees(
        employees.map((emp) =>
          emp.id === id
            ? { ...emp, status: nextStatus, leave_reason: nextReason }
            : emp,
        ),
      );
      showToast(`Status ${target.name} diubah menjadi ${nextStatus}.`);
    };

    if (requestConfirm) {
      requestConfirm({
        title: `Ubah Status ke "${nextStatus}"?`,
        message: `Apakah Anda yakin ingin mengubah status kehadiran "${target.name}" dari ${target.status} menjadi ${nextStatus}?`,
        confirmLabel: `Ya, Ubah ke ${nextStatus}`,
        tone: nextStatus === "Cuti" ? "danger" : "primary",
        onConfirm: commitToggle,
      });
      return;
    }

    await commitToggle();
  };

  return (
    <>
      {/* Form Tambah Karyawan */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
          <UserPlus className="w-4 h-4 text-red-600" />
          <span>Tambah Data Karyawan Baru</span>
        </h3>

        <form
          onSubmit={handleAddEmployee}
          className="grid sm:grid-cols-2 lg:grid-cols-6 gap-3"
        >
          <input
            type="text"
            placeholder="NIP (opsional)"
            value={newEmployeeForm.nip}
            onChange={(e) =>
              setNewEmployeeForm({ ...newEmployeeForm, nip: e.target.value })
            }
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
          />
          <input
            type="text"
            required
            placeholder="Nama Lengkap"
            value={newEmployeeForm.name}
            onChange={(e) =>
              setNewEmployeeForm({ ...newEmployeeForm, name: e.target.value })
            }
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
          />
          <input
            type="email"
            placeholder="Email Login Karyawan"
            value={newEmployeeForm.email}
            onChange={(e) =>
              setNewEmployeeForm({ ...newEmployeeForm, email: e.target.value })
            }
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
          />
          <input
            type="text"
            required
            placeholder="Jabatan"
            value={newEmployeeForm.role}
            onChange={(e) =>
              setNewEmployeeForm({ ...newEmployeeForm, role: e.target.value })
            }
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
          />
          <select
            value={newEmployeeForm.department}
            onChange={(e) =>
              setNewEmployeeForm({
                ...newEmployeeForm,
                department: e.target.value,
              })
            }
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
          >
            {ALL_DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="No. HP"
              value={newEmployeeForm.phone}
              onChange={(e) =>
                setNewEmployeeForm({
                  ...newEmployeeForm,
                  phone: e.target.value,
                })
              }
              className="w-24 px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
            <button
              type="submit"
              className="flex-1 py-2 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs transition"
            >
              Tambah
            </button>
          </div>
        </form>
      </div>

      {/* Tabel Data Karyawan */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-base text-slate-900">
              Daftar Karyawan Showroom ({employees.length})
            </h3>
            <p className="text-xs text-slate-500">
              Klik Detail untuk melihat biodata lengkap, memindahkan bidang
              kerja, atau mengatur statistik performa karyawan
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari nama atau divisi..."
              value={employeeSearch}
              onChange={(e) => setEmployeeSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-stone-50 border border-slate-200 text-xs focus:outline-none focus:border-red-600"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="p-3">NIP</th>
                <th className="p-3">Karyawan</th>
                <th className="p-3">Jabatan & Bidang</th>
                <th className="p-3">Status & Keterangan Cuti</th>
                <th className="p-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {employees
                .filter(
                  (emp) =>
                    emp.name
                      .toLowerCase()
                      .includes(employeeSearch.toLowerCase()) ||
                    emp.department
                      .toLowerCase()
                      .includes(employeeSearch.toLowerCase()) ||
                    emp.role
                      .toLowerCase()
                      .includes(employeeSearch.toLowerCase()),
                )
                .map((emp) => (
                  <tr key={emp.id} className="align-top">
                    <td className="p-3 font-mono text-slate-500">{emp.nip}</td>
                    <td className="p-3">
                      <div className="font-semibold text-slate-900">
                        {emp.name}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {emp.work_email ? (
                          <span className="text-red-600 font-mono font-semibold block">
                            {emp.work_email}
                          </span>
                        ) : null}
                        {emp.google_email || emp.email || emp.phone}
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="text-slate-800 font-medium">
                        {emp.role}
                      </div>
                      <div className="text-[11px] text-red-600 font-semibold">
                        {emp.department}
                      </div>
                    </td>
                    <td className="p-3 space-y-1.5">
                      <button
                        onClick={() => handleToggleEmployeeStatus(emp.id)}
                        className={`px-2.5 py-1 rounded-full font-semibold transition ${
                          emp.status === "Aktif"
                            ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "bg-amber-100 text-amber-800 hover:bg-amber-200"
                        }`}
                        title="Klik untuk ganti status"
                      >
                        {emp.status}
                      </button>

                      {emp.status === "Cuti" && (
                        <div className="p-2.5 rounded-lg bg-amber-50/80 border border-amber-200 text-[11px] text-amber-900 flex items-start gap-1.5 max-w-xs">
                          <MessageSquareText className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                          <span>
                            <strong>Alasan Cuti:</strong>{" "}
                            {emp.leave_reason || "Belum menuliskan alasan."}
                          </span>
                        </div>
                      )}
                    </td>
                    <td className="p-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => openEmployeeDetail(emp)}
                          className="px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-slate-200 text-slate-700 font-semibold inline-flex items-center gap-1 transition"
                          title="Lihat Detail Karyawan"
                        >
                          <Eye className="w-3.5 h-3.5 text-red-600" />
                          <span>Detail</span>
                        </button>
                        <button
                          onClick={() => handleDeleteEmployee(emp.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 transition"
                          title="Hapus Karyawan"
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
      </div>

      {/* MODAL DETAIL KARYAWAN (BIODATA READ-ONLY + UBAH BIDANG KERJA & KPI) */}
      {selectedEmpModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-xl">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white z-10">
              <div>
                <span className="text-[11px] font-bold text-red-600 uppercase">
                  Detail Profil Karyawan
                </span>
                <h4 className="font-bold text-base text-slate-900">
                  {selectedEmpModal.name} ({selectedEmpModal.nip})
                </h4>
              </div>
              <button
                onClick={() => setSelectedEmpModal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Biodata Pribadi (Hanya Baca / Tidak Bisa Diedit Admin) */}
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-stone-50 border border-slate-200">
                <img
                  src={
                    selectedEmpModal.avatar_url ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      selectedEmpModal.name,
                    )}&background=dc2626&color=fff&size=150`
                  }
                  alt={selectedEmpModal.name}
                  className="w-16 h-16 rounded-2xl object-cover border border-slate-300 shrink-0"
                />
                <div className="text-xs space-y-1">
                  <div className="font-bold text-sm text-slate-900">
                    {selectedEmpModal.name}
                  </div>
                  <div className="text-slate-600">{selectedEmpModal.role}</div>
                  <div className="text-slate-400">
                    {selectedEmpModal.email || "-"} •{" "}
                    {selectedEmpModal.phone || "-"}
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-stone-50 border border-slate-100">
                  <span className="text-slate-400 block text-[11px]">
                    Alamat Domisili
                  </span>
                  <span className="font-semibold text-slate-800">
                    {selectedEmpModal.address || "-"}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-stone-50 border border-slate-100">
                  <span className="text-slate-400 block text-[11px]">
                    Status Kehadiran
                  </span>
                  <span className="font-bold text-slate-900">
                    {selectedEmpModal.status}
                  </span>
                </div>
              </div>

              {/* Form Terbatas untuk Admin: Pindah Bidang Kerja & Kontrol Statistik KPI */}
              <form
                onSubmit={handleSaveEmployeeAdminChanges}
                className="border-t border-slate-200 pt-5 space-y-4 text-xs"
              >
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-900 flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-red-600" />
                    <span>Penempatan Bidang / Divisi Kerja</span>
                  </label>
                  <p className="text-[11px] text-slate-500">
                    Admin hanya dapat mengubah penempatan bidang kerja dan
                    evaluasi kinerja karyawan ini.
                  </p>
                  <select
                    value={editDept}
                    onChange={(e) => setEditDept(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-semibold"
                  >
                    {ALL_DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Kontrol Statistik KPI oleh Admin */}
                <div className="p-4 rounded-2xl bg-stone-50 border border-slate-200 space-y-3">
                  <div className="font-bold text-slate-900 flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-red-600" />
                    <span>Kontrol Statistik & Penilaian Performa (KPI)</span>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">
                        Skor KPI (0–100)
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={editKpiScore}
                        onChange={(e) => setEditKpiScore(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">
                        Target Tercapai
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={editTargetAchieved}
                        onChange={(e) => setEditTargetAchieved(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">
                        Total Target
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={editTargetGoal}
                        onChange={(e) => setEditTargetGoal(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold flex items-center gap-1.5 transition"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Simpan Penempatan & KPI</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedEmpModal(null)}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-stone-50 text-slate-700 font-semibold"
                  >
                    Tutup
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
