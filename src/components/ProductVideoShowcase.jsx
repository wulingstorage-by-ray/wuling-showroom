import React, { useState } from "react";
import { Volume2, VolumeX, ExternalLink } from "lucide-react";

export const WULING_PRODUCT_VIDEOS = [
  {
    id: "cloud-ev",
    modelName: "Wuling Cloud EV",
    category: "Flagship Hatchback EV",
    tagline: "Driving the Future of Comfort",
    range: "460 km Range",
    highlight: 'Italian Bubble Sofa | 15.6" Screen',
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
    highlight: "DC Fast Charging | Dual Screen",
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
    highlight: "Easy Home Charging | WIND",
    youtubeId: "VwrMaQ-Wjso",
    youtubeTitle: "Wuling New Air ev, Your New Everyday Vehicle",
    poster:
      "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=1400&q=80",
  },
];

export default function ProductVideoShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);

  const active = WULING_PRODUCT_VIDEOS[activeIndex] || WULING_PRODUCT_VIDEOS[0];

  const embedUrl = `https://www.youtube.com/embed/${active.youtubeId}?autoplay=1&mute=${
    isMuted ? 1 : 0
  }&loop=1&playlist=${active.youtubeId}&rel=0&modestbranding=1&playsinline=1&controls=1`;

  return (
    <section className="rounded-[26px] overflow-hidden bg-[#141517] border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.22)] text-white">
      <div className="px-5 sm:px-7 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10">
        <div>
          <h3 className="font-display text-lg sm:text-xl font-semibold tracking-tight text-white">
            {active.modelName}
          </h3>
          <p className="text-xs text-white/65 mt-0.5">
            {active.tagline} | {active.range} | {active.highlight}
          </p>
        </div>

        <div className="w-full lg:w-auto overflow-x-auto no-scrollbar">
          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white/10">
            {WULING_PRODUCT_VIDEOS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`min-h-[40px] px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition ${
                  idx === activeIndex
                    ? "bg-white text-[#141517] font-semibold"
                    : "text-white/75 hover:text-white"
                }`}
              >
                {item.modelName.replace("Wuling ", "")}
              </button>
            ))}
          </div>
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

      <div className="px-5 sm:px-7 py-3.5 bg-[#191b1f] flex flex-wrap items-center justify-between gap-3 text-xs">
        <span className="text-white/60">
          Film Resmi Wuling Motors Indonesia
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsMuted((prev) => !prev)}
            className="min-h-[40px] px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white font-medium inline-flex items-center gap-1.5 transition"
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
            className="min-h-[40px] px-4 py-2 rounded-full bg-white text-[#141517] hover:bg-white/90 font-semibold inline-flex items-center gap-1.5 transition"
          >
            <span>YouTube</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
}
