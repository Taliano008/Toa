import { STATUS_LABEL, type Status } from "@/lib/labels";

const STYLE: Record<Status, string> = {
  pledged: "bg-surface-container/80 text-on-surface-variant",
  dropped_off: "bg-primary/15 text-primary",
  handed_over: "bg-secondary-container text-on-secondary-container",
  cancelled: "bg-surface-container/80 text-outline",
  declined: "bg-error-container text-error",
};

export function StatusBadge({ status }: { status: Status }) {
  return <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${STYLE[status]}`}>{STATUS_LABEL[status]}</span>;
}
