import type { Category, Condition, Status } from "./labels";

export type Institution = {
  id: string;
  name: string;
  type: string;
  area: string;
  address: string;
  hours: string;
  accepting: boolean;
  status: "pending" | "approved" | "suspended";
  needs: Category[];
  handedOver: number;
  contactName?: string;
};

export type Donation = {
  id: string;
  ref: string;
  title: string;
  category: Category;
  qty: number;
  condition: Condition;
  notes?: string | null;
  status: Status;
  pledgedAt: string;
  droppedAt?: string | null;
  handedAt?: string | null;
  declineReason?: string | null;
  institution: Pick<Institution, "id" | "name" | "area" | "address" | "hours">;
  giverPhone?: string; // only ever populated for the institution the item was pledged to
};
