import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import { CancelPledge } from "@/components/CancelPledge";
import { StatusBadge } from "@/components/StatusBadge";
import { categoryImage } from "@/lib/images";
import { getMyDonation } from "@/lib/data";
import { CATEGORY_ICON, CATEGORY_LABEL, CONDITION_LABEL, directionsUrl, fmtDate } from "@/lib/labels";
import { btnGhost, card } from "@/lib/ui";

export default async function ItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = await getMyDonation(id);
  if (!d) notFound();

  const steps = [
    { name: "Pledged", at: d.pledgedAt, done: true },
    { name: "Dropped off", at: d.droppedAt, done: d.status === "dropped_off" || d.status === "handed_over" },
    { name: "Handed over", at: d.handedAt, done: d.status === "handed_over" },
  ];
  const ended = d.status === "cancelled" || d.status === "declined";

  return (
    <main className="mx-auto max-w-2xl">
      <Link href="/" className="inline-flex h-11 items-center gap-1 text-primary"><Icon name="arrow-left" size={18} />Your items</Link>

      <section className="surface-strong overflow-hidden rounded-[28px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={categoryImage(d.category)} alt="" width={720} height={192} className="h-36 w-full object-cover sm:h-48" />
        <div className="p-6">
        <div className="flex items-start justify-between gap-3">
          <h1 className="font-display text-[26px] font-bold leading-[32px]">{d.title}</h1>
          <StatusBadge status={d.status} />
        </div>
        <p className="mt-2 text-on-surface-variant">
          {CATEGORY_ICON[d.category]} {CATEGORY_LABEL[d.category]} · {d.qty} {d.qty === 1 ? "item" : "items"} · {CONDITION_LABEL[d.condition]}
        </p>
        {d.notes && <p className="mt-2">{d.notes}</p>}
        <p className="mt-3 font-mono text-xs text-outline">#{d.ref}</p>
        </div>
      </section>

      {d.status === "declined" && (
        <section role="status" className="mt-4 rounded-[20px] bg-error-container p-4 text-error">
          <h2 className="flex items-center gap-2 font-semibold"><Icon name="x" size={18} />The drop-off point turned this item down</h2>
          <p className="mt-1">{d.declineReason}</p>
        </section>
      )}
      {d.status === "cancelled" && <p role="status" className="mt-4 text-on-surface-variant">You cancelled this pledge.</p>}

      {!ended && (
        <section className={`${card} mt-4`} aria-label="Progress">
          <ol className="space-y-4">
            {steps.map((s, i) => (
              <li key={s.name} className="flex items-center gap-3">
                <span aria-hidden className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                  s.done ? "bg-secondary text-background" : "border border-outline-variant text-outline"}`}>
                  {s.done ? <Icon name="check" size={16} /> : i + 1}
                </span>
                <div>
                  <p className={`font-semibold ${s.done ? "" : "text-on-surface-variant"}`}>{s.name}</p>
                  <p className="text-sm text-on-surface-variant">{s.done ? fmtDate(s.at) : "Waiting"}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-4 flex items-start gap-2 border-t border-outline-variant/50 pt-3 text-sm text-on-surface-variant">
            <Icon name="eye-off" size={18} className="mt-0.5" />
            The drop-off point passes your item on privately. You will never see who received it.
          </p>
        </section>
      )}

      <section className={`${card} mt-4`}>
        <h2 className="flex items-center gap-2 font-display text-lg font-semibold"><Icon name="pin" className="text-primary" />Drop-off point</h2>
        <p className="mt-1 font-semibold">{d.institution.name}</p>
        <p className="text-on-surface-variant">{d.institution.address}</p>
        <p className="text-on-surface-variant">{d.institution.hours}</p>
        <a href={directionsUrl(d.institution.name, d.institution.address)} target="_blank" rel="noopener noreferrer"
          className={`${btnGhost} mt-3`}><Icon name="navigation" size={20} className="mr-2" />Get directions</a>
      </section>

      {d.status === "pledged" && <div className="mt-6"><CancelPledge id={d.id} /></div>}
    </main>
  );
}
