import React, { useState } from "react";
import {
  Phone,
  Music2,
  Camera,
  ChevronDown,
  ChevronUp,
  Building2,
  Home,
  LogIn,
  UserPlus,
  LogOut,
  User,
  ArrowRight,
  PanelLeftClose,
  PanelLeftOpen,
  MessageCircle,
} from "lucide-react";
import WulingLogo from "./WulingLogo";

export default function PublicSidebarLayout({
  activePage,
  currentUser,
  navigateTo,
  handleLogout,
  lockViewportDesktop = false,
  headerSubtitle = "Jakarta Timur",
  children,
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true,
  );
  const [isSidebarContactOpen, setIsSidebarContactOpen] = useState(false);

  const handleNav = (page) => {
    setIsSidebarContactOpen(false);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
    navigateTo(page);
  };

  return (
    <div
      className={`${
        lockViewportDesktop
          ? "min-h-screen lg:h-screen lg:overflow-hidden"
          : "min-h-screen"
      } flex bg-stone-50 text-slate-800`}
    >
      {/* Overlay gelap tipis hanya saat sidebar dibuka di layar HP */}
      {isSidebarOpen && (
        <div
          data-print-overlay="true"
          className="fixed inset-0 bg-slate-900/30 backdrop-blur-[1px] z-30 lg:hidden print:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR KIRI SERAGAM UNTUK LANDING PAGES */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen bg-white border-r border-slate-200 flex flex-col justify-between transition-all duration-300 ease-in-out overflow-hidden shrink-0 ${
          isSidebarOpen
            ? "w-72 translate-x-0 opacity-100"
            : "w-0 -translate-x-full lg:translate-x-0 lg:w-0 opacity-0 border-none"
        }`}
      >
        <div className="w-72 h-full flex flex-col justify-between">
          {/* Bagian Atas Sidebar */}
          <div className="p-5 overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <WulingLogo className="h-5 w-auto object-contain" />
                <span className="text-[11px] text-slate-500 block mt-1">
                  Showroom Cabang Jakarta Timur
                </span>
              </div>
              <button
                onClick={() => setIsSidebarOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                title="Tutup Sidebar"
              >
                <PanelLeftClose className="w-5 h-5" />
              </button>
            </div>

            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2 px-2">
              Navigasi
            </p>

            <nav className="space-y-1">
              {/* Welcome */}
              <button
                onClick={() => handleNav("welcome")}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition group ${
                  activePage === "welcome"
                    ? "font-semibold bg-red-50 text-red-700"
                    : "font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Home
                    className={`w-4 h-4 ${
                      activePage === "welcome"
                        ? "text-red-600"
                        : "text-slate-500 group-hover:text-red-600"
                    }`}
                  />
                  <span>Welcome</span>
                </div>
                {activePage !== "welcome" && (
                  <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-slate-400" />
                )}
              </button>

              {/* Profile Cabang */}
              <button
                onClick={() => handleNav("dashboard")}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition group ${
                  activePage === "dashboard"
                    ? "font-semibold bg-red-50 text-red-700"
                    : "font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Building2
                    className={`w-4 h-4 ${
                      activePage === "dashboard"
                        ? "text-red-600"
                        : "text-slate-500 group-hover:text-red-600"
                    }`}
                  />
                  <span>Profile Cabang</span>
                </div>
                {activePage !== "dashboard" && (
                  <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-slate-400" />
                )}
              </button>

              {/* Dropdown Contact Us */}
              <div className="pt-1">
                <button
                  onClick={() => setIsSidebarContactOpen(!isSidebarContactOpen)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
                >
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-slate-500" />
                    <span>Contact Us</span>
                  </div>
                  {isSidebarContactOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  )}
                </button>

                {isSidebarContactOpen && (
                  <div className="mt-1 ml-4 pl-3 border-l-2 border-slate-100 space-y-1 py-1">
                    <a
                      href="https://wa.me/6281288001122?text=Halo%20Wuling%20Showroom%20Kramat%20Jati,%20saya%20ingin%20bertanya%20tentang%20unit%20mobil"
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 transition"
                    >
                      <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>WhatsApp</span>
                    </a>

                    <a
                      href="https://instagram.com/wulingmotorsid"
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-700 transition"
                    >
                      <Camera className="w-4 h-4 text-rose-600 shrink-0" />
                      <span>Instagram</span>
                    </a>

                    <a
                      href="https://www.tiktok.com/@wulingmotorsid"
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
                    >
                      <Music2 className="w-4 h-4 text-slate-800 shrink-0" />
                      <span>TikTok</span>
                    </a>
                  </div>
                )}
              </div>
            </nav>
          </div>

          {/* Bagian Bawah Sidebar: Register & Login */}
          <div className="p-4 border-t border-slate-200 bg-stone-50/70 space-y-2">
            {currentUser ? (
              <>
                <button
                  onClick={() => handleNav("dashboard")}
                  className="w-full py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition"
                >
                  <User className="w-4 h-4" />
                  <span>
                    Buka Panel {currentUser.role === "admin" ? "Admin" : "User"}
                  </span>
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full py-2.5 px-4 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-sm font-semibold flex items-center justify-center gap-2 transition"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => handleNav("login")}
                  className={`w-full py-2.5 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition ${
                    activePage === "login"
                      ? "bg-slate-900 text-white"
                      : "bg-red-600 hover:bg-red-700 text-white"
                  }`}
                >
                  <LogIn className="w-4 h-4" />
                  <span>Login</span>
                </button>
                <button
                  onClick={() => handleNav("register")}
                  className={`w-full py-2.5 px-4 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 transition ${
                    activePage === "register"
                      ? "bg-red-50 border-red-300 text-red-700"
                      : "bg-white border-slate-300 hover:border-slate-400 hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Register</span>
                </button>
              </>
            )}
          </div>
        </div>
      </aside>

      {/* AREA KONTEN UTAMA */}
      <div
        className={`flex-1 flex flex-col min-w-0 ${
          lockViewportDesktop ? "lg:h-screen" : ""
        }`}
      >
        {/* NAVBAR ATAS */}
        <header className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-slate-200 px-5 sm:px-8 py-3 shrink-0 z-20">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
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

              {!isSidebarOpen && (
                <div className="flex items-center gap-2.5">
                  <WulingLogo className="h-5 w-auto object-contain" />
                  <span className="text-[11px] font-medium text-slate-500 hidden sm:inline">
                    {headerSubtitle}
                  </span>
                </div>
              )}
            </div>

            <nav className="flex items-center gap-3 sm:gap-4">
              {currentUser ? (
                <>
                  <button
                    onClick={() => handleNav("dashboard")}
                    className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold transition"
                  >
                    Panel {currentUser.role === "admin" ? "Admin" : "User"}
                  </button>
                  <button
                    onClick={handleLogout}
                    className="text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-900 transition"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => handleNav("register")}
                    className={`text-xs sm:text-sm font-medium transition ${
                      activePage === "register"
                        ? "text-red-600 font-semibold"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Register
                  </button>
                  <button
                    onClick={() => handleNav("login")}
                    className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold transition"
                  >
                    Login
                  </button>
                </>
              )}
            </nav>
          </div>
        </header>

        {children}
      </div>
    </div>
  );
}
