// src/components/site/PosterFan.tsx
//
// Upcoming event covers fanned out like a hand of cards (the homepage hero).
// They deal out from a stack on load, spread wider when hovered, and the
// card under the pointer lifts. Each card links to its event.
// Pure CSS transforms (styles: .poster-fan in globals.css); the covers come
// from Cloudinary at card size.
import Link from "next/link";
import type { CSSProperties } from "react";
import { sized } from "@/lib/images";

export type FanPoster = { href: string; title: string; coverImageUrl: string };

export default function PosterFan({ posters }: { posters: FanPoster[] }) {
  const cards = posters.slice(0, 5);
  if (cards.length < 3) return null;
  const mid = (cards.length - 1) / 2;

  return (
    <div className="poster-fan relative w-[27rem] h-[19rem]" aria-label="Upcoming events">
      {cards.map((p, i) => {
        const offset = i - mid; // -2 … 2
        return (
          <Link
            key={p.href}
            href={p.href}
            aria-label={p.title}
            className="poster-card absolute left-1/2 bottom-0 w-36 h-52 -ml-[4.5rem] rounded-2xl overflow-hidden border border-slate-700/60 bg-raised shadow-[0_18px_40px_-12px_rgba(0,0,0,0.6)]"
            style={{ "--o": offset, "--i": i, zIndex: 10 - Math.abs(Math.round(offset)) } as CSSProperties}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={sized(p.coverImageUrl, 400)} alt="" loading="eager" decoding="async" className="w-full h-full object-cover" />
          </Link>
        );
      })}
    </div>
  );
}
