"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ConfirmButton } from "./ConfirmButton";
import { Icon } from "./Icon";
import { rpc } from "@/lib/actions";
import { btnGhost } from "@/lib/ui";

export function CancelPledge({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function cancel() {
    setBusy(true);
    const r = await rpc("cancel_pledge", { p_id: id });
    setBusy(false);
    if (!r.ok) return setError("We couldn't cancel this pledge. It may already have been dropped off.");
    setDone(true);
    router.refresh();
  }

  if (done) return <p role="status" className="text-on-surface-variant">Pledge cancelled.</p>;
  return (
    <div>
      <ConfirmButton question="Cancel? The drop-off point will be told." confirmLabel="Yes, cancel pledge" disabled={busy}
        className={`${btnGhost} w-full text-error sm:w-auto`} confirmClassName="inline-flex h-11 items-center rounded-full bg-error px-4 text-sm font-semibold text-background"
        onConfirm={cancel}>
        {busy ? "Cancelling…" : <><Icon name="x" size={18} className="mr-2" />Cancel pledge</>}
      </ConfirmButton>
      {error && <p role="alert" className="mt-2 text-error">{error}</p>}
    </div>
  );
}
