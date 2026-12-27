// src/components/site/Contours.tsx
//
// Faint topographic lines behind a band, like a track map, drifting slowly
// (.contours in globals.css; still for reduced motion). Pure SVG computed
// once at module load: no images, no canvas, cheap on low-end phones.
//
// Place inside a `relative overflow-hidden` parent. Colour comes from the
// text colour, so `className="text-slate-800"` sets the line colour.

type Peak = { x: number; y: number; rings: number; step: number; seed: number };

const PEAKS: Peak[] = [
  { x: 260, y: 140, rings: 7, step: 34, seed: 1 },
  { x: 980, y: 420, rings: 8, step: 38, seed: 2 },
  { x: 640, y: -60, rings: 5, step: 46, seed: 3 },
];

// One closed, wobbly ring: radius varies smoothly with the angle.
function ring(cx: number, cy: number, r: number, seed: number): string {
  const n = 72;
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const k = 1 + 0.16 * Math.sin(3 * t + seed) + 0.08 * Math.sin(5 * t + seed * 2.3) + 0.05 * Math.cos(2 * t + seed * 0.7);
    pts.push(`${(cx + Math.cos(t) * r * k * 1.35).toFixed(1)},${(cy + Math.sin(t) * r * k).toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
}

const PATHS = PEAKS.flatMap((p) => Array.from({ length: p.rings }, (_, i) => ring(p.x, p.y, p.step * (i + 1), p.seed + i * 0.35)));

export default function Contours({ className = "text-slate-800" }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1200 560"
      preserveAspectRatio="xMidYMid slice"
      className={`contours pointer-events-none absolute inset-0 w-full h-full ${className}`}
    >
      <g fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke">
        {PATHS.map((d, i) => (
          <path key={i} d={d} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
    </svg>
  );
}
