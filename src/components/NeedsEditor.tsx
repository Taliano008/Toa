"use client";
import { useState } from "react";
import { MOCK } from "@/lib/actions";
import { createClient } from "@/lib/supabase/client";
import { Icon } from "./Icon";
import { CATEGORIES, CATEGORY_LABEL, type Category } from "@/lib/labels";

export function NeedsEditor({ institutionId, initial }: { institutionId: string; initial: Category[] }) {
  const [needs, setNeeds] = useState<Category[]>(initial);
  const [error, setError] = useState<string | null>(null);

  async function toggle(c: Category) {
    const on = needs.includes(c);
    setError(null);
    if (!MOCK) {
      const sb = createClient();
      const { error } = on
        ? await sb.from("needs").delete().eq("institution_id", institutionId).eq("category", c)
        : await sb.from("needs").insert({ institution_id: institutionId, category: c });
      if (error) return setError("We couldn't update your needs. Try again.");
    }
    setNeeds(on ? needs.filter((n) => n !== c) : [...needs, c]);
  }

  return (
    <div>
      <div role="group" aria-label="Categories you need now" className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button key={c} aria-pressed={needs.includes(c)} onClick={() => toggle(c)}
            className={`inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition ${
              needs.includes(c) ? "bg-secondary text-background shadow-card" : "surface text-on-surface-variant"}`}>
            <Icon name={c} size={16} /> {CATEGORY_LABEL[c]}
          </button>
        ))}
      </div>
      {error && <p role="alert" className="mt-2 text-error">{error}</p>}
    </div>
  );
}
