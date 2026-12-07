import React, { useState, useEffect } from "react";
import {
  PanelLeftClose,
  PanelLeftOpen,
  UserCircle2,
  LogOut,
  Bell,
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
  showToast,
}) {
  const [adminTab, setAdminTab] = useState("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [spareparts, setSpareparts] = useState(INITIAL_SPAREPARTS);
  const [employees, setEmployees] = useState(INITIAL_EMPLOYEES);
  const [requests, setRequests] = useState([]);
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    const fetchAdminTables = async () => {
      try {
        const { data: partsData } = await supabase
          .from("spareparts")
          .select("*")
          .order("id", { ascending: false });
        if (partsData) setSpareparts(partsData);

        const { data: empData } = await supabase
          .from("employees")
          .select("*")
          .order("id", { ascending: false });
        if (empData) setEmployees(empData);

        const { data: reqData } = await supabase
          .from("item_requests")
          .select("*")
          .order("id", { ascending: false });
        if (reqData) setRequests(reqData);

        const { data: trxData } = await supabase
          .from("stock_transactions")
          .select("*")
          .order("id", { ascending: false });
        if (trxData) setTransactions(trxData);
      } catch (err) {
        console.error("Gagal mengambil data admin:", err);
      }
    };

    fetchAdminTables();
  }, []);

  const handleUpdateCar = async (updatedCar) => {
    const payload = {
      name: updatedCar.name,
      category: updatedCar.category,
      price: Number(updatedCar.price),
      range_or_engine: updatedCar.range_or_engine,
      transmission: updatedCar.transmission,
      seats: updatedCar.seats,
      stock: Number(updatedCar.stock),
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

  // Admin membalas permintaan barang Customer (Disetujui / Ditolak + Catatan)
  const handleReplyRequest = async (req, decision, replyNote) => {
    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from("item_requests")
        .update({
          status: decision,
          admin_reply: replyNote,
          admin_read: true,
          customer_read: false, // Memicu notif baru di sisi Customer
        })
        .eq("id", req.id);

      if (error) {
        showToast("Gagal membalas permintaan: " + error.message, "error");
        return;
      }
    }

    // Jika disetujui, otomatis kurangi stok & catat ke Laporan Barang Keluar
    if (decision === "Disetujui") {
      if (req.item_type === "Mobil") {
        const targetCar = cars.find((c) => c.name === req.item_name);
        if (targetCar) {
          const newStock = Math.max(
            0,
            Number(targetCar.stock) - Number(req.quantity),
          );
          if (isSupabaseConfigured) {
            await supabase
              .from("cars")
              .update({ stock: newStock })
              .eq("id", targetCar.id);
          }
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
        if (targetPart) {
          const newStock = Math.max(
            0,
            Number(targetPart.stock) - Number(req.quantity),
          );
          if (isSupabaseConfigured) {
            await supabase
              .from("spareparts")
              .update({ stock: newStock })
              .eq("id", targetPart.id);
          }
          setSpareparts(
            spareparts.map((p) =>
              p.id === targetPart.id ? { ...p, stock: newStock } : p,
            ),
          );
        }
      }

      const newTrx = {
        id: Date.now(),
        item_type: req.item_type,
        item_code: req.item_code || "-",
        item_name: req.item_name,
        transaction_type: "Keluar",
        quantity: Number(req.quantity),
        note: `Order disetujui untuk ${req.customer_name}`,
        created_at: new Date().toISOString(),
      };

      if (isSupabaseConfigured) {
        await supabase.from("stock_transactions").insert([
          {
            item_type: newTrx.item_type,
            item_code: newTrx.item_code,
            item_name: newTrx.item_name,
            transaction_type: "Keluar",
            quantity: newTrx.quantity,
            note: newTrx.note,
          },
        ]);
      }
      setTransactions([newTrx, ...transactions]);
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
        handleLogout={handleLogout}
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
                onClick={handleLogout}
                className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-red-600 text-white text-xs font-semibold flex items-center gap-1.5 transition"
                title="Keluar dari akun Admin"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-8 space-y-8">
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
              handleUpdateBookingStatus={handleUpdateBookingStatus}
            />
          )}

          {adminTab === "notifikasi" && (
            <AdminNotifikasi
              requests={requests}
              onReplyRequest={handleReplyRequest}
              onMarkAdminRead={handleMarkAdminRead}
            />
          )}

          {adminTab === "stok-mobil" && (
            <AdminStokMobil
              cars={cars}
              carCategories={carCategories}
              newCarForm={newCarForm}
              setNewCarForm={setNewCarForm}
              handleAddCar={handleAddCar}
              handleDeleteCar={handleDeleteCar}
              onUpdateCarStock={onUpdateCarStock}
              onUpdateCar={handleUpdateCar}
            />
          )}

          {adminTab === "stok-sparepart" && (
            <AdminStokSparepart
              spareparts={spareparts}
              setSpareparts={setSpareparts}
              partCategories={partCategories}
              showToast={showToast}
            />
          )}

          {adminTab === "laporan" && (
            <AdminLaporan
              cars={cars}
              spareparts={spareparts}
              transactions={transactions}
            />
          )}

          {adminTab === "karyawan" && (
            <AdminKaryawan
              employees={employees}
              setEmployees={setEmployees}
              showToast={showToast}
            />
          )}

          {adminTab === "auth-token" && (
            <AdminAuthToken
              employees={employees}
              setEmployees={setEmployees}
              currentUser={currentUser}
              onSwitchPreviewRole={onSwitchPreviewRole}
              showToast={showToast}
            />
          )}
        </main>
      </div>
    </div>
  );
}
