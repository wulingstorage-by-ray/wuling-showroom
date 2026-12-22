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
      } flex flex-col wuling-shell-bg text-[#16171a] overflow-x-clip`}
    >
      {/* Top Studio Bar: Mobile-friendly >= 40-44px touch targets */}
      <header className="sticky top-0 z-30 bg-[#141517]/95 text-white backdrop-blur-xl border-b border-white/10 shrink-0 print:hidden">
        <div className="max-w-[1400px] mx-auto px-3.5 sm:px-8 py-2.5 sm:py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2 lg:gap-6">
          {/* Brand + Mobile Auth */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => handleNav("welcome")}
              className="min-h-[40px] flex items-center gap-2.5 text-left cursor-pointer min-w-0"
            >
              <div className="px-3 py-1.5 rounded-full bg-white flex items-center shrink-0">
                <WulingLogo className="h-3.5 w-auto object-contain" />
              </div>
              <span className="hidden sm:inline text-xs font-medium text-white/70 truncate">
                {headerSubtitle}
              </span>
            </button>

            <div className="flex lg:hidden items-center gap-1.5 shrink-0">
              {currentUser ? (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      handleNav(currentUser.role === "admin" ? "admin" : "user")
                    }
                    className="min-h-[40px] px-4 py-2 rounded-full bg-white text-[#141517] text-xs font-semibold transition hover:bg-white/90"
                  >
                    Panel {currentUser.role === "admin" ? "Admin" : "User"}
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition"
                    aria-label="Logout"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => handleNav("register")}
                    className="min-h-[40px] px-3.5 py-2 rounded-full text-xs font-medium text-white/85 hover:text-white hover:bg-white/10 transition"
                  >
                    Register
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav("login")}
                    className="min-h-[40px] px-4 py-2 rounded-full bg-white text-[#141517] text-xs font-semibold transition hover:bg-white/90"
                  >
                    Login
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Center Pill Tabs */}
          <nav className="w-full lg:w-auto grid grid-cols-3 lg:flex items-center justify-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => handleNav("welcome")}
              className={`min-h-[40px] px-2.5 sm:px-5 py-2 rounded-full text-xs font-medium whitespace-nowrap text-center transition ${
                activePage === "welcome"
                  ? "bg-white text-[#141517] font-semibold"
                  : "text-white/80 hover:text-white hover:bg-white/10"
              }`}
            >
              Showroom
            </button>

            <button
              type="button"
              onClick={() => handleNav("dashboard")}
              className={`min-h-[40px] px-2 sm:px-5 py-2 rounded-full text-xs font-medium whitespace-nowrap text-center transition ${
                activePage === "dashboard"
                  ? "bg-white text-[#141517] font-semibold"
                  : "text-white/80 hover:text-white hover:bg-white/10"
              }`}
            >
              Profile Cabang
            </button>

            <div className="relative" ref={contactDropdownRef}>
              <button
                type="button"
                onClick={() => setIsContactOpen((prev) => !prev)}
                className={`w-full min-h-[40px] px-2 sm:px-5 py-2 rounded-full text-xs font-medium inline-flex items-center justify-center gap-1 whitespace-nowrap transition ${
                  isContactOpen
                    ? "bg-white/15 text-white"
                    : "text-white/80 hover:text-white hover:bg-white/10"
                }`}
              >
                <span>Contact Us</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                    isContactOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isContactOpen && (
                <div className="absolute right-0 lg:left-1/2 lg:-translate-x-1/2 top-full mt-2 w-52 bg-[#1d1f23] rounded-2xl border border-white/15 shadow-2xl p-1.5 z-50 space-y-1 animate-fade">
                  <a
                    href="https://wa.me/6281288001122?text=Halo%20Wuling%20Showroom%20Kramat%20Jati,%20saya%20ingin%20bertanya%20tentang%20unit%20mobil"
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setIsContactOpen(false)}
                    className="min-h-[44px] flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-medium text-white/90 hover:bg-white/10 hover:text-white transition"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>WhatsApp Resmi</span>
                  </a>

                  <a
                    href="https://instagram.com/wulingmotorsid"
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setIsContactOpen(false)}
                    className="min-h-[44px] flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-medium text-white/90 hover:bg-white/10 hover:text-white transition"
                  >
                    <Camera className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>Instagram</span>
                  </a>

                  <a
                    href="https://www.tiktok.com/@wulingmotorsid"
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setIsContactOpen(false)}
                    className="min-h-[44px] flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-medium text-white/90 hover:bg-white/10 hover:text-white transition"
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
                  className="min-h-[38px] px-4 py-1.5 rounded-full bg-white text-[#141517] hover:bg-white/90 text-xs font-semibold transition"
                >
                  Panel {currentUser.role === "admin" ? "Admin" : "User"}
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleNav("register")}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-medium transition ${
                    activePage === "register"
                      ? "bg-white/15 text-white"
                      : "text-white/80 hover:text-white hover:bg-white/10"
                  }`}
                >
                  Register
                </button>
                <button
                  type="button"
                  onClick={() => handleNav("login")}
                  className="min-h-[38px] px-4 py-1.5 rounded-full bg-white text-[#141517] hover:bg-white/90 text-xs font-semibold transition"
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
