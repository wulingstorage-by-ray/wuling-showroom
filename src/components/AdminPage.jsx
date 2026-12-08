import React, { useState, useEffect } from "react";
import {
  PanelLeftClose,
  PanelLeftOpen,
  UserCircle2,
  LogOut,
  Bell,
  AlertTriangle,
  X,
} from "lucide-react";
import { supabase, isSupabaseConfigured } from "../lib/supabaseClient";
import { INITIAL_SPAREPARTS, INITIAL_EMPLOYEES } from "./admin/adminData";
import AdminSidebar from "./admin/AdminSidebar";
import AdminDashboard from "./admin/AdminDashboard";
import AdminStokMobil from "./admin/AdminStokMobil";
import AdminStokSparepart from "./admin/AdminStokSparepart";
import AdminKaryawan from "./admin/AdminKaryawan";
import AdminNotifikasi from "./admin/AdminNotifikasi";
import AdminLaporan from "./admin/AdminLaporan";
import AdminAuthToken from "./admin/AdminAuthToken";
import { DashboardCardsSkeleton } from "./Skeletons";

export default function AdminPage({
  cars,
  setCars,
  bookings,
  currentUser,
  handleLogout,
  handleAddCar,
  handleDeleteCar,
  handleUpdateBookingStatus,
  newCarForm,
  setNewCarForm,
  onUpdateCarStock,
  onSwitchPreviewRole,
  stockSyncTick = 0,
  showToast,
}) {
  const [adminTab, setAdminTab] = useState("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [spareparts, setSpareparts] = useState(
    isSupabaseConfigured ? [] : INITIAL_SPAREPARTS,
  );
  const [employees, setEmployees] = useState(
    isSupabaseConfigured ? [] : INITIAL_EMPLOYEES,
  );
  const [requests, setRequests] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [isLoadingAdmin, setIsLoadingAdmin] = useState(isSupabaseConfigured);
  const [confirmState, setConfirmState] = useState(null);
  const [isConfirmLoading, setIsConfirmLoading] = useState(false);

  const requestConfirm = ({
    title = "Konfirmasi Tindakan Admin",
    message = "Apakah Anda yakin ingin melanjutkan tindakan ini?",
    confirmLabel = "Ya, Lanjutkan",
    cancelLabel = "Batal",
    tone = "danger",
    onConfirm,
  }) => {
    setConfirmState({
      title,
      message,
      confirmLabel,
      cancelLabel,
      tone,
      onConfirm,
    });
  };

  const executeConfirm = async () => {
    if (!confirmState?.onConfirm || isConfirmLoading) return;
    setIsConfirmLoading(true);
    try {
      await confirmState.onConfirm();
    } finally {
      setIsConfirmLoading(false);
      setConfirmState(null);
    }
  };

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    const fetchAdminTables = async () => {
      try {
        const [partsRes, empRes, reqRes, trxRes] = await Promise.all([
          supabase.from("spareparts").select("*").order("id", { ascending: false }),
          supabase.from("employees").select("*").order("id", { ascending: false }),
          supabase.from("item_requests").select("*").order("id", { ascending: false }),
          supabase
            .from("stock_transactions")
            .select("*")
            .order("id", { ascending: false }),
        ]);

        if (partsRes.data) setSpareparts(partsRes.data);
        if (empRes.data) setEmployees(empRes.data);
        if (reqRes.data) setRequests(reqRes.data);
        if (trxRes.data) setTransactions(trxRes.data);
      } catch (err) {
        console.error("Gagal mengambil data admin:", err);
      } finally {
        setIsLoadingAdmin(false);
      }
    };

    fetchAdminTables();
  }, [stockSyncTick]);

  const appendTransaction = (trx) => {
    if (!trx) return;
    setTransactions((prev) => [trx, ...prev]);
  };

  const handleQuickStockTransaction = async ({
    itemType,
    itemId,
    transactionType,
    quantity,
    note,
  }) => {
    const qty = Number(quantity);
    if (!itemId || !qty || qty < 1) {
      showToast("Pilih barang dan masukkan jumlah minimal 1!", "error");
      return false;
    }

    const delta = transactionType === "Masuk" ? qty : -qty;

    if (itemType === "Mobil") {
      const target = cars.find((c) => Number(c.id) === Number(itemId));
      if (!target) return false;
      if (Number(target.stock || 0) + delta < 0) {
        showToast(
          `Stok mobil tidak mencukupi. Stok tersedia: ${target.stock} unit.`,
          "error",
        );
        return false;
      }
    } else {
      const target = spareparts.find((p) => Number(p.id) === Number(itemId));
      if (!target) return false;
      if (Number(target.stock || 0) + delta < 0) {
        showToast(
          `Stok sparepart tidak mencukupi. Stok tersedia: ${target.stock} pcs.`,
          "error",
        );
        return false;
      }
    }

    if (isSupabaseConfigured) {
      const { data, error } = await supabase.rpc("adjust_inventory_stock", {
        p_item_type: itemType,
        p_item_id: Number(itemId),
        p_delta: delta,
        p_note: note || "",
      });

      if (error) {
        showToast("Gagal mencatat transaksi: " + error.message, "error");
        return false;
      }

      if (data) {
        if (itemType === "Mobil" && setCars) {
          setCars((prev) =>
            prev.map((c) =>
              Number(c.id) === Number(itemId)
                ? { ...c, stock: data.new_stock }
                : c,
            ),
          );
        } else if (itemType === "Sparepart") {
          setSpareparts((prev) =>
            prev.map((p) =>
              Number(p.id) === Number(itemId)
                ? { ...p, stock: data.new_stock }
                : p,
            ),
          );
        }
        appendTransaction(data.transaction);
      }
    } else {
      if (itemType === "Mobil" && setCars) {
        setCars((prev) =>
          prev.map((c) =>
            Number(c.id) === Number(itemId)
              ? { ...c, stock: Math.max(0, Number(c.stock || 0) + delta) }
              : c,
          ),
        );
      } else {
        setSpareparts((prev) =>
          prev.map((p) =>
            Number(p.id) === Number(itemId)
              ? { ...p, stock: Math.max(0, Number(p.stock || 0) + delta) }
              : p,
          ),
        );
      }
    }

    showToast(`Transaksi barang ${transactionType.toLowerCase()} berhasil dicatat!`);
    return true;
  };

  const handleUpdateCar = async (updatedCar) => {
    const prevCar = cars.find((c) => c.id === updatedCar.id);
    const prevStock = Number(prevCar?.stock ?? updatedCar.stock);
    const payload = {
      name: updatedCar.name,
      category: updatedCar.category,
      price: Number(updatedCar.price),
      range_or_engine: updatedCar.range_or_engine,
      transmission: updatedCar.transmission,
      seats: updatedCar.seats,
      stock: Math.max(0, Number(updatedCar.stock)),
      badge: updatedCar.badge,
      image: updatedCar.image,
      description: updatedCar.description,
    };

    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from("cars")
        .update(payload)
        .eq("id", updatedCar.id);

      if (error) {
        showToast("Gagal memperbarui data mobil: " + error.message, "error");
        return false;
      }

      const diff = payload.stock - prevStock;
      if (diff !== 0) {
        const { data: trxData } = await supabase
          .from("stock_transactions")
          .insert([
            {
              item_type: "Mobil",
              item_code: `MBL-${updatedCar.id}`,
              item_name: payload.name,
              transaction_type: diff > 0 ? "Masuk" : "Keluar",
              quantity: Math.abs(diff),
              note: "Penyesuaian stok via edit unit mobil",
            },
          ])
          .select()
          .single();
        if (trxData) appendTransaction(trxData);
      }
    }

    if (setCars) {
      setCars(
        cars.map((c) => (c.id === updatedCar.id ? { ...c, ...payload } : c)),
      );
    }
    showToast(`Data unit ${updatedCar.name} berhasil diperbarui!`);
    return true;
  };

  // Admin menandai notifikasi sudah dibaca
  const handleMarkAdminRead = async (reqId) => {
    if (isSupabaseConfigured) {
      await supabase
        .from("item_requests")
        .update({ admin_read: true })
        .eq("id", reqId);
    }
    setRequests(
      requests.map((r) => (r.id === reqId ? { ...r, admin_read: true } : r)),
    );
  };

  // Admin membalas permintaan barang Customer secara atomik (validasi stok + update stok + catat transaksi)
  const handleReplyRequest = async (req, decision, replyNote) => {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.rpc("process_item_request", {
        p_request_id: req.id,
        p_decision: decision,
        p_admin_reply: replyNote || "",
      });

      if (error) {
        showToast(error.message || "Gagal memproses permintaan.", "error");
        return;
      }

      if (data?.request) {
        setRequests((prev) =>
          prev.map((r) => (r.id === req.id ? data.request : r)),
        );
      }

      if (decision === "Disetujui" && data?.new_stock !== null && data?.new_stock !== undefined) {
        if (req.item_type === "Mobil" && setCars) {
          setCars((prev) =>
            prev.map((c) =>
              (req.item_id && Number(c.id) === Number(req.item_id)) ||
              c.name === req.item_name
                ? { ...c, stock: data.new_stock }
                : c,
            ),
          );
        } else if (req.item_type === "Sparepart") {
          setSpareparts((prev) =>
            prev.map((p) =>
              (req.item_id && Number(p.id) === Number(req.item_id)) ||
              p.code === req.item_code ||
              p.name === req.item_name
                ? { ...p, stock: data.new_stock }
                : p,
            ),
          );
        }
        if (data?.transaction) {
          appendTransaction(data.transaction);
        }
      }

      showToast(
        `Permintaan ${req.item_name} telah ${decision.toLowerCase()}!`,
      );
      return;
    }

    // Fallback mode lokal tanpa Supabase
    if (decision === "Disetujui") {
      if (req.item_type === "Mobil") {
        const targetCar = cars.find((c) => c.name === req.item_name);
        if (targetCar && Number(targetCar.stock) < Number(req.quantity)) {
          showToast(
            `Stok mobil tidak mencukupi. Tersedia: ${targetCar.stock} unit.`,
            "error",
          );
          return;
        }
        if (targetCar) {
          const newStock = Number(targetCar.stock) - Number(req.quantity);
          setCars(
            cars.map((c) =>
              c.id === targetCar.id ? { ...c, stock: newStock } : c,
            ),
          );
        }
      } else {
        const targetPart = spareparts.find(
          (p) => p.code === req.item_code || p.name === req.item_name,
        );
        if (targetPart && Number(targetPart.stock) < Number(req.quantity)) {
          showToast(
            `Stok sparepart tidak mencukupi. Tersedia: ${targetPart.stock} pcs.`,
            "error",
          );
          return;
        }
        if (targetPart) {
          const newStock = Number(targetPart.stock) - Number(req.quantity);
          setSpareparts(
            spareparts.map((p) =>
              p.id === targetPart.id ? { ...p, stock: newStock } : p,
            ),
          );
        }
      }

      appendTransaction({
        id: Date.now(),
        item_type: req.item_type,
        item_code: req.item_code || "-",
        item_name: req.item_name,
        transaction_type: "Keluar",
        quantity: Number(req.quantity),
        note: `Order disetujui untuk ${req.customer_name}`,
        created_at: new Date().toISOString(),
      });
    }

    setRequests(
      requests.map((r) =>
        r.id === req.id
          ? {
              ...r,
              status: decision,
              admin_reply: replyNote,
              admin_read: true,
              customer_read: false,
            }
          : r,
      ),
    );
    showToast(`Permintaan ${req.item_name} telah ${decision.toLowerCase()}!`);
  };

  const carCategories = ["Electric Vehicle", "SUV", "MPV"];
  const partCategories = [
    "Komponen EV & Baterai",
    "Mesin & Oli",
    "Rem & Kaki-Kaki",
    "Filter & Aksesoris",
  ];

  const totalCarUnits = cars.reduce((sum, c) => sum + Number(c.stock || 0), 0);
  const totalSparepartUnits = spareparts.reduce(
    (sum, p) => sum + Number(p.stock || 0),
    0,
  );
  const activeEmployeesCount = employees.filter(
    (e) => e.status === "Aktif",
  ).length;
  const unreadNotifCount = requests.filter((r) => !r.admin_read).length;

  const switchAdminTab = (tab) => {
    setAdminTab(tab);
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  };

  const confirmLogout = () => {
    requestConfirm({
      title: "Keluar dari Panel Admin?",
      message:
        "Apakah Anda yakin ingin keluar (Logout) dari sesi Administrator sekarang?",
      confirmLabel: "Ya, Logout",
      tone: "danger",
      onConfirm: () => handleLogout(),
    });
  };

  const confirmUpdateBookingStatus = (id, newStatus) => {
    const target = bookings.find((b) => b.id === id);
    const isApprove = newStatus === "Confirmed";
    requestConfirm({
      title: isApprove
        ? "Setujui Jadwal Test Drive?"
        : "Tolak Jadwal Test Drive?",
      message: `Apakah Anda yakin ingin ${isApprove ? "menyetujui" : "menolak"} booking test drive ${target?.car_name || "unit ini"} atas nama ${target?.customer_name || "customer"}?`,
      confirmLabel: isApprove ? "Ya, Setujui" : "Ya, Tolak",
      tone: isApprove ? "primary" : "danger",
      onConfirm: () => handleUpdateBookingStatus(id, newStatus),
    });
  };

  const confirmReplyRequest = (req, decision, replyNote) => {
    const isApprove = decision === "Disetujui";
    requestConfirm({
      title: isApprove
        ? "Setujui Pembelian & Kurangi Stok?"
        : "Tolak Permintaan Customer?",
      message: isApprove
        ? `Apakah Anda yakin menyetujui ${req.quantity} ${req.item_type === "Mobil" ? "unit" : "pcs"} "${req.item_name}" untuk ${req.customer_name}? Stok gudang akan langsung berkurang.`
        : `Apakah Anda yakin menolak permintaan "${req.item_name}" dari ${req.customer_name}?`,
      confirmLabel: isApprove ? "Ya, Setujui" : "Ya, Tolak",
      tone: isApprove ? "primary" : "danger",
      onConfirm: () => handleReplyRequest(req, decision, replyNote),
    });
  };

  const confirmMarkAdminRead = (reqId) => {
    requestConfirm({
      title: "Tandai Notifikasi Sudah Dibaca?",
      message:
        "Apakah Anda yakin ingin menandai permintaan barang ini sudah dibaca?",
      confirmLabel: "Ya, Tandai Dibaca",
      tone: "primary",
      onConfirm: () => handleMarkAdminRead(reqId),
    });
  };

  const confirmAddCar = (e) => {
    e?.preventDefault?.();
    if (!newCarForm.name || !newCarForm.price) {
      showToast("Nama mobil dan harga wajib diisi!", "error");
      return;
    }
    requestConfirm({
      title: "Tambah Unit Mobil Baru?",
      message: `Apakah Anda yakin ingin menambahkan "${newCarForm.name}" (${newCarForm.category}, stok ${newCarForm.stock}) ke database showroom?`,
      confirmLabel: "Ya, Tambah Mobil",
      tone: "primary",
      onConfirm: () => handleAddCar(),
    });
  };

  const confirmDeleteCar = (id) => {
    const target = cars.find((c) => c.id === id);
    requestConfirm({
      title: "Hapus Unit Mobil?",
      message: `Apakah Anda yakin ingin menghapus permanen unit "${target?.name || "mobil ini"}" dari daftar showroom?`,
      confirmLabel: "Ya, Hapus Unit",
      tone: "danger",
      onConfirm: () => handleDeleteCar(id),
    });
  };

  const confirmUpdateCarStock = (id, delta) => {
    const target = cars.find((c) => c.id === id);
    const isAdd = delta > 0;
    requestConfirm({
      title: isAdd ? "Tambah Stok Mobil?" : "Kurangi Stok Mobil?",
      message: `Apakah Anda yakin ingin ${isAdd ? `menambah +${delta}` : `mengurangi ${delta}`} unit stok "${target?.name || "mobil ini"}"? Perubahan akan tercatat di laporan gudang.`,
      confirmLabel: isAdd ? "Ya, Tambah Stok" : "Ya, Kurangi Stok",
      tone: isAdd ? "primary" : "danger",
      onConfirm: () => onUpdateCarStock(id, delta),
    });
  };

  const getPageTitle = () => {
    if (adminTab === "dashboard") return "Dashboard Utama Admin";
    if (adminTab === "notifikasi") return "Notifikasi Permintaan Barang";
    if (adminTab === "stok-mobil") return "Manajemen Stok Mobil";
    if (adminTab === "stok-sparepart") return "Manajemen Stok Sparepart";
    if (adminTab === "laporan") return "Laporan Gudang & Grafik";
    if (adminTab === "karyawan") return "Data Karyawan Showroom";
    if (adminTab === "auth-token") return "Auth & Token Switch Akun";
    return "Panel Admin";
  };

  return (
    <div className="min-h-screen flex bg-stone-50 text-slate-800">
      <AdminSidebar
        adminTab={adminTab}
        switchAdminTab={switchAdminTab}
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
        totalCarUnits={totalCarUnits}
        totalSparepartUnits={totalSparepartUnits}
        employeesCount={employees.length}
        unreadNotifCount={unreadNotifCount}
        handleLogout={confirmLogout}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* NAVBAR ATAS ADMIN */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200 px-5 sm:px-8 py-3.5 print:hidden">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="p-2 rounded-lg border border-slate-200 bg-stone-50 hover:bg-slate-100 text-slate-700 transition flex items-center gap-2 text-xs font-medium"
                title={
                  isSidebarOpen ? "Sembunyikan Sidebar" : "Tampilkan Sidebar"
                }
              >
                {isSidebarOpen ? (
                  <PanelLeftClose className="w-4 h-4" />
                ) : (
                  <PanelLeftOpen className="w-4 h-4" />
                )}
                <span className="hidden sm:inline">
                  {isSidebarOpen ? "Tutup Menu" : "Menu"}
                </span>
              </button>

              <div>
                <h2 className="font-bold text-sm sm:text-base text-slate-900 leading-none">
                  {getPageTitle()}
                </h2>
                <span className="text-[11px] text-slate-500">
                  Panel Pengelolaan Showroom Wuling
                </span>
              </div>
            </div>

            {/* KANAN ATAS: LONCENG NOTIF + ICON PROFIL + NAMA AKUN + LOGOUT */}
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => switchAdminTab("notifikasi")}
                className="relative p-2.5 rounded-xl bg-stone-50 hover:bg-red-50 border border-slate-200 text-slate-700 hover:text-red-600 transition"
                title="Notifikasi Permintaan Barang"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadNotifCount}
                  </span>
                )}
              </button>

              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-stone-50 border border-slate-200">
                <div className="w-7 h-7 rounded-lg bg-red-600 text-white flex items-center justify-center shrink-0">
                  <UserCircle2 className="w-4 h-4" />
                </div>
                <div className="text-left leading-tight">
                  <span className="text-xs font-bold text-slate-900 block">
                    {currentUser?.name || "Admin Showroom"}
                  </span>
                  <span className="text-[10px] text-slate-500 block">
                    {currentUser?.email || "Administrator"}
                  </span>
                </div>
              </div>

              <button
                onClick={confirmLogout}
                className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-red-600 text-white text-xs font-semibold flex items-center gap-1.5 transition"
                title="Keluar dari akun Admin"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </header>

        <main
          key={adminTab}
          className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-8 space-y-8 animate-enter"
        >
          {isLoadingAdmin ? (
            <DashboardCardsSkeleton count={4} />
          ) : (
            <>
              {adminTab === "dashboard" && (
            <AdminDashboard
              cars={cars}
              spareparts={spareparts}
              employees={employees}
              bookings={bookings}
              carCategories={carCategories}
              partCategories={partCategories}
              totalCarUnits={totalCarUnits}
              totalSparepartUnits={totalSparepartUnits}
                  activeEmployeesCount={activeEmployeesCount}
                  switchAdminTab={switchAdminTab}
                  handleUpdateBookingStatus={confirmUpdateBookingStatus}
                />
              )}

              {adminTab === "notifikasi" && (
                <AdminNotifikasi
                  requests={requests}
                  cars={cars}
                  spareparts={spareparts}
                  onReplyRequest={confirmReplyRequest}
                  onMarkAdminRead={confirmMarkAdminRead}
                />
              )}

              {adminTab === "stok-mobil" && (
                <AdminStokMobil
                  cars={cars}
                  carCategories={carCategories}
                  newCarForm={newCarForm}
                  setNewCarForm={setNewCarForm}
                  handleAddCar={confirmAddCar}
                  handleDeleteCar={confirmDeleteCar}
                  onUpdateCarStock={confirmUpdateCarStock}
                  onUpdateCar={handleUpdateCar}
                  requestConfirm={requestConfirm}
                />
              )}

              {adminTab === "stok-sparepart" && (
                <AdminStokSparepart
                  spareparts={spareparts}
                  setSpareparts={setSpareparts}
                  partCategories={partCategories}
                  onTransactionLogged={appendTransaction}
                  requestConfirm={requestConfirm}
                  showToast={showToast}
                />
              )}

              {adminTab === "laporan" && (
                <AdminLaporan
                  cars={cars}
                  spareparts={spareparts}
                  transactions={transactions}
                  onQuickStockTransaction={handleQuickStockTransaction}
                  requestConfirm={requestConfirm}
                  showToast={showToast}
                />
              )}

              {adminTab === "karyawan" && (
                <AdminKaryawan
                  employees={employees}
                  setEmployees={setEmployees}
                  requestConfirm={requestConfirm}
                  showToast={showToast}
                />
              )}

              {adminTab === "auth-token" && (
                <AdminAuthToken
                  employees={employees}
                  setEmployees={setEmployees}
                  currentUser={currentUser}
                  onSwitchPreviewRole={onSwitchPreviewRole}
                  requestConfirm={requestConfirm}
                  showToast={showToast}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Modal Konfirmasi Terpusat untuk Semua Aksi Admin */}
      {confirmState && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4 animate-fade">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden animate-modal">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    confirmState.tone === "danger"
                      ? "bg-red-50 text-red-600"
                      : "bg-amber-50 text-amber-600"
                  }`}
                >
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Konfirmasi Admin
                  </span>
                  <h4 className="font-bold text-sm text-slate-900">
                    {confirmState.title}
                  </h4>
                </div>
              </div>
              <button
                type="button"
                disabled={isConfirmLoading}
                onClick={() => setConfirmState(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {confirmState.message}
              </p>

              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  disabled={isConfirmLoading}
                  onClick={() => setConfirmState(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-stone-50 text-xs font-semibold text-slate-700 transition disabled:opacity-50"
                >
                  {confirmState.cancelLabel || "Batal"}
                </button>
                <button
                  type="button"
                  disabled={isConfirmLoading}
                  onClick={executeConfirm}
                  className={`px-4 py-2.5 rounded-xl text-white text-xs font-semibold transition disabled:opacity-60 ${
                    confirmState.tone === "danger"
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-slate-900 hover:bg-slate-800"
                  }`}
                >
                  {isConfirmLoading
                    ? "Memproses..."
                    : confirmState.confirmLabel || "Ya, Lanjutkan"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
