import icons from "@/lib/icons.json";

export type IconName = keyof typeof icons;

/** Stroke icon set (Lucide-style paths, 24px grid). Decorative unless `label` is given. */
export function Icon({ name, size = 20, className = "", label }: { name: IconName; size?: number; className?: string; label?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"
      strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}>
      {icons[name].map((d) => <path key={d} d={d} />)}
    </svg>
  );
}
