"use client";
import { useState } from "react";
import { CategoryThumb } from "@/components/Thumb";
import { ConfirmButton } from "@/components/ConfirmButton";
import { Icon } from "@/components/Icon";
import { StatusBadge } from "@/components/StatusBadge";
import { rpc } from "@/lib/actions";
import { CATEGORY_LABEL, fmtDate, type Status } from "@/lib/labels";
import type { Donation } from "@/lib/types";
import { btnSmall, input } from "@/lib/ui";

export function StaffQueue({ initial }: { initial: Donation[] }) {
  const [items, setItems] = useState(initial);
  const [declining, setDeclining] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function patch(id: string, p: Partial<Donation>) {
    setItems((xs) => xs.map((x) => (x.id === id ? { ...x, ...p } : x)));
  }
  async function run(id: string, fn: string, args: Record<string, unknown>, next: Partial<Donation>) {
    setBusy(id); setError(null);
    const r = await rpc(fn, { p_id: id, ...args });
    setBusy(null);
    if (!r.ok) return setError(r.message);
    patch(id, next); setDeclining(null); setReason("");
  }

  const groups: { title: string; status: Status; empty: string }[] = [
    { title: "Incoming pledges", status: "pledged", empty: "No pledges waiting." },
    { title: "In store", status: "dropped_off", empty: "Nothing in store." },
    { title: "Handed over", status: "handed_over", empty: "Nothing handed over yet." },
  ];

  return (
    <div className="space-y-8">
      {error && <p role="alert" aria-live="assertive" className="rounded-[12px] bg-error-container px-3 py-2 text-error">{error}</p>}
      {groups.map((g) => {
        const rows = items.filter((i) => i.status === g.status);
        return (
          <section key={g.status}>
            <h2 className="font-display text-xl font-semibold">{g.title} <span className="text-on-surface-variant">({rows.length})</span></h2>
            {!rows.length ? <p className="mt-2 text-on-surface-variant">{g.empty}</p> : (
              <ul className="mt-3 grid gap-3 md:grid-cols-2">
                {rows.map((d) => (
                  <li key={d.id} className="surface rounded-[20px] p-4">
                    <div className="flex items-start gap-3">
                      <CategoryThumb category={d.category} className="h-12 w-12" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <span className="font-display font-semibold">{d.title}</span>
                          <StatusBadge status={d.status} />
                        </div>
                        <p className="mt-1 flex items-center gap-1.5 text-sm text-on-surface-variant">
                          <Icon name={d.category} size={14} /> {CATEGORY_LABEL[d.category]} · qty {d.qty} · pledged {fmtDate(d.pledgedAt)}
                        </p>
                      </div>
                    </div>
                    {d.giverPhone && <p className="text-sm text-on-surface-variant">Giver: {d.giverPhone}</p>}
                    <p className="mt-1 font-mono text-xs text-outline">#{d.ref}</p>

                    {declining === d.id ? (
                      <form className="mt-3 space-y-2" onSubmit={(e) => { e.preventDefault(); run(d.id, "decline_item", { p_reason: reason }, { status: "declined", declineReason: reason }); }}>
                        <label className="block text-sm font-semibold">Reason for turning it down
                          <input className={`${input} mt-1`} name="reason" autoComplete="off" maxLength={200} value={reason} onChange={(e) => setReason(e.target.value)} required />
                        </label>
                        <div className="flex gap-2">
                          <button className={`${btnSmall} bg-error text-background`} disabled={busy === d.id}>Turn down</button>
                          <button type="button" className={`${btnSmall} surface`} onClick={() => setDeclining(null)}>Back</button>
                        </div>
                      </form>
                    ) : g.status !== "handed_over" && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {d.status === "pledged" ? (
                          <button className={`${btnSmall} bg-primary text-on-primary`} disabled={busy === d.id}
                            onClick={() => run(d.id, "confirm_drop_off", {}, { status: "dropped_off", droppedAt: new Date().toISOString() })}><Icon name="check" size={16} className="mr-1.5" />Confirm drop-off</button>
                        ) : (
                          <ConfirmButton question="Handed over to someone in need?" confirmLabel="Yes, handed over" disabled={busy === d.id}
                            className={`${btnSmall} bg-secondary text-background`} confirmClassName={`${btnSmall} bg-secondary text-background`}
                            onConfirm={() => run(d.id, "mark_handed_over", {}, { status: "handed_over", handedAt: new Date().toISOString() })}><Icon name="heart" size={16} className="mr-1.5" />Mark handed over</ConfirmButton>
                        )}
                        <button className={`${btnSmall} surface text-error`} onClick={() => setDeclining(d.id)}><Icon name="x" size={16} className="mr-1.5" />Turn down</button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
