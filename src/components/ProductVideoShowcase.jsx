import React, { useState } from "react";
import {
  Play,
  Volume2,
  VolumeX,
  ExternalLink,
  Calendar,
  Sparkles,
  Zap,
  Gauge,
} from "lucide-react";

export const WULING_PRODUCT_VIDEOS = [
  {
    id: "cloud-ev",
    modelName: "Wuling Cloud EV",
    category: "Flagship Hatchback EV",
    tagline: "Driving the Future of Comfort",
    range: "460 km Range",
    highlight: "Italian Bubble Sofa • 15.6\" Screen",
    youtubeId: "5C7viCjM9Fc",
    youtubeTitle: "Wuling Cloud EV, Experience the Comfort of Every Journey",
    poster:
      "https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=1400&q=80",
  },
  {
    id: "binguo-ev",
    modelName: "Wuling BinguoEV",
    category: "Iconic Retro EV",
    tagline: "Drive Electric, Be The Icon",
    range: "410 km Range",
    highlight: "DC Fast Charging • Dual Screen",
    youtubeId: "Jyz1sLvroHk",
    youtubeTitle: "Wuling New BinguoEV, Drive Electric, Be The Icon",
    poster:
      "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=1400&q=80",
  },
  {
    id: "air-ev",
    modelName: "Wuling Air ev",
    category: "Compact Urban EV",
    tagline: "Your New Everyday Vehicle",
    range: "300 km Range",
    highlight: "Easy Home Charging • WIND",
    youtubeId: "VwrMaQ-Wjso",
    youtubeTitle: "Wuling New Air ev, Your New Everyday Vehicle",
    poster:
      "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=1400&q=80",
  },
];

export default function ProductVideoShowcase({
  variant = "hero", // "hero" (full-bleed Welcome) | "card" (embedded in User/Branch)
  onPrimaryAction,
  primaryActionLabel = "Booking Test Drive",
  onSecondaryAction,
  secondaryActionLabel = "Simulasi Kredit",
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [hasStarted, setHasStarted] = useState(true);

  const active = WULING_PRODUCT_VIDEOS[activeIndex] || WULING_PRODUCT_VIDEOS[0];

  const embedUrl = `https://www.youtube.com/embed/${active.youtubeId}?autoplay=${
    hasStarted ? 1 : 0
  }&mute=${isMuted ? 1 : 0}&loop=1&playlist=${active.youtubeId}&rel=0&modestbranding=1&playsinline=1&controls=1`;

  if (variant === "card") {
    return (
      <section className="rounded-2xl sm:rounded-3xl overflow-hidden bg-[#0e121a] border border-slate-800 shadow-xl shadow-slate-950/20 text-white">
        <div className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-red-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Video Resmi Produk Wuling</span>
            </span>
            <h3 className="text-lg sm:text-xl font-bold tracking-tight text-white">
              {active.modelName} —{" "}
              <span className="font-normal text-slate-300">
                {active.tagline}
              </span>
            </h3>
          </div>

          <div className="flex flex-wrap gap-2">
            {WULING_PRODUCT_VIDEOS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  setHasStarted(true);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                  idx === activeIndex
                    ? "bg-red-600 text-white shadow-sm shadow-red-900/50"
                    : "bg-white/10 hover:bg-white/20 text-slate-200 border border-white/10"
                }`}
              >
                {item.modelName.replace("Wuling ", "")}
              </button>
            ))}
          </div>
        </div>

        <div className="relative aspect-video w-full bg-black">
          <iframe
            key={`${active.youtubeId}-${isMuted ? "m" : "u"}`}
            src={embedUrl}
            title={active.youtubeTitle}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            loading="lazy"
          />
        </div>

        <div className="px-5 sm:px-6 py-4 bg-[#141923] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-3 text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-red-400" />
              {active.range}
            </span>
            <span className="hidden sm:inline text-slate-600">•</span>
            <span className="inline-flex items-center gap-1.5">
              <Gauge className="w-3.5 h-3.5 text-red-400" />
              {active.highlight}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsMuted((prev) => !prev)}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-white font-semibold inline-flex items-center gap-1.5 transition"
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-3.5 h-3.5" />
                  <span>Aktifkan Suara</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Bisukan</span>
                </>
              )}
            </button>
            <a
              href={`https://www.youtube.com/watch?v=${active.youtubeId}`}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold inline-flex items-center gap-1.5 transition"
            >
              <span>YouTube</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>
    );
  }

  // Full-bleed Mazda Indonesia-inspired cinematic hero video section
  return (
    <section className="relative w-full bg-[#0a0d12] text-white overflow-hidden border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8 sm:pt-8 sm:pb-10 space-y-5">
        {/* Baris Atas: Judul Editorial + Selector Produk Video */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-red-400">
              <Play className="w-3.5 h-3.5 fill-red-500 text-red-500" />
              <span>Official Film • Wuling Motors Indonesia</span>
            </div>
            <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-[1.12]">
              {active.modelName}
              <span className="block sm:inline sm:ml-2 font-light text-slate-300 text-lg sm:text-2xl lg:text-3xl">
                — {active.tagline}
              </span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {WULING_PRODUCT_VIDEOS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  setHasStarted(true);
                }}
                className={`px-3.5 sm:px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition ${
                  idx === activeIndex
                    ? "bg-red-600 text-white shadow-lg shadow-red-900/50"
                    : "bg-white/10 hover:bg-white/20 text-slate-200 border border-white/15"
                }`}
              >
                {item.modelName.replace("Wuling ", "")}
              </button>
            ))}
          </div>
        </div>

        {/* Frame Video Sinematik 16:9 */}
        <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-white/15 bg-black shadow-2xl shadow-black/60 aspect-video max-h-[620px] w-full">
          <iframe
            key={`${active.youtubeId}-${isMuted ? "m" : "u"}`}
            src={embedUrl}
            title={active.youtubeTitle}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>

        {/* Baris Aksi Bawah Video */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-1">
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-300">
            <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 font-semibold text-white">
              {active.category}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-red-400" />
              {active.range}
            </span>
            <span className="hidden sm:inline text-slate-600">•</span>
            <span className="inline-flex items-center gap-1.5">
              <Gauge className="w-3.5 h-3.5 text-red-400" />
              {active.highlight}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsMuted((prev) => !prev)}
              className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-4 h-4" />
                  <span>Aktifkan Suara</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4" />
                  <span>Bisukan</span>
                </>
              )}
            </button>

            {onSecondaryAction && (
              <a
                href="#kalkulator-kredit"
                onClick={onSecondaryAction}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"
              >
                <span>{secondaryActionLabel}</span>
              </a>
            )}

            {onPrimaryAction && (
              <button
                type="button"
                onClick={onPrimaryAction}
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-lg shadow-red-900/40 transition"
              >
                <Calendar className="w-4 h-4" />
                <span>{primaryActionLabel}</span>
              </button>
            )}

            <a
              href={`https://www.youtube.com/watch?v=${active.youtubeId}`}
              target="_blank"
              rel="noreferrer"
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-slate-200 hover:text-white transition"
              title="Tonton penuh di YouTube"
              aria-label="Tonton penuh di YouTube"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
