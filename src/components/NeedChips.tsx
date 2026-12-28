import { Icon } from "./Icon";
import { CATEGORY_LABEL, type Category } from "@/lib/labels";

export function NeedChips({ needs, highlight }: { needs: Category[]; highlight?: Category }) {
  if (!needs.length) return <span className="text-sm text-outline">No specific needs listed</span>;
  return (
    <ul className="flex flex-wrap gap-2">
      {needs.map((n) => (
        <li key={n} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
          n === highlight ? "bg-primary text-on-primary" : "bg-secondary-container/80 text-on-secondary-container"}`}>
          <Icon name={n} size={16} /> {CATEGORY_LABEL[n]}
        </li>
      ))}
    </ul>
  );
}
