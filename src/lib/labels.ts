export const CATEGORIES = ["clothes", "food", "books", "toiletries", "bedding", "other"] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABEL: Record<Category, string> = {
  clothes: "Clothes",
  food: "Food",
  books: "Books",
  toiletries: "Toiletries",
  bedding: "Bedding",
  other: "Other",
};
export const CATEGORY_ICON: Record<Category, string> = {
  clothes: "👕",
  food: "🍞",
  books: "📚",
  toiletries: "🧴",
  bedding: "🛏️",
  other: "📦",
};

export const CONDITIONS = ["new_sealed", "gently_used", "clean_wearable"] as const;
export type Condition = (typeof CONDITIONS)[number];
export const CONDITION_LABEL: Record<Condition, string> = {
  new_sealed: "New or sealed",
  gently_used: "Gently used",
  clean_wearable: "Clean and wearable",
};

export type Status = "pledged" | "dropped_off" | "handed_over" | "cancelled" | "declined";
export const STATUS_LABEL: Record<Status, string> = {
  pledged: "Pledged",
  dropped_off: "Dropped off",
  handed_over: "Handed over",
  cancelled: "Cancelled",
  declined: "Turned down",
};

export const AREAS = ["Kilimani", "CBD", "Mathare", "Rongai", "Westlands", "Kasarani"];

// Fixed locale and zone so server and client render the same text.
export function fmtDate(iso?: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Africa/Nairobi" });
}
export function directionsUrl(name: string, address: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${address} Nairobi`)}`;
}
