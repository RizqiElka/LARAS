import { cn } from "@/lib/utils";

export const INPUT_CLASS =
  "h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#7a1329] focus:ring-2 focus:ring-[#7a1329]/15 disabled:bg-slate-50 disabled:text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:disabled:bg-slate-800/50";

export const TEXTAREA_CLASS =
  "w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#7a1329] focus:ring-2 focus:ring-[#7a1329]/15 disabled:bg-slate-50 disabled:text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500";

export function FormField({ label, required, horizontal = false, children, className }) {
  if (horizontal) {
    return (
      <div className={cn("grid grid-cols-12 items-center gap-2", className)}>
        <label className="col-span-4 text-xs font-medium text-slate-700 dark:text-slate-300">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
        <div className="col-span-8">{children}</div>
      </div>
    );
  }

  return (
    <div className={cn("space-y-1", className)}>
      {label && (
        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}
      {children}
    </div>
  );
}
