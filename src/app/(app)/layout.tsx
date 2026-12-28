import Link from "next/link";
import { LogoMark } from "@/components/Logo";
import { BottomBar, TopLinks } from "@/components/Nav";
import { Sticker } from "@/components/Sticker";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-on-ink">Skip to content</a>
      <header className="bar sticky top-3 z-30 mb-6 flex items-center justify-between rounded-full py-1.5 pl-4 pr-1.5">
        <Link href="/" translate="no" className="flex items-center gap-2 font-display text-2xl font-extrabold text-primary">
          <LogoMark size={26} />Toa
        </Link>
        <TopLinks />
        <div className="flex items-center gap-2">
          <span className="hidden text-sm text-on-surface-variant lg:inline">Nairobi · Pilot</span>
          <ThemeToggle />
        </div>
      </header>
      <div id="main">{children}</div>

      <footer className="mt-14 overflow-hidden rounded-[32px] tile-ink relative">
        <LogoMark size={420} className="pointer-events-none absolute -bottom-24 -right-24 text-on-ink/10" />
        <div className="relative grid gap-8 p-7 sm:p-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="font-display text-4xl font-extrabold leading-[1.05] sm:text-5xl">Every little<br />thing finds a home.</p>
            <Sticker name="karibu" size={52} rotate={-6} className="mt-5" />
          </div>
          <div className="space-y-3 text-sm muted">
            <p>Toa connects people who have a little extra with vetted churches and campus welfare offices in Nairobi. You drop it off. They hand it on, privately.</p>
            <p>Questions? Ask the institution you&apos;re giving to, or reply to the SMS we sent you.</p>
            <p className="pt-2 text-xs opacity-80">© Toa · Nairobi pilot</p>
          </div>
        </div>
      </footer>
      <BottomBar />
    </>
  );
}
