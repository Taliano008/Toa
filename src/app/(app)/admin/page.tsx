import { AdminActions } from "@/components/AdminActions";
import { getAdminView } from "@/lib/data";

export const metadata = { title: "Admin · Toa" };

const DAY = 86_400_000;

export default async function Admin() {
  const view = await getAdminView();
  if (!view) {
    return (
      <main className="mx-auto max-w-xl">
        <h1 className="font-display text-[28px] font-bold leading-[34px]">Admin</h1>
        <p role="alert" className="mt-2 text-on-surface-variant">You don&apos;t have access to this page.</p>
      </main>
    );
  }
  const { pending, institutions, donations } = view;

  const live = donations.filter((d) => d.status !== "cancelled");
  const handed = donations.filter((d) => d.status === "handed_over");
  const rate = live.length ? Math.round((handed.length / live.length) * 100) : 0;
  const days = handed.filter((d) => d.droppedAt && d.handedAt)
    .map((d) => (new Date(d.handedAt!).getTime() - new Date(d.droppedAt!).getTime()) / DAY).sort((a, b) => a - b);
  const median = days.length ? days[Math.floor(days.length / 2)] : null;

  const metrics = [
    { l: "Items pledged", v: String(live.length), t: "" },
    { l: "Handed over", v: `${rate}%`, t: "Target 70%+" },
    { l: "Median days to hand over", v: median === null ? "–" : median.toFixed(1), t: "Target 7 or fewer" },
    { l: "Items handed over", v: String(handed.length), t: "Target 300" },
  ];

  return (
    <main>
      <h1 className="font-display text-[28px] font-bold leading-[34px]">Admin</h1>

      <section className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Pilot metrics">
        {metrics.map((m) => (
          <div key={m.l} className="surface rounded-[20px] p-4">
            <p className="font-display text-3xl font-bold text-primary">{m.v}</p>
            <p className="text-sm text-on-surface-variant">{m.l}</p>
            {m.t && <p className="mt-1 text-xs text-outline">{m.t}</p>}
          </div>
        ))}
      </section>

      <section className="mt-8">
        <h2 className="font-display text-xl font-semibold">Applications <span className="text-on-surface-variant">({pending.length})</span></h2>
        {!pending.length ? <p className="mt-2 text-on-surface-variant">No applications waiting.</p> : (
          <ul className="mt-3 grid gap-3 md:grid-cols-2">
            {pending.map((i) => (
              <li key={i.id} className="surface rounded-[20px] p-4">
                <p className="font-display font-semibold">{i.name}</p>
                <p className="text-sm capitalize text-on-surface-variant">{i.type} · {i.area}</p>
                <p className="text-sm text-on-surface-variant">{i.address} · {i.hours}</p>
                {i.contactName && <p className="text-sm text-on-surface-variant">Contact: {i.contactName}</p>}
                <AdminActions inst={i} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-8">
        <h2 className="font-display text-xl font-semibold">Institutions</h2>
        <ul className="mt-3 grid gap-3 md:grid-cols-2">
          {institutions.map((i) => (
            <li key={i.id} className="surface rounded-[20px] p-4">
              <p className="font-display font-semibold">{i.name}</p>
              <p className="text-sm text-on-surface-variant">{i.area} · {i.handedOver} handed on · {i.status}</p>
              <AdminActions inst={i} />
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
