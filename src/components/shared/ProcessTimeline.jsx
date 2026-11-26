import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export const DEFAULT_TIMELINE_STEPS = [
  { step: 1, title: "Surat Tugas", desc: "Surat tugas dibuat" },
  { step: 2, title: "SPPD & Biaya", desc: "SPPD & rincian biaya" },
  { step: 3, title: "Laporan Dinas", desc: "Isi laporan & foto" },
  { step: 4, title: "Verifikasi", desc: "Pemeriksaan sekretaris" },
];

export function getTimelineActiveStep(status) {
  switch (status) {
    case "Surat tugas dibuat":
      return 1;
    case "Perhitungan/SPPD disusun":
    case "Menunggu laporan":
      return 2;
    case "Laporan lengkap":
    case "Menunggu verifikasi":
    case "Revisi":
      return 3;
    case "Selesai":
      return 5;
    default:
      return 1;
  }
}

export default function ProcessTimeline({
  steps = DEFAULT_TIMELINE_STEPS,
  status,
  activeStep,
  compact = false,
}) {
  const resolvedActive = activeStep ?? getTimelineActiveStep(status);

  return (
    <div
      className={cn(
        "rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900",
        compact ? "px-3 py-3" : "px-4 py-5 shadow-sm sm:px-6"
      )}
    >
      <div className="grid grid-cols-1 gap-2 md:grid-cols-4 md:gap-0">
        {steps.map((item, idx) => {
          const isFirst = idx === 0;
          const isLast = idx === steps.length - 1;
          const isDone = item.step < resolvedActive;
          const isCurrent = item.step === resolvedActive;
          const isFilled = isDone || isCurrent;

          const content = (
            <div
              className={cn(
                "group relative flex h-full flex-col items-center rounded-xl border text-center transition-all",
                compact ? "px-2 py-2.5" : "px-3 py-4",
                isCurrent
                  ? "border-slate-200 bg-slate-50/70 dark:border-slate-700 dark:bg-slate-800/50"
                  : "border-transparent hover:border-slate-200 hover:bg-slate-50/70 dark:hover:border-slate-700 dark:hover:bg-slate-800/50"
              )}
            >
              <div className="flex w-full items-center">
                <div
                  className={cn(
                    "hidden h-[2px] flex-1 md:block",
                    isFirst
                      ? "bg-transparent"
                      : isFilled || isDone
                      ? "bg-[#7a1329] dark:bg-rose-500"
                      : "bg-slate-200 dark:bg-slate-700"
                  )}
                />

                <div
                  className={cn(
                    "relative z-10 flex shrink-0 items-center justify-center rounded-full transition-transform group-hover:scale-105",
                    compact ? "h-6 w-6" : "h-8 w-8",
                    isFilled
                      ? "bg-[#7a1329] text-white shadow-sm dark:bg-rose-600"
                      : "border-2 border-[#7a1329]/45 bg-white text-[#7a1329] ring-4 ring-[#7a1329]/10 dark:border-rose-400/50 dark:bg-slate-900 dark:text-rose-400 dark:ring-rose-500/15"
                  )}
                >
                  <Check className={cn("stroke-[2.5]", compact ? "h-3.5 w-3.5" : "h-4 w-4")} />
                </div>

                <div
                  className={cn(
                    "hidden h-[2px] flex-1 md:block",
                    isLast
                      ? "bg-transparent"
                      : isDone
                      ? "bg-[#7a1329] dark:bg-rose-500"
                      : "bg-slate-200 dark:bg-slate-700"
                  )}
                />
              </div>

              <h3
                className={cn(
                  "font-semibold text-slate-900 dark:text-slate-100",
                  compact ? "mt-2 text-xs" : "mt-3 text-sm"
                )}
              >
                {item.title}
              </h3>
              <p
                className={cn(
                  "leading-relaxed text-slate-500 dark:text-slate-400",
                  compact ? "mt-0.5 text-[11px]" : "mt-1 text-xs"
                )}
              >
                {item.desc}
              </p>
            </div>
          );

          return item.to ? (
            <Link key={item.step} to={item.to} className="block h-full">
              {content}
            </Link>
          ) : (
            <div key={item.step} className="h-full">
              {content}
            </div>
          );
        })}
      </div>
    </div>
  );
}
