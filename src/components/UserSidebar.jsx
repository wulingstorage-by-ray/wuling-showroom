import React from "react";
import {
  Home,
  Car,
  Wrench,
  Boxes,
  ShoppingBag,
  Calendar,
  ClipboardList,
  Ticket,
  FileDown,
  MessageCircle,
  Bell,
  LogOut,
  PanelLeftClose,
  UserCircle2,
} from "lucide-react";
import WulingLogo from "./WulingLogo";

export default function UserSidebar({
  activeTab,
  switchTab,
  isSidebarOpen,
  setIsSidebarOpen,
  currentUser,
  unreadRepliesCount = 0,
  userBookingsCount = 0,
  userServiceBookingsCount = 0,
  activeVouchersCount = 0,
  myRequestsCount = 0,
  handleLogout,
}) {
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
          <div className="overflow-y-auto">
            {/* Brand Header Sidebar */}
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <button
                type="button"
                onClick={() => switchTab("beranda")}
                className="text-left cursor-pointer min-w-0"
              >
                <WulingLogo className="h-4.5 w-auto object-contain" />
                <span className="text-[11px] text-slate-500 block mt-1 truncate">
                  Showroom Resmi • Jakarta Timur
                </span>
              </button>

              <button
                type="button"
                onClick={() => setIsSidebarOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 shrink-0"
                title="Sembunyikan Sidebar"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            </div>

            {/* Info Akun Ringkas di Mobile (< md) */}
            <div className="md:hidden mx-3.5 mt-3.5 p-2.5 rounded-xl bg-stone-50 border border-slate-200 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-red-600 text-white flex items-center justify-center shrink-0">
                <UserCircle2 className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1 leading-tight">
                <span className="text-xs font-bold text-slate-900 block truncate">
                  {currentUser?.name || "Customer Wuling"}
                </span>
                <span className="text-[10px] text-slate-500 block truncate">
                  {currentUser?.email || "customer@gmail.com"}
                </span>
              </div>
            </div>

            {/* Daftar Menu Navigasi User */}
            <nav className="p-3.5 space-y-1">
              <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Menu Utama
              </div>

              <button
                type="button"
                onClick={() => switchTab("beranda")}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                  activeTab === "beranda"
                    ? "bg-red-50 text-red-600"
                    : "text-slate-600 hover:bg-stone-100 hover:text-slate-900"
                }`}
              >
                <Home className="w-4 h-4 shrink-0" />
                <span>Beranda</span>
              </button>

              <button
                type="button"
                onClick={() => switchTab("notifikasi")}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                  activeTab === "notifikasi"
                    ? "bg-red-50 text-red-600"
                    : "text-slate-600 hover:bg-stone-100 hover:text-slate-900"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Bell className="w-4 h-4 shrink-0" />
                  <span>Notifikasi</span>
                </span>
                {unreadRepliesCount > 0 && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-600 text-white font-bold">
                    {unreadRepliesCount}
                  </span>
                )}
              </button>

              <div className="pt-2 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Katalog &amp; Gudang
              </div>

              <button
                type="button"
                onClick={() => switchTab("mobil")}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                  activeTab === "mobil"
                    ? "bg-red-50 text-red-600"
                    : "text-slate-600 hover:bg-stone-100 hover:text-slate-900"
                }`}
              >
                <Car className="w-4 h-4 shrink-0" />
                <span>Produk Mobil</span>
              </button>

              <button
                type="button"
                onClick={() => switchTab("sparepart")}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                  activeTab === "sparepart"
                    ? "bg-red-50 text-red-600"
                    : "text-slate-600 hover:bg-stone-100 hover:text-slate-900"
                }`}
              >
                <Wrench className="w-4 h-4 shrink-0" />
                <span>Sparepart</span>
              </button>

              <button
                type="button"
                onClick={() => switchTab("cek-stok")}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                  activeTab === "cek-stok"
                    ? "bg-red-50 text-red-600"
                    : "text-slate-600 hover:bg-stone-100 hover:text-slate-900"
                }`}
              >
                <Boxes className="w-4 h-4 shrink-0" />
                <span>Cek Stok</span>
              </button>

              <div className="pt-2 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Layanan Pelanggan
              </div>

              <button
                type="button"
                onClick={() => switchTab("pengajuan")}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                  activeTab === "pengajuan"
                    ? "bg-red-50 text-red-600"
                    : "text-slate-600 hover:bg-stone-100 hover:text-slate-900"
                }`}
              >
                <span className="flex items-center gap-3">
                  <ShoppingBag className="w-4 h-4 shrink-0" />
                  <span>Pengajuan</span>
                </span>
                {myRequestsCount > 0 && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
                    {myRequestsCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => switchTab("booking-servis")}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                  activeTab === "booking-servis"
                    ? "bg-red-50 text-red-600"
                    : "text-slate-600 hover:bg-stone-100 hover:text-slate-900"
                }`}
              >
                <span className="flex items-center gap-3">
                  <ClipboardList className="w-4 h-4 shrink-0" />
                  <span>Booking Servis</span>
                </span>
                {userServiceBookingsCount > 0 && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
                    {userServiceBookingsCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => switchTab("test-drive")}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                  activeTab === "test-drive"
                    ? "bg-red-50 text-red-600"
                    : "text-slate-600 hover:bg-stone-100 hover:text-slate-900"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 shrink-0" />
                  <span>Test Drive</span>
                </span>
                {userBookingsCount > 0 && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-600 text-white font-bold">
                    {userBookingsCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => switchTab("kupon-voucher")}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                  activeTab === "kupon-voucher"
                    ? "bg-red-50 text-red-600"
                    : "text-slate-600 hover:bg-stone-100 hover:text-slate-900"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Ticket className="w-4 h-4 shrink-0" />
                  <span>Kupon &amp; Voucher</span>
                </span>
                {activeVouchersCount > 0 && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500 text-white font-bold">
                    {activeVouchersCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => switchTab("brosur")}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                  activeTab === "brosur"
                    ? "bg-red-50 text-red-600"
                    : "text-slate-600 hover:bg-stone-100 hover:text-slate-900"
                }`}
              >
                <FileDown className="w-4 h-4 shrink-0" />
                <span>Download Brosur</span>
              </button>

              <button
                type="button"
                onClick={() => switchTab("kontak")}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                  activeTab === "kontak"
                    ? "bg-emerald-50 text-emerald-700"
                    : "text-slate-600 hover:bg-stone-100 hover:text-slate-900"
                }`}
              >
                <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Kontak WA</span>
              </button>
            </nav>
          </div>

          <div className="p-3.5 border-t border-slate-200">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-red-600 text-white text-xs font-semibold flex items-center justify-center gap-2 transition"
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
