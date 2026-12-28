import { ApplyForm } from "@/components/ApplyForm";

export const metadata = { title: "Register an institution · Toa" };

export default function Apply() {
  return (
    <main className="mx-auto max-w-xl">
      <h1 className="font-display text-[28px] font-bold leading-[34px]">Register your institution</h1>
      <p className="mt-1 text-on-surface-variant">Churches, campus welfare offices, mosques and chamas can join. We vet every application before it goes live.</p>
      <ApplyForm />
    </main>
  );
}
