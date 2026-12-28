"use client";
import { useRouter } from "next/navigation";
import { Icon } from "./Icon";
import { MOCK } from "@/lib/actions";
import { createClient } from "@/lib/supabase/client";
import { btnGhost } from "@/lib/ui";

export function SignOut() {
  const router = useRouter();
  return (
    <button className={`${btnGhost} w-full text-error`} onClick={async () => {
      if (!MOCK) await createClient().auth.signOut();
      router.replace("/login");
      router.refresh();
    }}><Icon name="log-out" size={18} className="mr-2" />Log out</button>
  );
}
