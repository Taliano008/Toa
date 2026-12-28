"use client";
import { useState } from "react";
import Link from "next/link";
import { MOCK } from "@/lib/actions";
import { createClient } from "@/lib/supabase/client";
import { AREAS } from "@/lib/labels";
import { btn, input, label } from "@/lib/ui";

const TYPES = ["church", "campus", "mosque", "chama", "other"];

export function ApplyForm() {
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true); setError(null);
    if (!MOCK) {
      const { error } = await createClient().from("institutions").insert({
        name: f.get("name"), type: f.get("type"), area: f.get("area"), address: f.get("address"),
        hours: f.get("hours"), contact_name: f.get("contact_name"), contact_phone: f.get("contact_phone"), status: "pending",
      });
      if (error) { setBusy(false); return setError("We couldn't send your application. Please try again."); }
    }
    setBusy(false); setDone(true);
  }

  if (done) {
    return (
      <div role="status" className="surface-strong mt-6 rounded-[24px] p-6">
        <h2 className="font-display text-xl font-semibold">Application received</h2>
        <p className="mt-2 text-on-surface-variant">The Toa team will vet your institution and contact you on the number you gave.</p>
        <Link href="/profile" className={`${btn} mt-4`}>Back to profile</Link>
      </div>
    );
  }
  return (
    <form onSubmit={submit} className="surface-strong mt-6 space-y-4 rounded-[24px] p-6">
      <label className="block"><span className={label}>Institution name</span><input name="name" autoComplete="organization" className={input} required /></label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block"><span className={label}>Type</span>
          <select name="type" className={`${input} capitalize`}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
        <label className="block"><span className={label}>Area</span>
          <select name="area" className={input}>{AREAS.map((a) => <option key={a}>{a}</option>)}</select></label>
      </div>
      <label className="block"><span className={label}>Address</span><input name="address" autoComplete="street-address" className={input} required /></label>
      <label className="block"><span className={label}>Opening hours</span><input name="hours" autoComplete="off" className={input} placeholder="e.g. Mon–Fri, 9am–5pm…" required /></label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block"><span className={label}>Contact person</span><input name="contact_name" autoComplete="name" className={input} required /></label>
        <label className="block"><span className={label}>Contact phone</span><input name="contact_phone" type="tel" inputMode="tel" autoComplete="tel" className={input} required /></label>
      </div>
      {error && <p role="alert" className="text-error">{error}</p>}
      <button className={`${btn} w-full`} disabled={busy}>{busy ? "Sending…" : "Send application"}</button>
    </form>
  );
}
