import Link from "next/link";
import { SignOut } from "@/components/SignOut";
import { ThemeToggle } from "@/components/ThemeToggle";
import { getMyDonations, getProfile } from "@/lib/data";
import { card } from "@/lib/ui";

export const metadata = { title: "Profile · Toa" };

export default async function Profile() {
  const [profile, items] = await Promise.all([getProfile(), getMyDonations()]);
  const given = items.filter((i) => i.status !== "cancelled" && i.status !== "declined").length;
  const reached = items.filter((i) => i.status === "handed_over").length;
  const link = "flex min-h-12 items-center justify-between py-2 font-semibold";

  return (
    <main className="mx-auto max-w-2xl">
      <h1 className="font-display text-[28px] font-bold leading-[34px]">Profile</h1>
      <p className="mt-1 text-on-surface-variant">{profile?.phone ?? "Signed in"}</p>

      <section className="mt-5 grid grid-cols-2 gap-3">
        <div className="surface rounded-[20px] p-4"><p className="font-display text-3xl font-bold text-primary">{given}</p><p className="text-sm text-on-surface-variant">Items given</p></div>
        <div className="surface rounded-[20px] p-4"><p className="font-display text-3xl font-bold text-secondary">{reached}</p><p className="text-sm text-on-surface-variant">Reached someone</p></div>
      </section>

      <section className={`${card} mt-4`}>
        <h2 className="font-display text-lg font-semibold">Appearance</h2>
        <p className="mb-3 text-sm text-on-surface-variant">System follows your device setting.</p>
        <ThemeToggle variant="segmented" />
      </section>

      {(profile?.role === "staff" || profile?.role === "admin") && (
        <section className={`${card} mt-4 divide-y divide-outline-variant/40`}>
          <Link href="/institution" className={link}>Institution dashboard <span aria-hidden>→</span></Link>
          {profile.role === "admin" && <Link href="/admin" className={link}>Admin <span aria-hidden>→</span></Link>}
        </section>
      )}
      <section className={`${card} mt-4`}>
        <Link href="/institution/apply" className={link}>Register your institution <span aria-hidden>→</span></Link>
      </section>

      <div className="mt-6"><SignOut /></div>
    </main>
  );
}
