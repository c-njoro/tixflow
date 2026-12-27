// src/components/site/Reveal.tsx
//
// A heading that arrives with a lime wipe (styles: .reveal in globals.css).
//
//   <Reveal as="h2" className="font-display ...">Coming up</Reveal>
//
// `now` plays the wipe on first paint, for a hero headline. Otherwise the
// wipe plays when the heading scrolls into view; a heading that is already
// on screen when the page loads is left alone, so nothing visible ever
// blinks out, and without JavaScript every heading simply shows.
import { useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from "react";

type Props = {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  now?: boolean;
  delay?: number; // ms
  id?: string;
};

export default function Reveal({ as: Tag = "div", className = "", children, now = false, delay = 0, id }: Props) {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"out" | "in" | undefined>(undefined);

  useEffect(() => {
    const el = ref.current;
    if (now || !el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return; // already seen

    setState("out");
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setState("in");
          io.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [now]);

  return (
    <Tag
      ref={ref}
      id={id}
      data-reveal={state}
      className={`reveal ${now ? "reveal-now" : ""} ${className}`}
      style={delay ? ({ "--reveal-delay": `${delay}ms` } as CSSProperties) : undefined}
    >
      <span className="reveal-inner">{children}</span>
    </Tag>
  );
}
