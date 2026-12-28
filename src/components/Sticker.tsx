import type { CSSProperties } from "react";

export type StickerName = "heart" | "bread" | "books" | "shirt" | "gift" | "smile" | "flower" | "sun" | "bag" | "asante" | "karibu";

const INK = "#261f1a";
const sw = { stroke: INK, strokeWidth: 2.5, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** Flat die-cut stickers. Decorative only (aria-hidden); the white outline comes from the .sticker class. */
const ART: Record<StickerName, React.ReactNode> = {
  heart: <path d="M50 86C20 64 10 46 10 32 10 20 19 12 30 12c8 0 16 4 20 12 4-8 12-12 20-12 11 0 20 8 20 20 0 14-10 32-40 54Z" fill="#e8553d" {...sw} />,
  bread: (
    <>
      <path d="M16 46c-6-14 6-26 20-26h28c14 0 26 12 20 26-2 4-5 6-8 7v20c0 5-4 9-9 9H33c-5 0-9-4-9-9V53c-3-1-6-3-8-7Z" fill="#e8a24a" {...sw} />
      <path d="M36 36l6 10M50 34l6 10M64 36l6 10" fill="none" {...sw} />
    </>
  ),
  books: (
    <>
      <rect x="14" y="60" width="72" height="16" rx="3" fill="#2f6a4c" {...sw} />
      <rect x="20" y="42" width="62" height="16" rx="3" fill="#f0b542" {...sw} />
      <rect x="12" y="24" width="64" height="16" rx="3" fill="#6f9fc4" {...sw} />
      <path d="M24 68h40M30 50h30M22 32h34" stroke={INK} strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  shirt: (
    <>
      <path d="M34 14 12 28l9 16 9-5v45h40V39l9 5 9-16-22-14c-3 6-9 9-16 9s-13-3-16-9Z" fill="#6f9fc4" {...sw} />
      <path d="M38 62h24" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  gift: (
    <>
      <rect x="16" y="42" width="68" height="44" rx="4" fill="#f0b542" {...sw} />
      <rect x="12" y="30" width="76" height="16" rx="4" fill="#f7cd6b" {...sw} />
      <path d="M50 30v56" stroke={INK} strokeWidth="2.5" />
      <path d="M50 30C40 12 22 18 30 28M50 30C60 12 78 18 70 28" fill="none" {...sw} />
    </>
  ),
  smile: (
    <>
      <circle cx="50" cy="50" r="38" fill="#f6dc6a" {...sw} />
      <circle cx="38" cy="42" r="4.5" fill={INK} />
      <circle cx="62" cy="42" r="4.5" fill={INK} />
      <path d="M32 58c6 12 30 12 36 0" fill="none" {...sw} />
    </>
  ),
  flower: (
    <>
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <ellipse key={a} cx="50" cy="26" rx="11" ry="17" fill="#f08a6a" {...sw} transform={`rotate(${a} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="11" fill="#f0b542" {...sw} />
    </>
  ),
  sun: (
    <>
      {Array.from({ length: 10 }, (_, i) => i * 36).map((a) => (
        <path key={a} d="M50 6l5 14h-10Z" fill="#f0b542" {...sw} transform={`rotate(${a} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="22" fill="#f6dc6a" {...sw} />
    </>
  ),
  bag: (
    <>
      <path d="M34 28c0-10 6-16 16-16s16 6 16 16" fill="none" {...sw} />
      <rect x="20" y="26" width="60" height="62" rx="14" fill="#e8553d" {...sw} />
      <rect x="32" y="56" width="36" height="22" rx="6" fill="#f08a6a" {...sw} />
      <path d="M32 44h36" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
  asante: (
    <>
      <ellipse cx="60" cy="30" rx="56" ry="26" fill="#fffaf2" {...sw} />
      <ellipse cx="60" cy="30" rx="49" ry="20" fill="none" stroke="#2f6a4c" strokeWidth="1.5" />
      <text x="60" y="37" textAnchor="middle" fontSize="22" fontStyle="italic" fill="#2f6a4c" style={{ fontFamily: "var(--font-bricolage), serif", fontWeight: 600 }}>Asante</text>
    </>
  ),
  karibu: (
    <>
      <ellipse cx="60" cy="30" rx="56" ry="26" fill="#fffaf2" {...sw} />
      <ellipse cx="60" cy="30" rx="49" ry="20" fill="none" stroke="#a9431f" strokeWidth="1.5" />
      <text x="60" y="37" textAnchor="middle" fontSize="22" fontStyle="italic" fill="#a9431f" style={{ fontFamily: "var(--font-bricolage), serif", fontWeight: 600 }}>Karibu</text>
    </>
  ),
};

export function Sticker({ name, size = 72, rotate = 0, className = "", style }: { name: StickerName; size?: number; rotate?: number; className?: string; style?: CSSProperties }) {
  const wide = name === "asante" || name === "karibu";
  return (
    <svg aria-hidden viewBox={wide ? "0 0 120 60" : "0 0 100 100"} width={wide ? size * 1.7 : size} height={wide ? size * 0.85 : size}
      className={`sticker ${className}`} style={{ transform: `rotate(${rotate}deg)`, ...style }}>
      {ART[name]}
    </svg>
  );
}
