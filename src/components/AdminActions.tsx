"use client";
import { useState } from "react";
import { MOCK } from "@/lib/actions";
import { createClient } from "@/lib/supabase/client";
import type { Institution } from "@/lib/types";
import { ConfirmButton } from "@/components/ConfirmButton";
import { btnSmall } from "@/lib/ui";

type St = Institution["status"] | "rejected";

export function AdminActions({ inst }: { inst: Institution }) {
  const [status, setStatus] = useState<St>(inst.status);
  const [error, setError] = useState<string | null>(null);

  async function set(next: "approved" | "suspended" | "rejected") {
    setError(null);
    if (!MOCK) {
      const sb = createClient();
      // "rejected" is kept as suspended so the application is never shown to givers.
      const { error } = await sb.from("institutions").update({ status: next === "rejected" ? "suspended" : next }).eq("id", inst.id);
      if (error) return setError("That didn't save. Try again.");
    }
    setStatus(next);
  }

  return (
    <div className="mt-3">
      {status === "pending" && (
        <div className="flex flex-wrap gap-2">
          <ConfirmButton question="Approve and list publicly?" confirmLabel="Yes, approve" className={`${btnSmall} bg-secondary text-background`}
            confirmClassName={`${btnSmall} bg-secondary text-background`} onConfirm={() => set("approved")}>Approve</ConfirmButton>
          <ConfirmButton question="Reject this application?" confirmLabel="Yes, reject" className={`${btnSmall} surface text-error`}
            confirmClassName={`${btnSmall} bg-error text-background`} onConfirm={() => set("rejected")}>Reject</ConfirmButton>
        </div>
      )}
      {status === "approved" && (
        <ConfirmButton question="Hide from givers?" confirmLabel="Yes, suspend" className={`${btnSmall} surface text-error`}
          confirmClassName={`${btnSmall} bg-error text-background`} onConfirm={() => set("suspended")}>Suspend</ConfirmButton>
      )}
      {status === "suspended" && <button className={`${btnSmall} surface`} onClick={() => set("approved")}>Reinstate</button>}
      {status === "rejected" && <p role="status" className="text-sm text-on-surface-variant">Rejected.</p>}
      {error && <p role="alert" className="mt-2 text-error">{error}</p>}
    </div>
  );
}
