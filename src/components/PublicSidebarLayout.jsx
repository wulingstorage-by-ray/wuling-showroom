import React, { useState, useEffect, useRef } from "react";
import {
  ChevronDown,
  LogOut,
  MessageCircle,
  Camera,
  Music2,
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

  return (
    <div
      className={`${
        lockViewportDesktop
          ? "min-h-screen lg:h-screen lg:overflow-hidden"
          : "min-h-screen"
      } flex flex-col wuling-shell-bg text-[#16171a]`}
    >
      {/* Top Studio Bar: Floating white pill navigation, restrained matte charcoal */}
      <header className="sticky top-0 z-30 bg-[#141517]/92 text-white backdrop-blur-xl border-b border-white/10 shrink-0 print:hidden">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-8 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 lg:gap-6">
          {/* Brand + Mobile Auth */}
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => handleNav("welcome")}
              className="flex items-center gap-3 text-left cursor-pointer min-w-0"
            >
              <div className="px-2.5 py-1 rounded-full bg-white flex items-center shrink-0">
                <WulingLogo className="h-3.5 w-auto object-contain" />
              </div>
              <span className="hidden sm:inline text-xs font-medium text-white/70 truncate">
                {headerSubtitle}
              </span>
            </button>

            <div className="flex lg:hidden items-center gap-2 shrink-0">
              {currentUser ? (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      handleNav(currentUser.role === "admin" ? "admin" : "user")
                    }
                    className="px-3.5 py-1.5 rounded-full bg-white text-[#141517] text-xs font-semibold transition hover:bg-white/90"
                  >
                    Panel {currentUser.role === "admin" ? "Admin" : "User"}
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
                    aria-label="Logout"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => handleNav("register")}
                    className="px-3 py-1.5 rounded-full text-xs font-medium text-white/80 hover:text-white transition"
                  >
                    Register
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav("login")}
                    className="px-4 py-1.5 rounded-full bg-white text-[#141517] text-xs font-semibold transition hover:bg-white/90"
                  >
                    Login
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Center Pill Tabs (Mirrors Ferrari Configurator top tabs) */}
          <nav className="w-full lg:w-auto flex items-center justify-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => handleNav("welcome")}
              className={`px-4 sm:px-5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${
                activePage === "welcome"
                  ? "bg-white text-[#141517] font-semibold"
                  : "text-white/75 hover:text-white hover:bg-white/10"
              }`}
            >
              Showroom
            </button>

            <button
              type="button"
              onClick={() => handleNav("dashboard")}
              className={`px-4 sm:px-5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${
                activePage === "dashboard"
                  ? "bg-white text-[#141517] font-semibold"
                  : "text-white/75 hover:text-white hover:bg-white/10"
              }`}
            >
              Profile Cabang
            </button>

            <div className="relative" ref={contactDropdownRef}>
              <button
                type="button"
                onClick={() => setIsContactOpen((prev) => !prev)}
                className={`px-4 sm:px-5 py-1.5 rounded-full text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap transition ${
                  isContactOpen
                    ? "bg-white/15 text-white"
                    : "text-white/75 hover:text-white hover:bg-white/10"
                }`}
              >
                <span>Contact Us</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    isContactOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isContactOpen && (
                <div className="absolute right-0 lg:left-1/2 lg:-translate-x-1/2 top-full mt-2.5 w-48 bg-[#1d1f23] rounded-2xl border border-white/15 shadow-2xl p-1.5 z-50 space-y-0.5 animate-fade">
                  <a
                    href="https://wa.me/6281288001122?text=Halo%20Wuling%20Showroom%20Kramat%20Jati,%20saya%20ingin%20bertanya%20tentang%20unit%20mobil"
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setIsContactOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-white/85 hover:bg-white/10 hover:text-white transition"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>WhatsApp Resmi</span>
                  </a>

                  <a
                    href="https://instagram.com/wulingmotorsid"
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setIsContactOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-white/85 hover:bg-white/10 hover:text-white transition"
                  >
                    <Camera className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>Instagram</span>
                  </a>

                  <a
                    href="https://www.tiktok.com/@wulingmotorsid"
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setIsContactOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-white/85 hover:bg-white/10 hover:text-white transition"
                  >
                    <Music2 className="w-4 h-4 text-white/80 shrink-0" />
                    <span>TikTok</span>
                  </a>
                </div>
              )}
            </div>
          </nav>

          {/* Desktop Auth Actions */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            {currentUser ? (
              <>
                <button
                  type="button"
                  onClick={() =>
                    handleNav(currentUser.role === "admin" ? "admin" : "user")
                  }
                  className="px-4 py-1.5 rounded-full bg-white text-[#141517] hover:bg-white/90 text-xs font-semibold transition"
                >
                  Panel {currentUser.role === "admin" ? "Admin" : "User"}
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleNav("register")}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition ${
                    activePage === "register"
                      ? "bg-white/15 text-white"
                      : "text-white/75 hover:text-white hover:bg-white/10"
                  }`}
                >
                  Register
                </button>
                <button
                  type="button"
                  onClick={() => handleNav("login")}
                  className="px-4 py-1.5 rounded-full bg-white text-[#141517] hover:bg-white/90 text-xs font-semibold transition"
                >
                  Login
                </button>
              </>
            )}
          </div>
        </div>
      </header>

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
