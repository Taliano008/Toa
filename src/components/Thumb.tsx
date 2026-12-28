import { categoryImage } from "@/lib/images";
import type { Category } from "@/lib/labels";

/** Placeholder artwork for an item, by category. Decorative: the category is always named in text nearby. */
export function CategoryThumb({ category, className = "h-14 w-14" }: { category: Category; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={categoryImage(category)} alt="" width={64} height={64} loading="lazy" className={`${className} shrink-0 rounded-[14px] object-cover`} />;
}
