import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Sticker } from "@/components/Sticker";
import { StatusBadge } from "@/components/StatusBadge";
import { CategoryThumb } from "@/components/Thumb";
import { getMyDonations } from "@/lib/data";
import { btn } from "@/lib/ui";

const pill = "inline-flex h-12 items-center justify-center rounded-full px-6 font-semibold transition active:scale-[0.98]";

export default async function Home() {
  const items = (await getMyDonations()).slice(0, 10);
  const handedOver = items.filter((i) => i.status === "handed_over").length;
  const active = items.filter((i) => i.status === "pledged" || i.status === "dropped_off").length;

  return (
    <main>
      {/* Hero: big serif, stickers scattered around it */}
      <section className="tile-sky relative overflow-hidden rounded-[32px] px-6 pb-14 pt-20 text-center sm:pb-20 sm:pt-24 lg:pt-28">
        <Sticker name="heart" size={56} rotate={-14} className="absolute left-[6%] top-[8%] sm:!h-20 sm:!w-20" />
        <Sticker name="sun" size={52} rotate={10} className="absolute right-[7%] top-[6%] sm:!h-[72px] sm:!w-[72px]" />
        <Sticker name="bread" size={54} rotate={8} className="absolute bottom-[6%] left-[5%] sm:!h-20 sm:!w-20" />
        <Sticker name="shirt" size={54} rotate={-9} className="absolute bottom-[8%] right-[5%] sm:!h-20 sm:!w-20" />
        <Sticker name="asante" size={50} rotate={-8} className="absolute left-[3%] top-[44%] hidden sm:block" />
        <Sticker name="books" size={74} rotate={12} className="absolute right-[3%] top-[40%] hidden md:block" />
        <Sticker name="smile" size={60} rotate={-6} className="absolute left-[24%] top-[7%] hidden lg:block" />
        <Sticker name="flower" size={60} rotate={14} className="absolute right-[24%] top-[8%] hidden lg:block" />

        <p className="relative font-semibold uppercase tracking-[0.14em] text-sm muted">Nairobi · Pilot</p>
        <h1 className="relative mx-auto mt-3 max-w-[11ch] font-display text-[52px] font-extrabold leading-[0.95] sm:text-7xl lg:text-[88px]">
          Give a little.
        </h1>
        <p className="relative mx-auto mt-5 max-w-md text-lg muted">
          Take what you don&apos;t need to a church or campus office we trust. They&apos;ll pass it on, quietly. You never have to meet anyone.
        </p>
        <div className="relative mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/give" className={`${pill} bg-ink text-on-ink`}><Icon name="gift" size={20} className="mr-2" />Give an item</Link>
          <Link href="/drop-offs" className={`${pill} surface text-on-background`}>Find a drop-off</Link>
        </div>
      </section>

      {/* Bento */}
      <section className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4" aria-label="Ways to use Toa">
        <Link href="/give" className="tile-ochre group relative col-span-2 flex min-h-[260px] flex-col justify-between overflow-hidden rounded-[28px] p-6 lg:row-span-2 lg:min-h-[420px]">
          <div>
            <h2 className="font-display text-3xl font-extrabold leading-tight lg:text-4xl">Got something<br />to pass on?</h2>
            <p className="mt-2 max-w-xs muted">Clothes, books, food or toiletries. Snap a photo, pick a drop-off, done in a minute.</p>
          </div>
          <div className="relative flex items-end justify-between">
            <span className="inline-flex h-11 items-center rounded-full bg-ink px-5 font-semibold text-on-ink">Give an item →</span>
            <div className="relative h-24 w-40 lg:h-32 lg:w-56">
              <Sticker name="gift" size={84} rotate={-8} className="absolute right-16 top-0 transition group-hover:-translate-y-1 lg:!h-28 lg:!w-28" />
              <Sticker name="bag" size={64} rotate={10} className="absolute bottom-0 right-0 lg:!h-24 lg:!w-24" />
            </div>
          </div>
        </Link>

        <Link href="/drop-offs" className="tile-sage relative col-span-2 flex min-h-[170px] flex-col justify-between overflow-hidden rounded-[28px] p-6">
          <div>
            <h2 className="font-display text-2xl font-extrabold">Drop-offs near you</h2>
            <p className="mt-1 max-w-[16rem] text-sm muted">Vetted churches and campus welfare offices, with hours and what they need right now.</p>
          </div>
          <Icon name="pin" size={26} />
          <Sticker name="heart" size={64} rotate={12} className="absolute -right-1 bottom-3 opacity-95" />
        </Link>

        <div className="tile-clay relative flex min-h-[170px] flex-col justify-between rounded-[28px] p-5">
          <h2 className="font-display text-xl font-extrabold leading-tight">Private by design</h2>
          <p className="text-sm muted">We never record who receives your gift. Not even us.</p>
        </div>

        <div className="surface-strong flex min-h-[170px] flex-col justify-between rounded-[28px] p-5">
          <p className="text-sm font-semibold text-on-surface-variant">Your giving</p>
          <div>
            <p className="font-display text-5xl font-extrabold leading-none tabular-nums text-primary">{handedOver}</p>
            <p className="mt-1 text-sm text-on-surface-variant">reached someone{active ? ` · ${active} on the way` : ""}</p>
          </div>
        </div>

        <div className="tile-ink col-span-2 rounded-[28px] p-6 lg:col-span-4 lg:p-8">
          <h2 className="font-display text-2xl font-extrabold lg:text-3xl">How a gift travels</h2>
          <ol className="mt-5 grid gap-5 sm:grid-cols-3">
            {[
              ["Tell us what you have", "A quick photo and a drop-off point near you."],
              ["Bring it in", "Hand it to the institution during opening hours. They check it in."],
              ["They pass it on", "You get a text when it arrives and when it's handed over. Asante."],
            ].map(([t, d], n) => (
              <li key={t} className="flex gap-4">
                <span className="font-display text-5xl font-extrabold leading-none text-ochre">{n + 1}</span>
                <div>
                  <p className="font-display text-lg font-bold">{t}</p>
                  <p className="mt-1 text-sm muted">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-3xl font-extrabold">Your items</h2>
        {!items.length ? (
          <div className="surface mt-4 flex flex-col items-center rounded-[28px] p-10 text-center">
            <Sticker name="gift" size={80} rotate={-6} />
            <p className="mt-5 max-w-xs text-on-surface-variant">Nothing here yet. When you give something, you&apos;ll follow it here until it finds a home.</p>
            <Link href="/give" className={`${btn} mt-5`}>Give your first item</Link>
          </div>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
            {items.map((i) => (
              <li key={i.id}>
                <Link href={`/items/${i.id}`} className="surface flex h-full gap-3 rounded-[24px] p-3 transition hover:-translate-y-0.5 hover:border-primary">
                  <CategoryThumb category={i.category} className="h-16 w-16" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-display text-lg font-bold leading-tight">{i.title}</span>
                      <StatusBadge status={i.status} />
                    </div>
                    <p className="mt-1 flex items-center gap-1 text-sm text-on-surface-variant"><Icon name="pin" size={14} />{i.institution.name} · {i.institution.area}</p>
                    <p className="mt-1 font-mono text-xs text-outline">#{i.ref}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
