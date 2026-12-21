import React from "react";
import {
  LayoutDashboard,
  Car,
  Bell,
  Phone,
  FileText,
  ClipboardList,
  Ticket,
  LogOut,
  PanelLeftClose,
} from "lucide-react";
import WulingLogo from "../WulingLogo";

export default function AdminSidebar({
  adminTab,
  switchAdminTab,
  isSidebarOpen,
  setIsSidebarOpen,
  totalCarUnits,
  unreadNotifCount,
  pendingServiceCount = 0,
  vouchersCount = 0,
  handleLogout,
}) {
  return (
    <>
      {isSidebarOpen && (
        <div
          data-print-overlay="true"
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-xs lg:hidden print:hidden"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen bg-[#0f131a] text-slate-200 border-r border-slate-800/90 flex flex-col justify-between transition-all duration-300 shrink-0 overflow-hidden print:hidden ${
          isSidebarOpen
            ? "w-64 translate-x-0"
            : "w-0 -translate-x-full lg:translate-x-0 lg:w-0 border-r-0"
        }`}
      >
        <div className="w-64 flex flex-col h-full justify-between">
          <div className="overflow-y-auto">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-[#141923]">
              <div>
                <div className="inline-flex items-center px-2.5 py-1 rounded-lg bg-white/95 shadow-xs">
                  <WulingLogo className="h-4 w-auto object-contain" />
                </div>
                <span className="text-[11px] text-slate-400 block mt-1.5">
                  Admin Panel • Jakarta Timur
                </span>
              </div>

              <button
                onClick={() => setIsSidebarOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-white/10 hover:text-white"
                title="Sembunyikan Sidebar"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            </div>

            <nav className="p-3.5 space-y-1.5">
              <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Menu Pengelolaan
              </div>

              <button
                onClick={() => switchAdminTab("dashboard")}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                  adminTab === "dashboard"
                    ? "bg-red-600 text-white shadow-sm shadow-red-900/40"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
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
                    ? "bg-red-600 text-white shadow-sm shadow-red-900/40"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Bell className="w-4 h-4 shrink-0" />
                  <span>Notifikasi</span>
                </span>
                {unreadNotifCount > 0 && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-500 text-white font-bold">
                    {unreadNotifCount}
                  </span>
                )}
              </button>

              {/* Stok Mobil (Langsung tanpa Stok Sparepart) */}
              <button
                onClick={() => switchAdminTab("stok-mobil")}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                  adminTab === "stok-mobil"
                    ? "bg-red-600 text-white shadow-sm shadow-red-900/40"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Car className="w-4 h-4 shrink-0" />
                  <span>Stok Mobil</span>
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-white/15 text-slate-200 font-semibold">
                  {totalCarUnits}
                </span>
              </button>

              {/* Booking Servis */}
              <button
                onClick={() => switchAdminTab("booking-servis")}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                  adminTab === "booking-servis"
                    ? "bg-red-600 text-white shadow-sm shadow-red-900/40"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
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
                    ? "bg-red-600 text-white shadow-sm shadow-red-900/40"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Ticket className="w-4 h-4 shrink-0" />
                  <span>Kupon &amp; Voucher</span>
                </span>
                {vouchersCount > 0 && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/15 text-slate-200 font-semibold">
                    {vouchersCount}
                  </span>
                )}
              </button>

              {/* Info Contact */}
              <button
                onClick={() => switchAdminTab("info-contact")}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                  adminTab === "info-contact"
                    ? "bg-red-600 text-white shadow-sm shadow-red-900/40"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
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
                    ? "bg-red-600 text-white shadow-sm shadow-red-900/40"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <FileText className="w-4 h-4 shrink-0" />
                <span>Update Brosur</span>
              </button>
            </nav>
          </div>

          <div className="p-3.5 border-t border-slate-800 bg-[#141923]">
            <button
              onClick={handleLogout}
              className="w-full py-2.5 px-3 rounded-xl bg-white/10 hover:bg-red-600 text-white text-xs font-semibold flex items-center justify-center gap-2 transition"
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
