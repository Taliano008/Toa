"use client";
import { useSyncExternalStore } from "react";

type Theme = "light" | "dark" | "system";
const KEY = "toa-theme";
const EVENT = "toa-theme-change";

function read(): Theme {
  try {
    const v = localStorage.getItem(KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch { return "system"; }
}
function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => { window.removeEventListener(EVENT, cb); window.removeEventListener("storage", cb); };
}
function setTheme(t: Theme) {
  const root = document.documentElement;
  if (t === "system") root.removeAttribute("data-theme"); else root.setAttribute("data-theme", t);
  try { if (t === "system") localStorage.removeItem(KEY); else localStorage.setItem(KEY, t); } catch {}
  window.dispatchEvent(new Event(EVENT));
}

const ICON: Record<Theme, React.ReactNode> = {
  light: <path d="M12 4V2m0 20v-2M4 12H2m20 0h-2M5.6 5.6 4.2 4.2m15.6 15.6-1.4-1.4M18.4 5.6l1.4-1.4M4.2 19.8l1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" />,
  dark: <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z" />,
  system: <path d="M4 5h16v11H4zM9 20h6M12 16v4" />,
};
const NAME: Record<Theme, string> = { light: "Light", dark: "Dark", system: "System" };
const ORDER: Theme[] = ["light", "dark", "system"];

function Icon({ t }: { t: Theme }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden>{ICON[t]}</svg>
  );
}

export function ThemeToggle({ variant = "icon" }: { variant?: "icon" | "segmented" }) {
  const theme = useSyncExternalStore(subscribe, read, () => "system" as Theme);

  if (variant === "segmented") {
    return (
      <div role="radiogroup" aria-label="Theme" className="surface flex gap-1 rounded-[16px] p-1">
        {ORDER.map((t) => (
          <button key={t} role="radio" aria-checked={theme === t} onClick={() => setTheme(t)}
            className={`flex h-11 flex-1 items-center justify-center gap-2 rounded-[12px] text-sm font-semibold transition ${
              theme === t ? "bg-primary text-on-primary shadow-card" : "text-on-surface-variant"}`}>
            <Icon t={t} /> {NAME[t]}
          </button>
        ))}
      </div>
    );
  }
  const next = ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length];
  return (
    <button onClick={() => setTheme(next)} aria-label={`Theme: ${NAME[theme]}. Switch to ${NAME[next]}`} title={`Theme: ${NAME[theme]}`}
      className="surface flex h-11 w-11 items-center justify-center rounded-full text-on-surface-variant transition active:scale-95">
      <Icon t={theme} />
    </button>
  );
}
