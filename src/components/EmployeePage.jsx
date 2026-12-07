import React, { useState, useEffect } from "react";
import {
  LogOut,
  Award,
  TrendingUp,
  UserCheck,
  CalendarOff,
  Edit3,
  Save,
  X,
  Camera,
  Phone,
  Mail,
  MapPin,
  Briefcase,
  BadgeCheck,
  Send,
  UserPlus,
} from "lucide-react";
import { supabase, isSupabaseConfigured } from "../lib/supabaseClient";
import { ALL_DEPARTMENTS } from "../lib/roleUtils";
import WulingLogo from "./WulingLogo";

export default function EmployeePage({ currentUser, handleLogout, showToast }) {
  const [activeTab, setActiveTab] = useState("dashboard"); // "dashboard" | "profil"
  const [employeeData, setEmployeeData] = useState(null);
  const [isNewEmployeeProfile, setIsNewEmployeeProfile] = useState(false);
  const [loading, setLoading] = useState(true);

  // State untuk form alasan cuti
  const [leaveReasonInput, setLeaveReasonInput] = useState("");
  const [isSubmittingLeave, setIsSubmittingLeave] = useState(false);

  // State untuk edit / lengkapi data diri & foto profil
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: "",
    role: "",
    department: currentUser?.division || "Penjualan (Sales)",
    phone: "",
    address: "",
    avatar_url: "",
  });

  useEffect(() => {
    if (!currentUser?.email) return;

    const loadEmployeeProfile = async () => {
      setLoading(true);
      if (isSupabaseConfigured) {
        try {
          let data = null;
          let error = null;

          if (currentUser.id) {
            const byUid = await supabase
              .from("employees")
              .select("*")
              .eq("user_id", currentUser.id)
              .maybeSingle();
            data = byUid.data;
            error = byUid.error;
          }

          if (!data) {
            const byEmail = await supabase
              .from("employees")
              .select("*")
              .eq("email", currentUser.email)
              .maybeSingle();
            data = byEmail.data;
            error = byEmail.error;
          }

          if (!error && data) {
            setEmployeeData(data);
            setIsNewEmployeeProfile(false);
            setLeaveReasonInput(data.leave_reason || "");
            setProfileForm({
              name: data.name || currentUser.name,
              role: data.role || currentUser.division || "",
              department:
                data.department ||
                currentUser.division ||
                "Penjualan (Sales)",
              phone: data.phone || "",
              address: data.address || "",
              avatar_url: data.avatar_url || "",
            });
            setLoading(false);
            return;
          }
        } catch (err) {
          console.error("Gagal memuat profil karyawan:", err);
        }
      }

      // Belum terdata di tabel employees -> Wajib isi form biodata diri terlebih dahulu
      setIsNewEmployeeProfile(true);
      setProfileForm({
        name: currentUser.name || "",
        role: currentUser.division || "",
        department: currentUser.division || "Penjualan (Sales)",
        phone: "",
        address: "",
        avatar_url: "",
      });
      setLoading(false);
    };

    loadEmployeeProfile();
  }, [currentUser]);

  const handleToggleLeaveStatus = async (targetStatus) => {
    if (targetStatus === "Cuti" && !leaveReasonInput.trim()) {
      showToast(
        "Tuliskan alasan cuti terlebih dahulu sebelum mengirim!",
        "error",
      );
      return;
    }

    setIsSubmittingLeave(true);
    const updatedReason =
      targetStatus === "Cuti" ? leaveReasonInput.trim() : "";

    if (isSupabaseConfigured && employeeData?.id) {
      const { error } = await supabase
        .from("employees")
        .update({
          status: targetStatus,
          leave_reason: updatedReason,
        })
        .eq("id", employeeData.id);

      if (error) {
        showToast("Gagal memperbarui status: " + error.message, "error");
        setIsSubmittingLeave(false);
        return;
      }
    }

    setEmployeeData((prev) => ({
      ...prev,
      status: targetStatus,
      leave_reason: updatedReason,
    }));

    if (targetStatus === "Aktif") {
      setLeaveReasonInput("");
      showToast("Status kerja diperbarui menjadi Aktif.");
    } else {
      showToast("Pengajuan cuti dan alasan berhasil dikirim ke Admin!");
    }
    setIsSubmittingLeave(false);
  };

  const handleAvatarFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024 * 2) {
      showToast("Ukuran foto maksimal 2MB!", "error");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setProfileForm((prev) => ({ ...prev, avatar_url: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!profileForm.name.trim() || !profileForm.role.trim()) {
      showToast("Nama lengkap dan jabatan wajib diisi!", "error");
      return;
    }

    if (isSupabaseConfigured) {
      if (employeeData?.id && !isNewEmployeeProfile) {
        const { error } = await supabase
          .from("employees")
          .update({
            name: profileForm.name,
            role: profileForm.role,
            department: profileForm.department,
            phone: profileForm.phone,
            address: profileForm.address,
            avatar_url: profileForm.avatar_url,
          })
          .eq("id", employeeData.id);

        if (error) {
          showToast("Gagal menyimpan profil: " + error.message, "error");
          return;
        }

        setEmployeeData((prev) => ({
          ...prev,
          ...profileForm,
        }));
      } else {
        // Karyawan baru -> Buat record di tabel employees dengan statistik awal 0
        const generatedNip = `WLG-JKT-${Math.floor(100 + Math.random() * 900)}`;
        const newPayload = {
          user_id: currentUser.id || null,
          nip: generatedNip,
          name: profileForm.name,
          email: currentUser.email,
          google_email: currentUser.email,
          work_email: currentUser.workEmail || "",
          role: profileForm.role,
          department: profileForm.department,
          phone: profileForm.phone || "-",
          address: profileForm.address || "-",
          avatar_url: profileForm.avatar_url || "",
          status: "Aktif",
          performance_score: 0,
          target_achieved: 0,
          target_goal: 10,
        };

        const { data, error } = await supabase
          .from("employees")
          .insert([newPayload])
          .select()
          .single();

        if (error) {
          showToast(
            "Gagal mendaftarkan data karyawan: " + error.message,
            "error",
          );
          return;
        }

        setEmployeeData(data);
        setIsNewEmployeeProfile(false);
      }

      if (currentUser.id) {
        await supabase
          .from("profiles")
          .update({ full_name: profileForm.name })
          .eq("id", currentUser.id);
      } else {
        await supabase
          .from("profiles")
          .update({ full_name: profileForm.name })
          .eq("email", currentUser.email);
      }
    } else {
      setEmployeeData({
        id: Date.now(),
        nip: "WLG-JKT-NEW",
        email: currentUser.email,
        status: "Aktif",
        performance_score: 0,
        target_achieved: 0,
        target_goal: 10,
        ...profileForm,
      });
      setIsNewEmployeeProfile(false);
    }

    setIsEditingProfile(false);
    showToast("Data diri karyawan berhasil disimpan!");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center text-xs font-semibold text-slate-500">
        Memuat portal karyawan...
      </div>
    );
  }

  const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    profileForm.name || currentUser?.name || "Karyawan",
  )}&background=dc2626&color=fff&size=200`;

  // FORM WAJIB UNTUK KARYAWAN BARU YANG BELUM TERDATA
  if (isNewEmployeeProfile) {
    return (
      <div className="min-h-screen bg-stone-50 text-slate-800 flex flex-col">
        <header className="bg-white border-b border-slate-200 px-6 py-3.5">
          <div className="max-w-3xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-9 rounded-lg bg-red-50 border border-red-100 flex items-center justify-center shrink-0">
                <WulingLogo className="w-7 h-4" />
              </div>
              <div>
                <span className="font-bold text-sm text-slate-900 block leading-none">
                  Aktivasi Biodata Karyawan Baru
                </span>
                <span className="text-[11px] text-slate-500">
                  {currentUser?.email}
                </span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-red-600 text-white text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-3xl w-full mx-auto px-5 py-8">
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-6">
            <div className="flex items-start gap-3.5 border-b border-slate-100 pb-5">
              <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-900">
                  Lengkapi Data Diri & Bidang Kerja Anda
                </h1>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Selamat bergabung di Wuling Motors! Karena Anda baru membuat
                  akun karyawan, silakan lengkapi data diri dan pilih bidang
                  kerja Anda terlebih dahulu sebelum masuk ke Dashboard
                  Performa.
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-5">
              <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-stone-50 border border-slate-200">
                <img
                  src={profileForm.avatar_url || defaultAvatar}
                  alt="Preview Profil"
                  className="w-20 h-20 rounded-2xl object-cover border border-slate-300 shrink-0"
                />
                <div className="space-y-2 w-full">
                  <label className="block text-xs font-semibold text-slate-700">
                    Foto Profil Karyawan (Opsional)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <label className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer inline-flex items-center justify-center gap-1.5 shrink-0">
                      <Camera className="w-3.5 h-3.5 text-red-600" />
                      <span>Upload Foto</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarFileChange}
                        className="hidden"
                      />
                    </label>
                    <input
                      type="url"
                      placeholder="Atau tempel URL foto (https://...)"
                      value={profileForm.avatar_url}
                      onChange={(e) =>
                        setProfileForm({
                          ...profileForm,
                          avatar_url: e.target.value,
                        })
                      }
                      className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Nama Lengkap *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Nama sesuai KTP"
                    value={profileForm.name}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, name: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Nomor WhatsApp / HP *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="0812xxxxxxxx"
                    value={profileForm.phone}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, phone: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Bidang / Divisi Kerja *
                  </label>
                  <select
                    value={profileForm.department}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        department: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white font-semibold"
                  >
                    <option value="Penjualan (Sales)">Penjualan (Sales)</option>
                    {ALL_DEPARTMENTS.filter(
                      (d) => d !== "Penjualan (Sales)",
                    ).map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Jabatan / Posisi *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Mis. Sales Consultant / Teknisi EV"
                    value={profileForm.role}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, role: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Alamat Domisili *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Alamat tempat tinggal saat ini"
                    value={profileForm.address}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        address: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs flex items-center justify-center gap-2 transition"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Data Diri & Masuk ke Dashboard Performa</span>
              </button>
            </form>
          </div>
        </main>
      </div>
    );
  }

  // TAMPILAN UTAMA PORTAL KARYAWAN (SETELAH DATA DIRI TERISI)
  const kpiScore = Number(employeeData.performance_score ?? 0);
  const targetAchieved = Number(employeeData.target_achieved ?? 0);
  const targetGoal = Number(employeeData.target_goal || 10);
  const targetPercent = Math.min(
    100,
    Math.round((targetAchieved / targetGoal) * 100),
  );

  return (
    <div className="min-h-screen bg-stone-50 text-slate-800 flex flex-col">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-9 rounded-lg bg-red-50 border border-red-100 flex items-center justify-center shrink-0">
              <WulingLogo className="w-7 h-4" />
            </div>
            <div>
              <span className="font-bold text-sm text-slate-900 block leading-none">
                Portal Karyawan Wuling
              </span>
              <span className="text-[11px] text-slate-500">
                NIP: {employeeData.nip} • {employeeData.department}
              </span>
            </div>
          </div>

          <nav className="flex items-center gap-1.5 bg-stone-100 p-1 rounded-xl border border-slate-200/70">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                activeTab === "dashboard"
                  ? "bg-white text-red-600 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Dashboard Performa</span>
            </button>
            <button
              onClick={() => setActiveTab("profil")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                activeTab === "profil"
                  ? "bg-white text-red-600 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <BadgeCheck className="w-3.5 h-3.5" />
              <span>Data Diri & Foto</span>
            </button>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={handleLogout}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-red-600 text-white text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-5 sm:px-6 py-8 space-y-8">
        <section className="bg-white p-6 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <img
              src={employeeData.avatar_url || defaultAvatar}
              alt={employeeData.name}
              className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shrink-0"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-bold text-slate-900">
                  {employeeData.name}
                </h1>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    employeeData.status === "Aktif"
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-amber-50 text-amber-800 border border-amber-200"
                  }`}
                >
                  Status: {employeeData.status}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                {employeeData.role} — Divisi {employeeData.department}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {employeeData.work_email || currentUser?.workEmail ? (
                  <span className="text-red-600 font-mono font-semibold mr-2">
                    {employeeData.work_email || currentUser.workEmail}
                  </span>
                ) : null}
                Akun Login: {employeeData.google_email || employeeData.email}
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveTab("profil")}
            className="px-4 py-2 rounded-xl border border-slate-300 hover:bg-stone-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 transition"
          >
            <Edit3 className="w-3.5 h-3.5 text-red-600" />
            <span>Edit Profil & Foto</span>
          </button>
        </section>

        {activeTab === "dashboard" && (
          <div className="space-y-6">
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">
                    Skor KPI Bulan Ini
                  </span>
                  <Award className="w-4 h-4 text-red-600" />
                </div>
                <div className="text-2xl font-bold text-slate-900">
                  {kpiScore}
                  <span className="text-xs font-normal text-slate-400">
                    {" "}
                    / 100
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 font-medium">
                  {kpiScore === 0
                    ? "Belum ada penilaian KPI dari Admin"
                    : kpiScore >= 85
                      ? "Predikat: Sangat Baik"
                      : "Predikat: Baik"}
                </p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">
                    Pencapaian Target Kerja
                  </span>
                  <TrendingUp className="w-4 h-4 text-sky-600" />
                </div>
                <div className="text-2xl font-bold text-slate-900">
                  {targetAchieved}{" "}
                  <span className="text-xs font-normal text-slate-400">
                    / {targetGoal} Target
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-stone-100 overflow-hidden">
                  <div
                    className="h-full bg-red-600 rounded-full transition-all"
                    style={{ width: `${targetPercent}%` }}
                  />
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">
                    Status Kehadiran Saat Ini
                  </span>
                  {employeeData.status === "Aktif" ? (
                    <UserCheck className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <CalendarOff className="w-4 h-4 text-amber-600" />
                  )}
                </div>
                <div className="text-2xl font-bold text-slate-900">
                  {employeeData.status}
                </div>
                <p className="text-[11px] text-slate-500">
                  {employeeData.status === "Aktif"
                    ? "Bertugas aktif di showroom"
                    : "Sedang dalam masa cuti"}
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h2 className="font-bold text-base text-slate-900">
                    Status Kerja & Keterangan Cuti
                  </h2>
                  <p className="text-xs text-slate-500">
                    Jika sedang cuti, tuliskan alasan cuti Anda agar langsung
                    tercatat dan tampil di Panel Admin.
                  </p>
                </div>
                <span
                  className={`self-start sm:self-center px-3 py-1 rounded-full text-xs font-bold ${
                    employeeData.status === "Aktif"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {employeeData.status}
                </span>
              </div>

              {employeeData.status === "Cuti" && employeeData.leave_reason && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
                  <span className="font-bold block">
                    Alasan Cuti Terkirim ke Admin:
                  </span>
                  <p>"{employeeData.leave_reason}"</p>
                </div>
              )}

              <div className="space-y-3">
                <label className="block text-xs font-semibold text-slate-700">
                  Alasan Cuti (Wajib diisi jika mengajukan / sedang Cuti)
                </label>
                <textarea
                  rows={3}
                  placeholder="Contoh: Cuti keperluan keluarga di luar kota selama 2 hari..."
                  value={leaveReasonInput}
                  onChange={(e) => setLeaveReasonInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-slate-300 text-xs focus:outline-none focus:border-red-600 focus:bg-white"
                />

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={isSubmittingLeave}
                    onClick={() => handleToggleLeaveStatus("Cuti")}
                    className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold flex items-center gap-1.5 transition"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>
                      {employeeData.status === "Cuti"
                        ? "Perbarui Alasan Cuti"
                        : "Ajukan Status Cuti & Kirim Alasan"}
                    </span>
                  </button>

                  {employeeData.status === "Cuti" && (
                    <button
                      type="button"
                      disabled={isSubmittingLeave}
                      onClick={() => handleToggleLeaveStatus("Aktif")}
                      className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 transition"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>Kembali Bertugas (Aktif)</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "profil" && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="font-bold text-base text-slate-900">
                  Detail Data Diri Karyawan
                </h2>
                <p className="text-xs text-slate-500">
                  Informasi identitas kepegawaian dan foto profil Anda di sistem
                  Wuling Showroom.
                </p>
              </div>
              {!isEditingProfile && (
                <button
                  onClick={() => setIsEditingProfile(true)}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Ubah Data Diri</span>
                </button>
              )}
            </div>

            {!isEditingProfile ? (
              <div className="grid md:grid-cols-12 gap-6 items-start">
                <div className="md:col-span-4 flex flex-col items-center text-center p-5 rounded-2xl bg-stone-50 border border-slate-200 space-y-3">
                  <img
                    src={employeeData.avatar_url || defaultAvatar}
                    alt={employeeData.name}
                    className="w-28 h-28 rounded-2xl object-cover border-2 border-white shadow-sm"
                  />
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">
                      {employeeData.name}
                    </h3>
                    <span className="text-xs text-red-600 font-semibold">
                      {employeeData.role}
                    </span>
                  </div>
                </div>

                <div className="md:col-span-8 grid sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3.5 rounded-xl bg-stone-50 border border-slate-100">
                    <span className="text-slate-400 flex items-center gap-1 mb-1">
                      <BadgeCheck className="w-3.5 h-3.5 text-red-600" />
                      Nomor Induk Pegawai (NIP)
                    </span>
                    <span className="font-mono font-bold text-slate-900">
                      {employeeData.nip}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-stone-50 border border-slate-100">
                    <span className="text-slate-400 flex items-center gap-1 mb-1">
                      <Briefcase className="w-3.5 h-3.5 text-red-600" />
                      Divisi / Departemen
                    </span>
                    <span className="font-bold text-slate-900">
                      {employeeData.department}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-stone-50 border border-slate-100">
                    <span className="text-slate-400 flex items-center gap-1 mb-1">
                      <Mail className="w-3.5 h-3.5 text-red-600" />
                      Email Akun
                    </span>
                    <span className="font-bold text-slate-900">
                      {employeeData.email}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-stone-50 border border-slate-100">
                    <span className="text-slate-400 flex items-center gap-1 mb-1">
                      <Phone className="w-3.5 h-3.5 text-red-600" />
                      Nomor Telepon / WhatsApp
                    </span>
                    <span className="font-bold text-slate-900">
                      {employeeData.phone || "-"}
                    </span>
                  </div>

                  <div className="sm:col-span-2 p-3.5 rounded-xl bg-stone-50 border border-slate-100">
                    <span className="text-slate-400 flex items-center gap-1 mb-1">
                      <MapPin className="w-3.5 h-3.5 text-red-600" />
                      Alamat Domisili
                    </span>
                    <span className="font-bold text-slate-900">
                      {employeeData.address || "-"}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSaveProfile} className="space-y-5">
                <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-2xl bg-stone-50 border border-slate-200">
                  <img
                    src={profileForm.avatar_url || defaultAvatar}
                    alt="Preview"
                    className="w-20 h-20 rounded-2xl object-cover border border-slate-300 shrink-0"
                  />
                  <div className="space-y-2 w-full">
                    <label className="block text-xs font-semibold text-slate-700">
                      Foto Profil Karyawan (Upload File atau Tempel URL Gambar)
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <label className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer inline-flex items-center justify-center gap-1.5 shrink-0">
                        <Camera className="w-3.5 h-3.5 text-red-600" />
                        <span>Pilih Foto dari Perangkat</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleAvatarFileChange}
                          className="hidden"
                        />
                      </label>
                      <input
                        type="url"
                        placeholder="Atau tempel link URL foto (https://...)"
                        value={profileForm.avatar_url}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            avatar_url: e.target.value,
                          })
                        }
                        className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Nama Lengkap
                    </label>
                    <input
                      type="text"
                      required
                      value={profileForm.name}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, name: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Nomor Telepon / WhatsApp
                    </label>
                    <input
                      type="text"
                      value={profileForm.phone}
                      onChange={(e) =>
                        setProfileForm({
                          ...profileForm,
                          phone: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Jabatan
                    </label>
                    <input
                      type="text"
                      required
                      value={profileForm.role}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, role: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Divisi / Departemen
                    </label>
                    <select
                      value={profileForm.department}
                      onChange={(e) =>
                        setProfileForm({
                          ...profileForm,
                          department: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white"
                    >
                      {ALL_DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Alamat Domisili
                    </label>
                    <input
                      type="text"
                      value={profileForm.address}
                      onChange={(e) =>
                        setProfileForm({
                          ...profileForm,
                          address: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold flex items-center gap-1.5 transition"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Simpan Perubahan</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-stone-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Batal</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
