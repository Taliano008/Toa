import Link from "next/link";
import { NeedsEditor } from "@/components/NeedsEditor";
import { StaffQueue } from "@/components/StaffQueue";
import { getStaffView } from "@/lib/data";
import { btn, card } from "@/lib/ui";

export const metadata = { title: "Institution · Toa" };

export default async function InstitutionDashboard() {
  const view = await getStaffView();
  if (!view) {
    return (
      <main className="mx-auto max-w-xl">
        <h1 className="font-display text-[28px] font-bold leading-[34px]">Institution dashboard</h1>
        <p className="mt-2 text-on-surface-variant">Your account isn&apos;t linked to an institution yet. Apply to join, or ask the Toa team to add you to one.</p>
        <Link href="/institution/apply" className={`${btn} mt-4`}>Register your institution</Link>
      </main>
    );
  }
  const { institution: i, donations } = view;
  const count = (s: string) => donations.filter((d) => d.status === s).length;

  return (
    <main>
      <p className="text-sm font-semibold capitalize text-on-surface-variant">{i.type} · {i.area}</p>
      <h1 className="font-display text-[28px] font-bold leading-[34px]">{i.name}</h1>

      <section className="mt-5 grid grid-cols-3 gap-3">
        {[["Incoming", count("pledged")], ["In store", count("dropped_off")], ["Handed over", count("handed_over")]].map(([l, v]) => (
          <div key={l} className="surface rounded-[20px] p-4"><p className="font-display text-3xl font-bold text-primary">{v}</p><p className="text-sm text-on-surface-variant">{l}</p></div>
        ))}
      </section>

      <section className={`${card} mt-4`}>
        <h2 className="font-display text-lg font-semibold">What you need now</h2>
        <p className="mb-3 text-sm text-on-surface-variant">Givers see these first when choosing where to drop off.</p>
        <NeedsEditor institutionId={i.id} initial={i.needs} />
      </section>

      <div className="mt-8"><StaffQueue initial={donations} /></div>
      <p className="mt-8 text-center text-sm text-on-surface-variant">
        Toa never records who receives an item. Marking it handed over is all we keep.
      </p>
    </main>
  );
}
