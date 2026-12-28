import type { Category } from "./labels";

export const categoryImage = (c: Category) => `/images/cat-${c}.svg`;
export const institutionImage = (type: string) =>
  `/images/inst-${["church", "campus", "mosque", "chama"].includes(type) ? type : "other"}.svg`;
export const institutionIcon = (type: string) =>
  (["church", "campus", "mosque", "chama"].includes(type) ? type : "building") as "church" | "campus" | "mosque" | "chama" | "building";
