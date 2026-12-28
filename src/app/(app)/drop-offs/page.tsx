import Link from "next/link";
import { Icon } from "@/components/Icon";
import { NeedChips } from "@/components/NeedChips";
import { getInstitutions } from "@/lib/data";
import { institutionIcon, institutionImage } from "@/lib/images";
import { AREAS } from "@/lib/labels";

export const metadata = { title: "Drop-off points · Toa" };

export default async function DropOffs({ searchParams }: { searchParams: Promise<{ area?: string }> }) {
  const { area } = await searchParams;
  const all = await getInstitutions();
  const list = area ? all.filter((i) => i.area === area) : all;
  const areas = AREAS.filter((a) => all.some((i) => i.area === a));

  const chip = (on: boolean) =>
    `flex h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition ${on ? "bg-primary text-on-primary shadow-card" : "surface text-on-surface-variant"}`;

  return (
    <main>
      <h1 className="font-display text-[28px] font-bold leading-[34px]">Drop-off points</h1>
      <p className="mt-1 text-on-surface-variant">Vetted institutions near you, and what they need right now.</p>

      <nav aria-label="Filter by area" className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        <Link href="/drop-offs" className={chip(!area)}><Icon name="pin" size={16} />All areas</Link>
        {areas.map((a) => <Link key={a} href={`/drop-offs?area=${a}`} className={chip(area === a)}>{a}</Link>)}
      </nav>

      {!list.length ? (
        <div className="surface mt-6 flex flex-col items-center rounded-[20px] p-8 text-center"><Icon name="pin" size={36} className="text-primary" /><p className="mt-3 text-on-surface-variant">No drop-off points in this area yet.</p></div>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
          {list.map((i) => (
            <li key={i.id}>
              <Link href={`/drop-offs/${i.id}`} className="surface block h-full overflow-hidden rounded-[20px] transition hover:-translate-y-0.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={institutionImage(i.type)} alt="" width={480} height={112} loading="lazy" className="h-28 w-full object-cover" />
                <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="flex items-center gap-2 font-display text-lg font-semibold"><Icon name={institutionIcon(i.type)} size={20} className="text-primary" />{i.name}</h2>
                  <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                    i.accepting ? "bg-secondary-container text-on-secondary-container" : "bg-surface-container text-outline"}`}>
                    {i.accepting ? "Accepting" : "Paused"}
                  </span>
                </div>
                <p className="mt-1 text-sm capitalize text-on-surface-variant">{i.type} · {i.area}</p>
                <div className="mt-3"><NeedChips needs={i.needs} /></div>
                <p className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-secondary"><Icon name="heart" size={16} />{i.handedOver} items handed on</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
