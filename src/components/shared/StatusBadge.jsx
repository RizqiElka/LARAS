import { STATUS_COLORS } from "@/lib/status";
import { cn } from "@/lib/utils";

export default function StatusBadge({ status, className }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        STATUS_COLORS[status] || "border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
        className
      )}
    >
      {status || "-"}
    </span>
  );
}
