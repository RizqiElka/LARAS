export function TableEmpty({ colSpan, loading, emptyText = "Belum ada data." }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-5 py-10 text-center text-xs text-slate-400">
        {loading ? "Memuat data..." : emptyText}
      </td>
    </tr>
  );
}

export function CardEmpty({ loading, emptyText = "Belum ada data." }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-xs text-slate-400 dark:border-slate-800 dark:bg-slate-900">
      {loading ? "Memuat data..." : emptyText}
    </div>
  );
}
