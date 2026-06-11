// Reusable ERP-"madaniyat"-styled admin primitives.
// Mirrors mad_erp_frontend: Nunito Sans, primary #1f80f0, white cards,
// segmented Hammasi/Faol/Nofaol tabs, sortable table, status tags, pagination.

import { ReactNode, useMemo, useState } from "react";
import {
  Plus, Search, Settings2, MoreVertical, Pencil, Trash2,
  ChevronsUpDown, ChevronLeft, ChevronRight, Loader2, ArrowLeft, Check,
} from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/* ------------------------------------------------------------- header ----- */
export function ErpPageHeader({
  title, breadcrumb, onAdd, addLabel = "Qo'shish", right,
}: {
  title: string;
  breadcrumb?: string[];
  onAdd?: () => void;
  addLabel?: string;
  right?: ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-4 mb-5">
      <div>
        <h1 className="text-[22px] font-bold text-[#202224] dark:text-white">{title}</h1>
        {breadcrumb && (
          <div className="flex items-center gap-1.5 mt-1 text-[13px]">
            {breadcrumb.map((b, i) => (
              <span key={i} className="flex items-center gap-1.5">
                {i > 0 && <span className="text-[#d2d2d7]">/</span>}
                <span className={i === breadcrumb.length - 1 ? "text-[#1d1d1f] dark:text-white" : "text-[#86868b]"}>{b}</span>
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="flex items-center gap-2">
        {right}
        {onAdd && (
          <button
            onClick={onAdd}
            className="flex items-center gap-1.5 h-10 px-4 rounded-lg bg-[#1f80f0] hover:bg-[#1a72d8] text-white text-[14px] font-semibold shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" /> {addLabel}
          </button>
        )}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- card ----- */
export function ErpCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`bg-white dark:bg-[#273142] rounded-xl border border-[#e5e5e7] dark:border-[#313d4f] shadow-sm ${className}`}>
      {children}
    </div>
  );
}

/* ---------------------------------------------------------- status tag ----- */
export function ErpStatusTag({ active }: { active: boolean }) {
  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-md text-[13px] font-semibold ${
        active ? "bg-[#e6f4ea] text-[#1f9254]" : "bg-[#fdeaea] text-[#d92d20]"
      }`}
    >
      {active ? "Faol" : "Nofaol"}
    </span>
  );
}

/* ---------------------------------------------------- form page chrome ----- */
// Shared input styling for ERP form fields.
export const erpInputClass =
  "w-full h-10 px-3 rounded-lg border border-[#b9b9b9] dark:border-[#3a3f55] bg-white dark:bg-[#1f2636] text-[14px] outline-none focus:border-[#448aff] focus:ring-2 focus:ring-[#448aff]/20 transition";

export function ErpField({ label, required, children, className = "" }: {
  label: string; required?: boolean; children: ReactNode; className?: string;
}) {
  return (
    <div className={className}>
      <label className="block mb-1.5 text-[14px] font-semibold text-[#333] dark:text-white">
        {label}{required && <span className="text-[#d92d20]"> *</span>}
      </label>
      {children}
    </div>
  );
}

// Full-page create/edit form chrome: title + breadcrumb + Orqaga/Saqlash + card.
export function ErpFormPage({
  title, breadcrumb, onBack, onSave, saving, children,
}: {
  title: string; breadcrumb: string[]; onBack: () => void; onSave: () => void;
  saving?: boolean; children: ReactNode;
}) {
  return (
    <div>
      <ErpPageHeader
        title={title}
        breadcrumb={breadcrumb}
        right={<><ErpBackButton onClick={onBack} /><ErpSaveButton onClick={onSave} loading={saving} /></>}
      />
      <ErpCard className="p-6">{children}</ErpCard>
    </div>
  );
}

/* -------------------------------------------------------------- buttons ---- */
export function ErpBackButton({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex items-center gap-1.5 h-10 px-4 rounded-lg bg-[#fdeaea] text-[#d92d20] hover:bg-[#fbdcdc] text-[14px] font-semibold transition-colors">
      <ArrowLeft className="w-4 h-4" /> Orqaga
    </button>
  );
}
export function ErpSaveButton({ onClick, loading }: { onClick: () => void; loading?: boolean }) {
  return (
    <button onClick={onClick} disabled={loading} className="flex items-center gap-1.5 h-10 px-4 rounded-lg bg-[#e6f4ea] text-[#1f9254] hover:bg-[#d8eede] text-[14px] font-semibold transition-colors disabled:opacity-60">
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Saqlash
    </button>
  );
}

/* ----------------------------------------------------------- data table ---- */
export type ErpColumn<T> = {
  key: string;
  title: string;
  sortable?: boolean;
  className?: string;
  render?: (row: T, index: number) => ReactNode;
};

export function ErpDataTable<T extends { id: string | number }>({
  columns, rows, loading, searchKeys, searchPlaceholder = "Qidiruv...",
  statusOf, onEdit, onDelete, pageSize: initialPageSize = 20,
}: {
  columns: ErpColumn<T>[];
  rows: T[];
  loading?: boolean;
  searchKeys?: (keyof T)[];
  searchPlaceholder?: string;
  statusOf?: (row: T) => boolean;            // enables the Hammasi/Faol/Nofaol tabs
  onEdit?: (row: T) => void;
  onDelete?: (row: T) => void;
  pageSize?: number;
}) {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"all" | "active" | "inactive">("all");
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const filtered = useMemo(() => {
    let r = rows;
    if (query && searchKeys) {
      const q = query.toLowerCase();
      r = r.filter((row) => searchKeys.some((k) => String(row[k] ?? "").toLowerCase().includes(q)));
    }
    if (statusOf && tab !== "all") {
      r = r.filter((row) => (tab === "active" ? statusOf(row) : !statusOf(row)));
    }
    if (sort) {
      r = [...r].sort((a: any, b: any) => {
        const x = a[sort.key], y = b[sort.key];
        if (x == null) return 1; if (y == null) return -1;
        return (x < y ? -1 : x > y ? 1 : 0) * sort.dir;
      });
    }
    return r;
  }, [rows, query, searchKeys, statusOf, tab, sort]);

  const total = filtered.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(page, pages);
  const slice = filtered.slice((current - 1) * pageSize, current * pageSize);
  const from = total === 0 ? 0 : (current - 1) * pageSize + 1;
  const to = Math.min(current * pageSize, total);

  const toggleSort = (key: string) =>
    setSort((s) => (s?.key === key ? { key, dir: (s.dir === 1 ? -1 : 1) as 1 | -1 } : { key, dir: 1 }));

  const hasActions = !!(onEdit || onDelete);

  return (
    <ErpCard className="py-4">
      {/* filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 px-4 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9aa3b2]" />
          <input
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1); }}
            placeholder={searchPlaceholder}
            className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#e5e5e7] dark:border-[#3a3f55] bg-white dark:bg-[#1f2636] text-[14px] outline-none focus:border-[#4480ff] focus:ring-2 focus:ring-[#4480ff]/20 transition"
          />
        </div>
        {statusOf && (
          <div className="flex items-center p-1 rounded-lg bg-[#f1f3f7] dark:bg-[#1f2636] shrink-0">
            {([["all", "Hammasi"], ["active", "Faol"], ["inactive", "Nofaol"]] as const).map(([k, label]) => (
              <button
                key={k}
                onClick={() => { setTab(k); setPage(1); }}
                className={`px-4 h-8 rounded-md text-[13px] font-semibold transition-colors ${
                  tab === k ? "bg-white dark:bg-[#273142] text-[#1f80f0] shadow-sm" : "text-[#677488] hover:text-[#1f80f0]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-y border-[#eef0f3] dark:border-[#313d4f]">
              {columns.map((c) => (
                <th key={c.key} className={`text-left px-5 py-3.5 text-[14px] font-bold text-[#202224] dark:text-white whitespace-nowrap ${c.className || ""}`}>
                  <span className="inline-flex items-center gap-1">
                    {c.title}
                    {c.sortable && (
                      <button onClick={() => toggleSort(c.key)} className="text-[#b6bdc9] hover:text-[#1f80f0]">
                        <ChevronsUpDown className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </span>
                </th>
              ))}
              <th className="px-5 py-3.5 w-12 text-right">
                <button className="text-[#9aa3b2] hover:text-[#1f80f0]" title="Ustunlar">
                  <Settings2 className="w-4 h-4" />
                </button>
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={columns.length + 1} className="py-16 text-center"><Loader2 className="w-6 h-6 animate-spin text-[#9aa3b2] mx-auto" /></td></tr>
            ) : slice.length === 0 ? (
              <tr><td colSpan={columns.length + 1} className="py-16 text-center text-[#9aa3b2] text-sm">Ma'lumot topilmadi</td></tr>
            ) : (
              slice.map((row, i) => (
                <tr key={row.id} className="border-b border-[#eef0f3] dark:border-[#313d4f] hover:bg-[#f8f9fb] dark:hover:bg-[#1f2636] transition-colors">
                  {columns.map((c) => (
                    <td key={c.key} className={`px-5 py-3.5 text-[14px] text-[#3a3f4b] dark:text-[#cfd5e0] ${c.className || ""}`}>
                      {c.render ? c.render(row, (current - 1) * pageSize + i) : (row as any)[c.key]}
                    </td>
                  ))}
                  <td className="px-5 py-3.5 text-right">
                    {hasActions && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button className="w-8 h-8 inline-flex items-center justify-center rounded-md text-[#9aa3b2] hover:bg-[#eef0f3] dark:hover:bg-[#313d4f] hover:text-[#1f80f0]">
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {onEdit && (
                            <DropdownMenuItem onClick={() => onEdit(row)}>
                              <Pencil className="w-4 h-4 mr-2" /> Tahrirlash
                            </DropdownMenuItem>
                          )}
                          {onDelete && (
                            <DropdownMenuItem onClick={() => onDelete(row)} className="text-[#d92d20] focus:text-[#d92d20]">
                              <Trash2 className="w-4 h-4 mr-2" /> O'chirish
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* pagination footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-4">
        <div className="flex items-center gap-3">
          <span className="text-[#677488] text-[12px] font-medium">
            Sahifadagi ma'lumotlar {from} dan {to} gacha. Jami: {total}
          </span>
          <select
            value={pageSize}
            onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
            className="h-8 rounded-md border border-[#e5e5e7] dark:border-[#3a3f55] bg-white dark:bg-[#1f2636] text-[13px] px-2 outline-none focus:border-[#4480ff]"
          >
            {[10, 20, 50, 100].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-1">
          <button
            disabled={current === 1}
            onClick={() => setPage(current - 1)}
            className="w-8 h-8 rounded-md border border-[#e5e5e7] dark:border-[#3a3f55] flex items-center justify-center text-[#677488] disabled:opacity-40 hover:border-[#1f80f0]/40"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          {Array.from({ length: pages }, (_, i) => i + 1).slice(0, 7).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`w-8 h-8 rounded-md text-[13px] font-semibold flex items-center justify-center transition-colors ${
                p === current ? "bg-[#4480ff] text-white" : "border border-[#e5e5e7] dark:border-[#3a3f55] text-[#677488] hover:border-[#1f80f0]/40"
              }`}
            >
              {p}
            </button>
          ))}
          <button
            disabled={current === pages}
            onClick={() => setPage(current + 1)}
            className="w-8 h-8 rounded-md border border-[#e5e5e7] dark:border-[#3a3f55] flex items-center justify-center text-[#677488] disabled:opacity-40 hover:border-[#1f80f0]/40"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </ErpCard>
  );
}
