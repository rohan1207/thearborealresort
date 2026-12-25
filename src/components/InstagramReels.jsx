import React, { useCallback, useEffect, useRef, useState } from "react";
import { useHomeSettings } from "../hooks/useHomeSettings";

const INSTAGRAM_HANDLE = "arborealresort";
const INSTAGRAM_PROFILE_URL = `https://www.instagram.com/${INSTAGRAM_HANDLE}/`;
const INSTAGRAM_POST_REGEX = /instagram\.com\/(?:[\w.]+\/)?(reel|reels|p|tv)\/([\w-]+)/i;

// Instagram embeds always render a fixed layout (measured at any width):
//   header (avatar, username, "View profile")   54px
//   media box                                  width × MEDIA_RATIO, with a 9:16 video letterboxed inside
//   footer (likes, comments, captions)         below
// The iframe is oversized and shifted so the card only shows the 9:16 video.
const EMBED_HEADER = 54;
const EMBED_IFRAME_HEIGHT = 800;
// iframe px per card px: cardWidth = mediaHeight × 9/16 = iframeWidth × ratio × 9/16
const reelCrop = (mediaRatio) => 1 / ((mediaRatio * 9) / 16);

const parseEmbed = (url) => {
  const match = String(url || "").match(INSTAGRAM_POST_REGEX);
  if (!match) return null;
  const isPost = match[1].toLowerCase() === "p";
  return {
    key: match[2],
    src: `https://www.instagram.com/${isPost ? "p" : "reel"}/${match[2]}/embed/`,
    // /reel/ media box is 4:5 tall, /p/ media box is 3:4 tall
    scale: reelCrop(isPost ? 4 / 3 : 5 / 4),
  };
};

const InstagramIcon = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
);

const ArrowButton = ({ direction, onClick, disabled }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-label={direction === "left" ? "Previous reels" : "Next reels"}
    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#1a1a1a]/20 bg-white text-[#1a1a1a] shadow-sm transition-all duration-300 hover:bg-[#1a1a1a] hover:text-white disabled:pointer-events-none disabled:opacity-30"
  >
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true">
      {direction === "left" ? <path d="M15 18l-6-6 6-6" /> : <path d="M9 18l6-6-6-6" />}
    </svg>
  </button>
);

const InstagramReels = () => {
  const { settings } = useHomeSettings();
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const [nearViewport, setNearViewport] = useState(false);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const embeds = (settings?.instagramReels || []).map(parseEmbed).filter(Boolean);

  // Instagram embeds are heavy; only mount them once the section is close to the viewport
  useEffect(() => {
    if (nearViewport || !sectionRef.current) return;
    if (typeof IntersectionObserver === "undefined") {
      setNearViewport(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: "600px 0px" }
    );
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [nearViewport, embeds.length]);

  const updateArrows = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    setCanScrollPrev(track.scrollLeft > 4);
    setCanScrollNext(track.scrollLeft + track.clientWidth < track.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateArrows();
    window.addEventListener("resize", updateArrows);
    return () => window.removeEventListener("resize", updateArrows);
  }, [updateArrows, embeds.length, nearViewport]);

  const scrollByCards = (direction) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector("[data-reel-card]");
    const cardWidth = card ? card.getBoundingClientRect().width : track.clientWidth * 0.6;
    // Move by roughly one screen of cards, at least one card
    const perScreen = Math.max(1, Math.floor(track.clientWidth / (cardWidth + 16)));
    track.scrollBy({ left: direction * perScreen * (cardWidth + 16), behavior: "smooth" });
  };

  if (embeds.length === 0) return null;

  return (
    <section ref={sectionRef} className="relative w-full bg-[#f5f3ed] py-12 sm:py-16 lg:py-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-12 xl:px-20">
        <div className="mb-8 sm:mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs sm:text-sm tracking-[0.3em] uppercase text-[#6B6B6B] font-normal mb-3">
              @{INSTAGRAM_HANDLE}
            </p>
            <h2 className="text-2xl sm:text-3xl text-[#1a1a1a] leading-tight font-normal" style={{ letterSpacing: "0.02em" }}>
              Moments From The Resort
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={INSTAGRAM_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#1a1a1a] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-white shadow-sm transition-all duration-300 hover:bg-[#000000]"
            >
              <InstagramIcon className="h-4 w-4" />
              Follow Us
            </a>
            {embeds.length > 1 && (
              <div className="flex items-center gap-2">
                <ArrowButton direction="left" onClick={() => scrollByCards(-1)} disabled={!canScrollPrev} />
                <ArrowButton direction="right" onClick={() => scrollByCards(1)} disabled={!canScrollNext} />
              </div>
            )}
          </div>
        </div>

        <div
          ref={trackRef}
          onScroll={updateArrows}
          className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:scroll-px-0 sm:px-0"
        >
          {embeds.map(({ key, src, scale }, index) => (
            <div
              key={key}
              data-reel-card
              className="relative aspect-[9/16] w-[230px] sm:w-[260px] lg:w-[280px] flex-shrink-0 snap-start overflow-hidden rounded-2xl bg-black shadow-sm"
            >
              {nearViewport ? (
                <iframe
                  src={src}
                  title={`Instagram reel ${index + 1} by @${INSTAGRAM_HANDLE}`}
                  loading="lazy"
                  scrolling="no"
                  allow="autoplay; encrypted-media; picture-in-picture; clipboard-write"
                  allowFullScreen
                  className="absolute max-w-none border-0"
                  style={{
                    width: `${scale * 100}%`,
                    height: `${EMBED_IFRAME_HEIGHT}px`,
                    left: `${((1 - scale) / 2) * 100}%`,
                    top: `${-EMBED_HEADER}px`,
                  }}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-white/20">
                  <InstagramIcon className="h-10 w-10" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default InstagramReels;
