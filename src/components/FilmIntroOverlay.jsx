import React, { useEffect, useState } from "react";
import { Volume2, VolumeX, ArrowRight } from "lucide-react";
import WulingLogo from "./WulingLogo";
import { WULING_PRODUCT_VIDEOS } from "./ProductVideoShowcase";

const INTRO_DURATION_SECONDS = 5;

export default function FilmIntroOverlay({ onFinish }) {
  const [secondsLeft, setSecondsLeft] = useState(INTRO_DURATION_SECONDS);
  const [isMuted, setIsMuted] = useState(true);
  const [isExiting, setIsExiting] = useState(false);

  const featuredFilm = WULING_PRODUCT_VIDEOS[0]; // Wuling Cloud EV Official Film

  const triggerExit = () => {
    if (isExiting) return;
    setIsExiting(true);
    setTimeout(() => {
      onFinish?.();
    }, 450);
  };

  useEffect(() => {
    // Lock scroll while full-screen intro plays
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  useEffect(() => {
    if (isExiting) return;
    if (secondsLeft <= 0) {
      triggerExit();
      return;
    }
    const timer = setTimeout(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, isExiting]);

  const progressPercent = Math.min(
    100,
    Math.round(
      ((INTRO_DURATION_SECONDS - secondsLeft) / INTRO_DURATION_SECONDS) * 100,
    ),
  );

  const embedUrl = `https://www.youtube.com/embed/${featuredFilm.youtubeId}?autoplay=1&mute=${
    isMuted ? 1 : 0
  }&controls=0&rel=0&modestbranding=1&playsinline=1&loop=1&playlist=${featuredFilm.youtubeId}&showinfo=0`;

  return (
    <div
      className={`fixed inset-0 z-[130] h-[100dvh] w-full bg-[#0a0b0d] text-white flex flex-col justify-between overflow-hidden transition-opacity duration-500 ${
        isExiting ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Background Video: Full-bleed on desktop, crisp centered 16:9 + atmospheric poster on mobile */}
      <div className="absolute inset-0 pointer-events-none">
        <img
          src={featuredFilm.poster}
          alt={featuredFilm.modelName}
          className="w-full h-full object-cover opacity-35 blur-xs scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/45 to-black/90" />
      </div>

      {/* Desktop Full-Bleed YouTube Background (>= md) */}
      <div className="hidden md:block absolute inset-0 overflow-hidden bg-black">
        <iframe
          key={`intro-desk-${isMuted ? "m" : "u"}`}
          src={embedUrl}
          title={featuredFilm.youtubeTitle}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[115vw] h-[64.6875vw] min-h-[115vh] min-w-[204.44vh] border-0 pointer-events-none"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/20 to-black/85 pointer-events-none" />
      </div>

      {/* Top Bar: Brand + Sound Toggle + Skip */}
      <div className="relative z-20 px-4 sm:px-8 pt-4 sm:pt-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="px-3 py-1.5 rounded-full bg-white flex items-center shrink-0">
            <WulingLogo className="h-3.5 w-auto object-contain" />
          </div>
          <span className="hidden sm:inline text-xs font-medium text-white/75 truncate">
            Showroom Jakarta Timur
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsMuted((prev) => !prev)}
            className="min-h-[40px] px-3.5 py-2 rounded-full studio-glass text-white text-xs font-medium inline-flex items-center gap-1.5 transition hover:bg-white/20"
            aria-label={isMuted ? "Aktifkan suara" : "Bisukan suara"}
          >
            {isMuted ? (
              <>
                <VolumeX className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Suara</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Bisukan</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={triggerExit}
            className="min-h-[40px] px-4 py-2 rounded-full bg-white text-[#141517] hover:bg-white/90 text-xs font-semibold inline-flex items-center gap-1.5 transition"
          >
            <span>Masuk Showroom</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>
      </div>

      {/* Mobile Dedicated 16:9 Cinema Frame (< md) — never cropped or stretched! */}
      <div className="md:hidden relative z-20 px-4 my-auto space-y-4">
        <div className="space-y-1 text-center">
          <h1 className="font-display text-2xl font-semibold tracking-tight text-white">
            {featuredFilm.modelName}
          </h1>
          <p className="text-xs text-white/75">
            {featuredFilm.tagline} | {featuredFilm.range}
          </p>
        </div>

        <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black border border-white/15 shadow-2xl">
          <iframe
            key={`intro-mob-${isMuted ? "m" : "u"}`}
            src={embedUrl}
            title={featuredFilm.youtubeTitle}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>

      {/* Bottom Cinematic Caption & Auto-Reveal Progress Bar */}
      <div className="relative z-20 px-4 sm:px-8 pb-6 sm:pb-8 space-y-3.5 max-w-[1400px] w-full mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div className="hidden md:block space-y-1">
            <h1 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-white">
              {featuredFilm.modelName}
            </h1>
            <p className="text-sm text-white/75">
              {featuredFilm.tagline} | {featuredFilm.range} |{" "}
              {featuredFilm.highlight}
            </p>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 text-xs text-white/80">
            <span>
              Membuka menu showroom dalam{" "}
              <strong className="text-white tabular-nums">
                {Math.max(0, secondsLeft)}
              </strong>{" "}
              detik
            </span>
          </div>
        </div>

        {/* Thin Editorial Progress Bar */}
        <div className="w-full h-1 rounded-full bg-white/15 overflow-hidden">
          <div
            className="h-full bg-white rounded-full transition-all duration-1000 ease-linear"
            style={{ width: `${Math.max(12, progressPercent)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
