"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LogoMark } from "@/components/Logo";
import { Sticker } from "@/components/Sticker";
import { ThemeToggle } from "@/components/ThemeToggle";

// Kenyan numbers: accept 07XX, 7XX, +2547XX and normalise to E.164.
function normalisePhone(raw: string): string | null {
  const d = raw.replace(/[\s-]/g, "");
  if (/^\+254[17]\d{8}$/.test(d)) return d;
  if (/^254[17]\d{8}$/.test(d)) return "+" + d;
  if (/^0[17]\d{8}$/.test(d)) return "+254" + d.slice(1);
  if (/^[17]\d{8}$/.test(d)) return "+254" + d;
  return null;
}

const MOCK = process.env.NEXT_PUBLIC_MOCK_MODE === "1";

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const e164 = normalisePhone(phone);
    if (!e164) return setError("Enter a valid Kenyan phone number, like 0712 345 678.");
    if (MOCK) return setSent(e164);
    setBusy(true);
    const { error } = await createClient().auth.signInWithOtp({ phone: e164 });
    setBusy(false);
    if (error) return setError("We couldn't send the code. Try again in a minute.");
    setSent(e164);
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    if (!sent) return;
    setError(null);
    if (MOCK) return router.replace("/");
    setBusy(true);
    const { error } = await createClient().auth.verifyOtp({ phone: sent, token: code, type: "sms" });
    setBusy(false);
    if (error) return setError("That code didn't work. Check it and try again.");
    router.replace("/");
    router.refresh();
  }

  const input =
    "h-12 w-full rounded-[14px] border border-outline-variant bg-surface-lowest px-4 text-base outline-none placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/30";
  const button =
    "h-12 w-full rounded-full bg-primary px-4 font-semibold text-on-primary shadow-card disabled:opacity-60";

  return (
    <main className="mx-auto max-w-md pt-6 sm:pt-16">
      <div className="mb-6 flex items-center justify-between">
        <span translate="no" className="flex items-center gap-2 font-display text-2xl font-extrabold text-primary"><LogoMark size={26} />Toa</span>
        <ThemeToggle />
      </div>
      <div className="surface-strong overflow-hidden rounded-[28px]">
      <div className="tile-sky relative h-36 overflow-hidden">
        <Sticker name="karibu" size={56} rotate={-6} className="absolute left-5 top-10" />
        <Sticker name="heart" size={64} rotate={12} className="absolute right-24 top-5" />
        <Sticker name="gift" size={56} rotate={-10} className="absolute right-5 top-14" />
      </div>
      <div className="p-6">
      <h1 className="font-display text-4xl font-extrabold leading-[1.05]">Karibu.<br />Let&apos;s pass it on.</h1>
      <p className="mt-2 text-on-surface-variant">
        Log in with your phone number. We&apos;ll text you a one-time code.
      </p>

      {!sent ? (
        <form onSubmit={sendCode} className="mt-8 space-y-4">
          <label className="block">
            <span className="mb-1 block text-[15px] font-semibold">Phone number</span>
            <input className={input} name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="0712 345 678"
              value={phone} onChange={(e) => setPhone(e.target.value)} required />
          </label>
          <button className={button} disabled={busy}>{busy ? "Sending…" : "Send code"}</button>
        </form>
      ) : (
        <form onSubmit={verify} className="mt-8 space-y-4">
          <label className="block">
            <span className="mb-1 block text-[15px] font-semibold">Code sent to {sent}</span>
            <input className={`${input} font-mono tracking-widest`} name="code" inputMode="numeric" autoComplete="one-time-code" spellCheck={false}
              maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} required />
          </label>
          <button className={button} disabled={busy}>{busy ? "Checking…" : "Log in"}</button>
          <button type="button" className="h-11 w-full text-primary" onClick={() => { setSent(null); setCode(""); }}>
            Use a different number
          </button>
        </form>
      )}

      {error && <p role="alert" aria-live="polite" className="mt-4 text-error">{error}</p>}
      </div>
      </div>
    </main>
  );
}
