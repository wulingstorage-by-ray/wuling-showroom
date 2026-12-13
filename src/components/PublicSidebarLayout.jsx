import React, { useState, useEffect, useRef } from "react";
import {
  Phone,
  Music2,
  Camera,
  ChevronDown,
  Building2,
  Home,
  LogIn,
  UserPlus,
  LogOut,
  User,
  MessageCircle,
} from "lucide-react";
import WulingLogo from "./WulingLogo";

export default function PublicSidebarLayout({
  activePage,
  currentUser,
  navigateTo,
  handleLogout,
  lockViewportDesktop = false,
  headerSubtitle = "Showroom Cabang Jakarta Timur",
  children,
}) {
  const [isContactOpen, setIsContactOpen] = useState(false);
  const contactDropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        contactDropdownRef.current &&
        !contactDropdownRef.current.contains(event.target)
      ) {
        setIsContactOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleNav = (page) => {
    setIsContactOpen(false);
    navigateTo(page);
  };

  const subtitleText =
    headerSubtitle === "Jakarta Timur"
      ? "Showroom Cabang Jakarta Timur"
      : headerSubtitle;

  return (
    <div
      className={`${
        lockViewportDesktop
          ? "min-h-screen lg:h-screen lg:overflow-hidden"
          : "min-h-screen"
      } flex flex-col bg-stone-50 text-slate-800`}
    >
      {/* NAVBAR ATAS RESPONSIF (PENGGANTI SIDEBAR) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shrink-0 print:hidden">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 lg:px-8 py-2.5 sm:py-3 space-y-2.5 lg:space-y-0 lg:flex lg:items-center lg:justify-between lg:gap-4">
          {/* Baris Atas Mobile / Kiri Desktop: Brand + Tombol Auth Mobile */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => handleNav("welcome")}
              className="text-left cursor-pointer min-w-0"
            >
              <WulingLogo className="h-4 sm:h-5 w-auto object-contain" />
              <span className="text-[10px] sm:text-[11px] text-slate-500 block mt-0.5 truncate">
                {subtitleText}
              </span>
            </button>

            {/* Tombol Auth di Kanan Atas (Khusus Mobile & Tablet < lg) */}
            <div className="flex lg:hidden items-center gap-1.5 shrink-0">
              {currentUser ? (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      handleNav(currentUser.role === "admin" ? "admin" : "user")
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 transition"
                  >
                    <User className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Panel {currentUser.role === "admin" ? "Admin" : "User"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 transition"
                  >
                    <LogOut className="w-3.5 h-3.5 shrink-0" />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => handleNav("register")}
                    className={`px-2.5 py-1.5 rounded-lg border text-[11px] sm:text-xs font-semibold transition ${
                      activePage === "register"
                        ? "bg-red-50 border-red-300 text-red-700"
                        : "bg-white border-slate-200 hover:bg-stone-50 text-slate-700"
                    }`}
                  >
                    Register
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav("login")}
                    className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 transition"
                  >
                    <LogIn className="w-3.5 h-3.5 shrink-0" />
                    <span>Login</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Menu Navigasi Tengah (Welcome, Profile Cabang, Contact Us) */}
          <nav className="w-full lg:w-auto grid grid-cols-3 lg:flex items-center gap-1 bg-stone-100 p-1 rounded-xl border border-slate-200/80">
            <button
              type="button"
              onClick={() => handleNav("welcome")}
              className={`min-h-[34px] sm:min-h-[36px] px-2 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold inline-flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap transition ${
                activePage === "welcome"
                  ? "bg-white text-red-600 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Home className="w-3.5 h-3.5 shrink-0" />
              <span>Welcome</span>
            </button>

            <button
              type="button"
              onClick={() => handleNav("dashboard")}
              className={`min-h-[34px] sm:min-h-[36px] px-1.5 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold inline-flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap transition ${
                activePage === "dashboard"
                  ? "bg-white text-red-600 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Building2 className="w-3.5 h-3.5 shrink-0" />
              <span>Profile Cabang</span>
            </button>

            {/* Dropdown Contact Us */}
            <div className="relative" ref={contactDropdownRef}>
              <button
                type="button"
                onClick={() => setIsContactOpen((prev) => !prev)}
                className={`w-full min-h-[34px] sm:min-h-[36px] px-2 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold inline-flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap transition ${
                  isContactOpen
                    ? "bg-white text-red-600 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Phone className="w-3.5 h-3.5 shrink-0" />
                <span>Contact Us</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                    isContactOpen ? "rotate-180 text-red-600" : "text-slate-400"
                  }`}
                />
              </button>

              {isContactOpen && (
                <div className="absolute right-0 lg:left-0 lg:right-auto top-full mt-1.5 w-48 bg-white rounded-xl border border-slate-200 shadow-lg p-1.5 z-50 space-y-0.5 animate-enter">
                  <a
                    href="https://wa.me/6281288001122?text=Halo%20Wuling%20Showroom%20Kramat%20Jati,%20saya%20ingin%20bertanya%20tentang%20unit%20mobil"
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setIsContactOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 transition"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>WhatsApp Resmi</span>
                  </a>

                  <a
                    href="https://instagram.com/wulingmotorsid"
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setIsContactOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-700 transition"
                  >
                    <Camera className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>Instagram</span>
                  </a>

                  <a
                    href="https://www.tiktok.com/@wulingmotorsid"
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setIsContactOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-stone-100 hover:text-slate-900 transition"
                  >
                    <Music2 className="w-4 h-4 text-slate-800 shrink-0" />
                    <span>TikTok</span>
                  </a>
                </div>
              )}
            </div>
          </nav>

          {/* Tombol Auth Kanan Atas (Desktop >= lg) */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            {currentUser ? (
              <>
                <button
                  type="button"
                  onClick={() =>
                    handleNav(currentUser.role === "admin" ? "admin" : "user")
                  }
                  className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>
                    Buka Panel {currentUser.role === "admin" ? "Admin" : "User"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleNav("register")}
                  className={`px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition ${
                    activePage === "register"
                      ? "bg-red-50 border-red-300 text-red-700"
                      : "bg-white border-slate-200 hover:bg-stone-50 text-slate-700"
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Register</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleNav("login")}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Login</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* AREA KONTEN UTAMA */}
      <div
        className={`flex-1 flex flex-col min-w-0 ${
          lockViewportDesktop ? "lg:overflow-hidden" : ""
        }`}
      >
        {children}
      </div>
    </div>
  );
}
