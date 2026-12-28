import { Icon } from "@/components/Icon";
import { GiveForm } from "@/components/GiveForm";
import { getInstitutions } from "@/lib/data";

export const metadata = { title: "Give an item · Toa" };

export default async function Give({ searchParams }: { searchParams: Promise<{ to?: string }> }) {
  const { to } = await searchParams;
  const institutions = await getInstitutions();
  return (
    <main>
      <h1 className="flex items-center gap-3 font-display text-[28px] font-bold leading-[34px]"><span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/15 text-primary"><Icon name="gift" size={24} /></span>Give an item</h1>
      <p className="mt-1 text-on-surface-variant">Tell us what you have, then pick where to drop it off.</p>
      <GiveForm institutions={institutions} preselect={to} />
    </main>
  );
}
