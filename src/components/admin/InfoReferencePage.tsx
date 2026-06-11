// Generic "info" reference entity — the common shape used across ERP-madaniyat:
// Tartib raqami (order_code) · Kod (code) · To'liq nomi (full_name) ·
// Qisqa nomi (short_name) · Holat (active). List view + full-page create/edit
// form (breadcrumb + Orqaga/Saqlash), exactly like the reference module.

import { useState, useEffect } from "react";
import { Languages } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import {
  ErpPageHeader, ErpDataTable, ErpStatusTag, ErpColumn, ErpCard,
  ErpBackButton, ErpSaveButton,
} from "@/components/admin/erp";

export interface InfoRow {
  id: string;
  order_code?: string | null;
  code?: string | null;
  full_name: string;
  short_name?: string | null;
  active: boolean;
}

const erpInput =
  "w-full h-10 px-3 rounded-lg border border-[#b9b9b9] dark:border-[#3a3f55] bg-white dark:bg-[#1f2636] text-[14px] outline-none focus:border-[#448aff] focus:ring-2 focus:ring-[#448aff]/20 transition";
const erpLabel = "block mb-1.5 text-[14px] font-semibold text-[#333] dark:text-white";

const blank = { order_code: "", code: "", full_name: "", short_name: "", active: true };

function TranslateInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="relative">
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={`${erpInput} pr-10`} />
      <button type="button" title="Tarjima" className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#1f80f0] hover:opacity-70">
        <Languages className="w-[18px] h-[18px]" />
      </button>
    </div>
  );
}

export default function InfoReferencePage({ title, table }: { title: string; table: string }) {
  const [rows, setRows] = useState<InfoRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"list" | "form">("list");
  const [editing, setEditing] = useState<InfoRow | null>(null);
  const [f, setF] = useState({ ...blank });
  const [saving, setSaving] = useState(false);

  const fetch_ = async () => {
    setLoading(true);
    const { data } = await supabase.from(table).select("*").order("order_code");
    setRows((data as InfoRow[]) || []);
    setLoading(false);
  };
  useEffect(() => { fetch_(); }, [table]);

  const openCreate = () => {
    setEditing(null);
    setF({ ...blank, order_code: String(rows.length + 1), code: String(rows.length + 1) });
    setView("form");
  };
  const openEdit = (r: InfoRow) => {
    setEditing(r);
    setF({
      order_code: r.order_code || "", code: r.code || "",
      full_name: r.full_name || "", short_name: r.short_name || "", active: r.active,
    });
    setView("form");
  };
  const back = () => { setView("list"); setEditing(null); };

  const onlyDigits = (v: string) => v.replace(/\D/g, "");

  const save = async () => {
    if (!f.order_code.trim() || !f.code.trim() || !f.full_name.trim() || !f.short_name.trim()) {
      toast.error("Barcha majburiy maydonlarni to'ldiring");
      return;
    }
    setSaving(true);
    const payload = {
      order_code: f.order_code.trim(), code: f.code.trim(),
      full_name: f.full_name.trim(), short_name: f.short_name.trim(), active: f.active,
    };
    if (editing) {
      const { error } = await supabase.from(table).update(payload).eq("id", editing.id);
      if (error) { toast.error(error.message); setSaving(false); return; }
      toast.success("Yangilandi");
    } else {
      const { error } = await supabase.from(table).insert(payload);
      if (error) { toast.error(error.message); setSaving(false); return; }
      toast.success("Qo'shildi");
    }
    setSaving(false); setView("list"); setEditing(null); fetch_();
  };

  const remove = async (r: InfoRow) => {
    const { error } = await supabase.from(table).delete().eq("id", r.id);
    if (error) { toast.error(error.message); return; }
    toast.success("O'chirildi"); fetch_();
  };

  // ---------------------------------------------------------------- form ----
  if (view === "form") {
    const formTitle = editing ? `${title}ni tahrirlash` : `${title}ni qo'shish`;
    return (
      <div>
        <ErpPageHeader
          title={formTitle}
          breadcrumb={[title, formTitle]}
          right={
            <>
              <ErpBackButton onClick={back} />
              <ErpSaveButton onClick={save} loading={saving} />
            </>
          }
        />
        <ErpCard className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className={erpLabel}>Tartib raqami <span className="text-[#d92d20]">*</span></label>
              <input value={f.order_code} onChange={(e) => setF({ ...f, order_code: onlyDigits(e.target.value) })} placeholder="Tartib raqami" className={erpInput} />
            </div>
            <div>
              <label className={erpLabel}>Kod <span className="text-[#d92d20]">*</span></label>
              <input value={f.code} onChange={(e) => setF({ ...f, code: onlyDigits(e.target.value) })} placeholder="Kod" className={erpInput} />
            </div>
            <div>
              <label className={erpLabel}>To'liq nomi <span className="text-[#d92d20]">*</span></label>
              <TranslateInput value={f.full_name} onChange={(v) => setF({ ...f, full_name: v })} placeholder="To'liq nomi" />
            </div>
            <div>
              <label className={erpLabel}>Qisqa nomi <span className="text-[#d92d20]">*</span></label>
              <TranslateInput value={f.short_name} onChange={(v) => setF({ ...f, short_name: v })} placeholder="Qisqa nomi" />
            </div>
            <div>
              <label className={erpLabel}>Holat</label>
              <div className="flex items-center gap-2 h-10">
                <Switch checked={f.active} onCheckedChange={(c) => setF({ ...f, active: c })} />
                <span className="text-[14px] text-[#3a3f4b] dark:text-[#cfd5e0]">{f.active ? "Faol" : "Nofaol"}</span>
              </div>
            </div>
          </div>
        </ErpCard>
      </div>
    );
  }

  // ---------------------------------------------------------------- list ----
  const columns: ErpColumn<InfoRow>[] = [
    { key: "n", title: "ID", className: "w-16 text-[#677488]", render: (_r, i) => i + 1 },
    { key: "order_code", title: "Tartib raqami", sortable: true, className: "w-36", render: (r) => r.order_code || "—" },
    { key: "code", title: "Kod", sortable: true, className: "w-28", render: (r) => r.code || "—" },
    { key: "full_name", title: "To'liq nomi", sortable: true, render: (r) => <span className="font-medium text-[#202224] dark:text-white">{r.full_name}</span> },
    { key: "short_name", title: "Qisqa nomi", render: (r) => <span className="text-[#677488]">{r.short_name || "—"}</span> },
    { key: "status", title: "Holat", className: "w-32", render: (r) => <ErpStatusTag active={r.active} /> },
  ];

  return (
    <div>
      <ErpPageHeader title={title} onAdd={openCreate} />
      <ErpDataTable
        columns={columns}
        rows={rows}
        loading={loading}
        searchKeys={["full_name", "short_name", "code", "order_code"]}
        statusOf={(r) => r.active}
        onEdit={openEdit}
        onDelete={remove}
      />
    </div>
  );
}
