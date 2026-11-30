import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { ChevronDown } from "lucide-react";

export default function SearchSelect({
    options = [],
    value,
    onChange,
    valueKey = "id",
    labelKey = "nama",
    secondaryKey,
    searchKeys,
    placeholder = "Pilih data",
    searchPlaceholder = "Cari...",
    emptyText = "Data tidak ditemukan.",
    invalid = false,
    disabled = false,
    id,
}) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 0 });
    const wrapRef = useRef(null);
    const menuRef = useRef(null);

    const selected = options.find((o) => String(o[valueKey]) === String(value ?? ""));

    const close = () => {
        setOpen(false);
        setQuery("");
    };

    useEffect(() => {
        if (!open) return;
        const updatePos = () => {
            if (!wrapRef.current) return;
            const rect = wrapRef.current.getBoundingClientRect();
            setMenuPos({
                top: rect.bottom + 4,
                left: rect.left,
                width: rect.width,
            });
        };
        updatePos();
        window.addEventListener("resize", updatePos);
        window.addEventListener("scroll", updatePos, true);
        return () => {
            window.removeEventListener("resize", updatePos);
            window.removeEventListener("scroll", updatePos, true);
        };
    }, [open]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            const inWrap = wrapRef.current && wrapRef.current.contains(e.target);
            const inMenu = menuRef.current && menuRef.current.contains(e.target);
            if (!inWrap && !inMenu) close();
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const getSearchText = (o) => {
        const keys = searchKeys && searchKeys.length ? searchKeys : Object.keys(o);
        return keys
            .map((k) => o[k])
            .filter((v) => typeof v === "string" || typeof v === "number")
            .join(" ")
            .toLowerCase();
    };

    const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
    const filtered = tokens.length
        ? options.filter((o) => {
              const text = getSearchText(o);
              return tokens.every((t) => text.includes(t));
          })
        : options;

    return (
        <div ref={wrapRef} className="relative">
            <button
                id={id}
                type="button"
                disabled={disabled}
                onClick={() => setOpen((o) => !o)}
                aria-invalid={invalid}
                className="flex h-10 w-full items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 text-left text-sm text-slate-900 shadow-sm disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-[#7a1329] dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100"
            >
                <span className={`truncate ${selected ? "" : "text-slate-400 dark:text-slate-500"}`}>
                    {selected ? selected[labelKey] : placeholder}
                </span>
                <ChevronDown
                    className={`ml-2 h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
                />
            </button>

            {open &&
                createPortal(
                    <div
                        ref={menuRef}
                        style={{
                            position: "fixed",
                            top: menuPos.top,
                            left: menuPos.left,
                            width: menuPos.width,
                        }}
                        className="z-[9999] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900"
                    >
                        <div className="border-b border-slate-100 p-2 dark:border-slate-800">
                            <input
                                autoFocus
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                onKeyDown={(e) => e.key === "Escape" && close()}
                                placeholder={searchPlaceholder}
                                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-[#7a1329] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                            />
                        </div>
                        <ul className="max-h-56 overflow-y-auto py-1">
                            {filtered.length === 0 && (
                                <li className="px-3 py-2 text-sm text-slate-400 dark:text-slate-500">
                                    {emptyText}
                                </li>
                            )}
                            {filtered.map((o) => {
                                const optValue = String(o[valueKey]);
                                const isSelected = optValue === String(value ?? "");
                                const secondary = secondaryKey ? o[secondaryKey] : "";
                                return (
                                    <li
                                        key={optValue}
                                        onClick={() => {
                                            onChange(optValue);
                                            close();
                                        }}
                                        title={o[labelKey] + (o.instansi ? ` (${o.instansi})` : "")}
                                        className={`flex cursor-pointer items-center justify-between gap-3 px-3 py-2 text-sm hover:bg-[#7a1329]/10 hover:text-[#7a1329] dark:hover:bg-[#7a1329]/20 dark:hover:text-[#e07a8f] ${
                                            isSelected
                                                ? "bg-[#7a1329]/10 font-medium text-[#7a1329] dark:text-[#e07a8f]"
                                                : "text-slate-700 dark:text-slate-200"
                                        }`}
                                    >
                                        <div className="min-w-0 flex-1">
                                            <span className="truncate block font-medium">{o[labelKey]}</span>
                                            {o.is_eksternal && (
                                                <span className="text-[11px] text-amber-600 dark:text-amber-400 block truncate">
                                                    {o.instansi || "Luar Instansi"} {o.jabatan ? `• ${o.jabatan}` : ""}
                                                </span>
                                            )}
                                        </div>
                                        {secondary ? (
                                            <span className="shrink-0 text-xs opacity-70">{secondary}</span>
                                        ) : null}
                                    </li>
                                );
                            })}
                        </ul>
                    </div>,
                    document.body
                )}
        </div>
    );
}
