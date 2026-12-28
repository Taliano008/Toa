import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import { NeedChips } from "@/components/NeedChips";
import { getInstitution } from "@/lib/data";
import { institutionIcon, institutionImage } from "@/lib/images";
import { directionsUrl } from "@/lib/labels";
import { btn, btnGhost, card } from "@/lib/ui";

export default async function DropOff({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const i = await getInstitution(id);
  if (!i) notFound();

  return (
    <main className="mx-auto max-w-2xl">
      <Link href="/drop-offs" className="inline-flex h-11 items-center gap-1 text-primary"><Icon name="arrow-left" size={18} />All drop-off points</Link>
      <section className="surface-strong overflow-hidden rounded-[28px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={institutionImage(i.type)} alt="" width={720} height={192} className="h-36 w-full object-cover sm:h-48" />
        <div className="p-6">
        <p className="flex items-center gap-1.5 text-sm font-semibold capitalize text-on-surface-variant"><Icon name={institutionIcon(i.type)} size={16} />{i.type} · {i.area}</p>
        <h1 className="mt-1 font-display text-[28px] font-bold leading-[34px]">{i.name}</h1>
        <p className="mt-2 flex items-center gap-1.5 font-semibold text-secondary"><Icon name="heart" size={18} />{i.handedOver} items handed on</p>
        {!i.accepting && (
          <p role="status" className="mt-3 rounded-[12px] bg-error-container px-3 py-2 text-sm text-error">
            This drop-off point has paused new pledges while its store is full.
          </p>
        )}
        </div>
      </section>

      <section className={`${card} mt-4`}>
        <h2 className="flex items-center gap-2 font-display text-lg font-semibold"><Icon name="clipboard" className="text-primary" />Needs right now</h2>
        <div className="mt-2"><NeedChips needs={i.needs} /></div>
      </section>

      <section className={`${card} mt-4 space-y-3`}>
        <div className="flex gap-3"><Icon name="pin" className="mt-0.5 text-primary" /><div><h2 className="text-sm font-semibold text-on-surface-variant">Address</h2><p>{i.address}</p></div></div>
        <div className="flex gap-3"><Icon name="clock" className="mt-0.5 text-primary" /><div><h2 className="text-sm font-semibold text-on-surface-variant">Opening hours</h2><p>{i.hours}</p></div></div>
      </section>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        {i.accepting && <Link href={`/give?to=${i.id}`} className={btn}><Icon name="gift" size={20} className="mr-2" />Give an item here</Link>}
        <a href={directionsUrl(i.name, i.address)} target="_blank" rel="noopener noreferrer" className={btnGhost}><Icon name="navigation" size={20} className="mr-2" />Get directions</a>
      </div>
    </main>
  );
}
