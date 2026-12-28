"use client";
import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MOCK } from "@/lib/actions";
import { compressImage } from "@/lib/compress";
import { createClient } from "@/lib/supabase/client";
import { CATEGORIES, CATEGORY_LABEL, CONDITIONS, CONDITION_LABEL, type Category, type Condition } from "@/lib/labels";
import type { Institution } from "@/lib/types";
import { institutionIcon } from "@/lib/images";
import { btn, input, label } from "@/lib/ui";
import { Icon } from "./Icon";
import { NeedChips } from "./NeedChips";

/** Arrow-key movement for a radio group of buttons (roving tabindex). */
function radioKeys<T>(e: React.KeyboardEvent<HTMLElement>, values: T[], current: T | "", set: (v: T) => void) {
  const fwd = e.key === "ArrowRight" || e.key === "ArrowDown";
  const back = e.key === "ArrowLeft" || e.key === "ArrowUp";
  if (!fwd && !back) return;
  e.preventDefault();
  const i = values.indexOf(current as T);
  const next = values[(i + (fwd ? 1 : -1) + values.length) % values.length];
  set(next);
  const btns = e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]');
  requestAnimationFrame(() => btns[values.indexOf(next)]?.focus());
}

export function GiveForm({ institutions, preselect }: { institutions: Institution[]; preselect?: string }) {
  const router = useRouter();
  const areas = useMemo(() => [...new Set(institutions.map((i) => i.area))].sort(), [institutions]);
  const pre = institutions.find((i) => i.id === preselect && i.accepting);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Category>("clothes");
  const [qty, setQty] = useState(1);
  const [condition, setCondition] = useState<Condition>("gently_used");
  const [notes, setNotes] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [area, setArea] = useState(pre?.area ?? areas[0] ?? "");
  const [instId, setInstId] = useState(pre?.id ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dropoffRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  // Drop-off points in the chosen area; the ones that need this category come first.
  const options = useMemo(
    () => institutions.filter((i) => i.area === area && i.accepting)
      .sort((a, b) => Number(b.needs.includes(category)) - Number(a.needs.includes(category))),
    [institutions, area, category],
  );

  function pickPhoto(f: File | null) {
    if (preview) URL.revokeObjectURL(preview);
    setPhoto(f);
    setPreview(f ? URL.createObjectURL(f) : null);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!title.trim()) { setError("Tell us what you're giving."); titleRef.current?.focus(); return; }
    if (!instId) { setError("Choose a drop-off point below, so we know where to send you."); dropoffRef.current?.focus(); return; }
    setBusy(true);
    try {
      if (MOCK) return router.push("/items/1");
      const sb = createClient();
      const { data: { user } } = await sb.auth.getUser();
      if (!user) return router.replace("/login");

      let photo_path: string | null = null;
      if (photo) {
        const blob = await compressImage(photo);
        const path = `${user.id}/${crypto.randomUUID()}.jpg`;
        const up = await sb.storage.from("donation-photos").upload(path, blob, { contentType: "image/jpeg" });
        if (!up.error) photo_path = path; // a missing bucket must not block the pledge
      }
      const { data, error } = await sb.from("donations").insert({
        giver_id: user.id, institution_id: instId, title: title.trim(), category, qty, condition,
        notes: notes.trim() || null, photo_path,
      }).select("id").single();
      if (error || !data) throw error ?? new Error("insert failed");
      router.push(`/items/${data.id}`);
    } catch {
      setError("We couldn't save your pledge. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  const section = "surface rounded-[20px] p-4 space-y-4";
  return (
    <form onSubmit={submit} className="mt-6 grid gap-4 lg:grid-cols-2 lg:items-start">
      <fieldset className={section}>
        <legend className="sr-only">About the item</legend>
        <h2 className="flex items-center gap-2 font-display text-lg font-semibold"><Icon name="gift" className="text-primary" /> 1. About the item</h2>

        <label className="block">
          <span className={label}>Photo</span>
          <span className="mb-2 flex items-center gap-2 text-sm text-on-surface-variant"><Icon name="camera" size={16} /> A clear photo helps the drop-off point decide quickly.</span>
          <input type="file" name="photo" accept="image/*" capture="environment" onChange={(e) => pickPhoto(e.target.files?.[0] ?? null)}
            className="block w-full text-sm file:mr-3 file:h-11 file:rounded-[12px] file:border-0 file:bg-primary file:px-4 file:font-semibold file:text-on-primary" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {preview && <img src={preview} alt="Preview of your item" width={400} height={192} className="mt-3 max-h-48 rounded-[16px] object-cover" />}
        </label>

        <label className="block">
          <span className={label}>What are you giving?</span>
          <input ref={titleRef} className={input} name="title" autoComplete="off" value={title} maxLength={80} required placeholder="e.g. Winter jackets…"
            onChange={(e) => setTitle(e.target.value)} />
        </label>

        <div>
          <span className={label} id="cat">Category</span>
          <div role="radiogroup" aria-labelledby="cat" className="flex flex-wrap gap-2" onKeyDown={(e) => radioKeys(e, [...CATEGORIES], category, setCategory)}>
            {CATEGORIES.map((c) => (
              <button type="button" key={c} role="radio" aria-checked={category === c} tabIndex={category === c ? 0 : -1} onClick={() => setCategory(c)}
                className={`inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition ${
                  category === c ? "bg-primary text-on-primary shadow-card" : "surface text-on-surface-variant"}`}>
                <Icon name={c} size={16} /> {CATEGORY_LABEL[c]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className={label}>Quantity</span>
            <input className={input} name="qty" autoComplete="off" type="number" inputMode="numeric" min={1} max={999} value={qty} required
              onChange={(e) => setQty(Math.max(1, Math.min(999, Number(e.target.value) || 1)))} />
          </label>
          <label className="block">
            <span className={label}>Condition</span>
            <select className={input} name="condition" autoComplete="off" value={condition} onChange={(e) => setCondition(e.target.value as Condition)}>
              {CONDITIONS.map((c) => <option key={c} value={c}>{CONDITION_LABEL[c]}</option>)}
            </select>
          </label>
        </div>
        {category === "food" && <p className="text-sm text-on-surface-variant">Food must be sealed and within its expiry date.</p>}

        <label className="block">
          <span className={label}>Note <span className="font-normal text-on-surface-variant">(optional)</span></span>
          <textarea className={`${input} h-24 py-3`} name="notes" autoComplete="off" maxLength={280} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </label>
      </fieldset>

      <div className="space-y-4">
        <fieldset className={section}>
          <legend className="sr-only">Drop-off point</legend>
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold"><Icon name="pin" className="text-primary" /> 2. Choose a drop-off point</h2>
          <label className="block">
            <span className={label}>Area</span>
            <select className={input} name="area" autoComplete="off" value={area} onChange={(e) => { setArea(e.target.value); setInstId(""); }}>
              {areas.map((a) => <option key={a}>{a}</option>)}
            </select>
          </label>

          {!options.length ? (
            <p className="text-on-surface-variant">No drop-off points are accepting items in this area right now.</p>
          ) : (
            <div ref={dropoffRef} tabIndex={-1} role="radiogroup" aria-label="Drop-off points" className="space-y-3" onKeyDown={(e) => radioKeys(e, options.map((o) => o.id), instId, setInstId)}>
              {options.map((i) => (
                <button type="button" key={i.id} role="radio" aria-checked={instId === i.id} tabIndex={instId === i.id || (!instId && i === options[0]) ? 0 : -1} onClick={() => setInstId(i.id)}
                  className={`block w-full rounded-[16px] p-4 text-left transition ${
                    instId === i.id ? "border-2 border-primary bg-primary/10" : "surface"}`}>
                  <span className="flex items-start justify-between gap-2">
                    <span className="flex items-center gap-2 font-display font-semibold"><Icon name={institutionIcon(i.type)} size={18} className="text-primary" />{i.name}</span>
                    {i.needs.includes(category) && <span className="rounded-full bg-secondary-container px-2 py-0.5 text-xs font-semibold text-on-secondary-container">Needs this</span>}
                  </span>
                  <span className="mt-1 block text-sm text-on-surface-variant">{i.address} · {i.hours}</span>
                  <span className="mt-2 block"><NeedChips needs={i.needs} highlight={category} /></span>
                </button>
              ))}
            </div>
          )}
        </fieldset>

        {error && <p role="alert" aria-live="assertive" className="text-error">{error}</p>}
        <button className={`${btn} w-full`} disabled={busy}>{busy ? "Saving…" : <><Icon name="check" size={18} className="mr-2" />Pledge this item</>}</button>
        <p className="text-center text-sm text-on-surface-variant">You drop the item off yourself. We&apos;ll update you at each step.</p>
      </div>
    </form>
  );
}
