import React, { useState } from "react";
import {
  LayoutDashboard,
  Boxes,
  Car,
  Wrench,
  Bell,
  FileBarChart2,
  Phone,
  FileText,
  ClipboardList,
  Ticket,
  LogOut,
  ChevronDown,
  ChevronRight,
  PanelLeftClose,
} from "lucide-react";
import WulingLogo from "../WulingLogo";

export default function AdminSidebar({
  adminTab,
  switchAdminTab,
  isSidebarOpen,
  setIsSidebarOpen,
  totalCarUnits,
  totalSparepartUnits,
  unreadNotifCount,
  pendingServiceCount = 0,
  vouchersCount = 0,
  handleLogout,
}) {
  const [isStokMenuOpen, setIsStokMenuOpen] = useState(true);

  return (
    <>
      {isSidebarOpen && (
        <div
          data-print-overlay="true"
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-slate-900/30 backdrop-blur-xs lg:hidden print:hidden"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen bg-white border-r border-slate-200 flex flex-col justify-between transition-all duration-300 shrink-0 overflow-hidden print:hidden ${
          isSidebarOpen
            ? "w-64 translate-x-0"
            : "w-0 -translate-x-full lg:translate-x-0 lg:w-0 border-r-0"
        }`}
      >
        <div className="w-64 flex flex-col h-full justify-between">
          <div>
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <WulingLogo className="h-4.5 w-auto object-contain" />
                <span className="text-[11px] text-slate-500 block mt-1">
                  Admin Panel • Jakarta Timur
                </span>
              </div>

              <button
                onClick={() => setIsSidebarOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                title="Sembunyikan Sidebar"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            </div>

            <nav className="p-3.5 space-y-1.5">
              <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Menu Pengelolaan
              </div>

              <button
                onClick={() => switchAdminTab("dashboard")}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                  adminTab === "dashboard"
                    ? "bg-red-50 text-red-600"
                    : "text-slate-600 hover:bg-stone-100 hover:text-slate-900"
                }`}
              >
                <LayoutDashboard className="w-4 h-4 shrink-0" />
                <span>Dashboard Utama</span>
              </button>

              {/* Notifikasi Permintaan Barang */}
              <button
                onClick={() => switchAdminTab("notifikasi")}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                  adminTab === "notifikasi"
                    ? "bg-red-50 text-red-600"
                    : "text-slate-600 hover:bg-stone-100 hover:text-slate-900"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Bell className="w-4 h-4 shrink-0" />
                  <span>Notifikasi</span>
                </span>
                {unreadNotifCount > 0 && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-600 text-white font-bold">
                    {unreadNotifCount}
                  </span>
                )}
              </button>

              {/* Dropdown Stok */}
              <div className="space-y-1">
                <button
                  onClick={() => setIsStokMenuOpen(!isStokMenuOpen)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                    adminTab === "stok-mobil" || adminTab === "stok-sparepart"
                      ? "text-slate-900 bg-stone-100"
                      : "text-slate-600 hover:bg-stone-100 hover:text-slate-900"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Boxes className="w-4 h-4 shrink-0" />
                    <span>Stok</span>
                  </span>
                  {isStokMenuOpen ? (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  )}
                </button>

                {isStokMenuOpen && (
                  <div className="pl-4 space-y-1 border-l border-slate-200 ml-5">
                    <button
                      onClick={() => switchAdminTab("stok-mobil")}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition ${
                        adminTab === "stok-mobil"
                          ? "bg-red-50 text-red-600 font-semibold"
                          : "text-slate-600 hover:bg-stone-100 hover:text-slate-900"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Car className="w-3.5 h-3.5" />
                        <span>Stok Mobil</span>
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                        {totalCarUnits}
                      </span>
                    </button>

                    <button
                      onClick={() => switchAdminTab("stok-sparepart")}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition ${
                        adminTab === "stok-sparepart"
                          ? "bg-red-50 text-red-600 font-semibold"
                          : "text-slate-600 hover:bg-stone-100 hover:text-slate-900"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Wrench className="w-3.5 h-3.5" />
                        <span>Stok Sparepart</span>
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                        {totalSparepartUnits}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {/* Laporan Gudang & Grafik */}
              <button
                onClick={() => switchAdminTab("laporan")}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                  adminTab === "laporan"
                    ? "bg-red-50 text-red-600"
                    : "text-slate-600 hover:bg-stone-100 hover:text-slate-900"
                }`}
              >
                <FileBarChart2 className="w-4 h-4 shrink-0" />
                <span>Laporan Gudang</span>
              </button>

              {/* Booking Servis */}
              <button
                onClick={() => switchAdminTab("booking-servis")}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                  adminTab === "booking-servis"
                    ? "bg-red-50 text-red-600"
                    : "text-slate-600 hover:bg-stone-100 hover:text-slate-900"
                }`}
              >
                <span className="flex items-center gap-3">
                  <ClipboardList className="w-4 h-4 shrink-0" />
                  <span>Booking Servis</span>
                </span>
                {pendingServiceCount > 0 && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500 text-white font-bold">
                    {pendingServiceCount}
                  </span>
                )}
              </button>

              {/* Kupon & Voucher */}
              <button
                onClick={() => switchAdminTab("kupon-voucher")}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                  adminTab === "kupon-voucher"
                    ? "bg-red-50 text-red-600"
                    : "text-slate-600 hover:bg-stone-100 hover:text-slate-900"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Ticket className="w-4 h-4 shrink-0" />
                  <span>Kupon &amp; Voucher</span>
                </span>
                {vouchersCount > 0 && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                    {vouchersCount}
                  </span>
                )}
              </button>

              {/* Info Contact */}
              <button
                onClick={() => switchAdminTab("info-contact")}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                  adminTab === "info-contact"
                    ? "bg-red-50 text-red-600"
                    : "text-slate-600 hover:bg-stone-100 hover:text-slate-900"
                }`}
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span>Info Contact</span>
              </button>

              {/* Update Brosur */}
              <button
                onClick={() => switchAdminTab("update-brosur")}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                  adminTab === "update-brosur"
                    ? "bg-red-50 text-red-600"
                    : "text-slate-600 hover:bg-stone-100 hover:text-slate-900"
                }`}
              >
                <FileText className="w-4 h-4 shrink-0" />
                <span>Update Brosur</span>
              </button>
            </nav>
          </div>

          <div className="p-3.5 border-t border-slate-200">
            <button
              onClick={handleLogout}
              className="w-full py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-2 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
