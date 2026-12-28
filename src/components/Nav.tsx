"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./Icon";

const LINKS: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/drop-offs", label: "Drop-offs", icon: "pin" },
  { href: "/give", label: "Give", icon: "gift" },
  { href: "/profile", label: "Profile", icon: "user" },
];

function active(path: string, href: string) {
  return href === "/" ? path === "/" : path === href || path.startsWith(href + "/");
}

export function TopLinks() {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="hidden items-center gap-1 sm:flex">
      {LINKS.map((l) => (
        <Link key={l.href} href={l.href} aria-current={active(path, l.href) ? "page" : undefined}
          className={`flex h-11 items-center rounded-full px-4 text-[15px] font-semibold transition ${
            active(path, l.href) ? "bg-ink text-on-ink" : "text-on-surface-variant hover:bg-surface-container"}`}>
          <Icon name={l.icon} size={18} className="mr-2" />{l.label}
        </Link>
      ))}
    </nav>
  );
}

export function BottomBar() {
  const path = usePathname();
  return (
    <nav aria-label="Main"
      className="bar fixed inset-x-4 bottom-3 z-30 mx-auto flex max-w-[480px] justify-between rounded-full px-2 py-1.5 sm:hidden">
      {LINKS.map((l) => {
        const on = active(path, l.href);
        return (
          <Link key={l.href} href={l.href} aria-current={on ? "page" : undefined}
            className={`flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-semibold transition ${
              on ? "bg-ink text-on-ink" : "text-on-surface-variant"}`}>
            <Icon name={l.icon} size={20} />
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
