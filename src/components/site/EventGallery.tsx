// src/components/site/EventGallery.tsx
//
// The photo gallery on a public event page: a grid that leads with one big
// photo, fades photos in as they load and staggers in when scrolled to; a
// tap opens a full-screen viewer (swipe, arrow keys, Esc).
//
// Event pages are opened by many people on phones from shared links, so
// thumbnails come from Cloudinary at the size they're shown (f_auto picks
// WebP/AVIF), and the viewer loads one large photo at a time.
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon, XMarkIcon } from "@heroicons/react/24/outline";

const MAX_TILES = 7;

// Ask Cloudinary for a resized copy; other hosts get the original.
export function sized(url: string, width: number) {
  return url.includes("res.cloudinary.com") && url.includes("/upload/")
    ? url.replace("/upload/", `/upload/f_auto,q_auto,c_limit,w_${width}/`)
    : url;
}

function Tile({ url, index, big, onOpen, more }: { url: string; index: number; big: boolean; onOpen: () => void; more?: number }) {
  const [loaded, setLoaded] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  // A cached image can finish before React attaches onLoad.
  useEffect(() => {
    if (ref.current?.complete && ref.current.naturalWidth > 0) setLoaded(true);
  }, []);

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={more ? `See all photos (${more} more)` : `Open photo ${index + 1}`}
      style={{ animationDelay: `${index * 70}ms` }}
      className={`gallery-tile group relative overflow-hidden rounded-xl border border-slate-800/70 bg-raised ${
        big ? "col-span-2 row-span-2" : ""
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={ref}
        src={sized(url, big ? 1000 : 500)}
        alt=""
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        className={`w-full h-full object-cover transition-[opacity,transform,filter] duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.04] ${
          loaded ? "opacity-100 blur-0 scale-100" : "opacity-0 blur-md scale-105"
        }`}
      />
      {more ? (
        <span className="absolute inset-0 grid place-items-center bg-[#05070b]/60 text-[#fff] font-display text-2xl font-semibold">
          +{more}
        </span>
      ) : null}
    </button>
  );
}

function Viewer({ urls, start, title, onClose }: { urls: string[]; start: number; title: string; onClose: () => void }) {
  const [index, setIndex] = useState(start);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);
  const count = urls.length;

  const go = useCallback((step: number) => setIndex((i) => (i + step + count) % count), [count]);

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      before?.focus();
    };
  }, [go, onClose]);

  // Warm the neighbours so swiping feels instant.
  useEffect(() => {
    if (count < 2) return;
    for (const i of [index + 1, index - 1]) {
      const img = new Image();
      img.src = sized(urls[(i + count) % count], 1600);
    }
  }, [index, count, urls]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${title} photos`}
      className="viewer fixed inset-0 z-[60] bg-[#05070b]/95 backdrop-blur-sm flex flex-col"
      onClick={onClose}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="flex items-center justify-between px-4 h-16 text-[#e2e8f0]" onClick={(e) => e.stopPropagation()}>
        <span className="text-sm tabular-nums text-[#94a3b8]">
          {index + 1} / {count}
        </span>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close photos"
          className="grid place-items-center w-10 h-10 rounded-full hover:bg-[#ffffff14] transition-colors"
        >
          <XMarkIcon className="w-6 h-6" />
        </button>
      </div>

      <div className="relative flex-1 min-h-0 flex items-center justify-center px-2 sm:px-16 pb-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={index}
          src={sized(urls[index], 1600)}
          alt={`${title}, photo ${index + 1} of ${count}`}
          onClick={(e) => e.stopPropagation()}
          className="viewer-photo max-w-full max-h-full object-contain rounded-lg select-none"
        />
        {count > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous photo"
              onClick={(e) => {
                e.stopPropagation();
                go(-1);
              }}
              className="hidden sm:grid absolute left-3 place-items-center w-11 h-11 rounded-full bg-[#ffffff14] text-[#fff] hover:bg-[#ffffff26] transition-colors"
            >
              <ChevronLeftIcon className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              onClick={(e) => {
                e.stopPropagation();
                go(1);
              }}
              className="hidden sm:grid absolute right-3 place-items-center w-11 h-11 rounded-full bg-[#ffffff14] text-[#fff] hover:bg-[#ffffff26] transition-colors"
            >
              <ChevronRightIcon className="w-5 h-5" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default function EventGallery({ urls, title }: { urls: string[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null);
  // undefined: shown as rendered (no JS yet, or already on screen); "out":
  // below the fold, waiting; "in": scrolled to, tiles animate.
  const [stage, setStage] = useState<"out" | "in" | undefined>(undefined);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = gridRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    setStage("out");
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setStage("in");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (urls.length === 0) return null;

  const shown = urls.slice(0, MAX_TILES);
  const extra = urls.length - shown.length;
  const leadBig = urls.length >= 3;

  return (
    <>
      <div
        ref={gridRef}
        data-stage={stage}
        className={`gallery mt-3 grid gap-2 sm:gap-3 ${
          urls.length === 1
            ? "grid-cols-1 auto-rows-[14rem] sm:auto-rows-[20rem]"
            : urls.length === 2
              ? "grid-cols-2 auto-rows-[10rem] sm:auto-rows-[14rem]"
              : "grid-cols-2 sm:grid-cols-3 auto-rows-[8.5rem] sm:auto-rows-[10.5rem]"
        }`}
      >
        {shown.map((url, i) => (
          <Tile
            key={url + i}
            url={url}
            index={i}
            big={leadBig && i === 0}
            more={i === shown.length - 1 && extra > 0 ? extra : undefined}
            onOpen={() => setOpen(i)}
          />
        ))}
      </div>
      {open !== null && <Viewer urls={urls} start={open} title={title} onClose={() => setOpen(null)} />}
    </>
  );
}
