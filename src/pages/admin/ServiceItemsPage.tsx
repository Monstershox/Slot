import { useState, useEffect } from "react";
import { Languages } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import {
  ErpPageHeader, ErpDataTable, ErpStatusTag, ErpColumn,
  ErpFormPage, ErpField, erpInputClass,
} from "@/components/admin/erp";

interface Category { id: string; full_name: string; }
interface ServiceItem {
  id: string; category_id: string;
  order_code?: string | null; code?: string | null;
  full_name: string; short_name?: string | null;
  active: boolean; category?: Category;
}

const TITLE = "Xizmatlar / Uskunalar";
const blank = { category_id: "", order_code: "", code: "", full_name: "", short_name: "", active: true };

export default function ServiceItemsPage() {
  const [items, setItems] = useState<ServiceItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"list" | "form">("list");
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [f, setF] = useState({ ...blank });
  const [saving, setSaving] = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    const [i, c] = await Promise.all([
      supabase.from("service_items").select("*, category:services(id, full_name)").order("order_code"),
      supabase.from("services").select("id, full_name").eq("active", true).order("full_name"),
    ]);
    setItems((i.data as any[]) || []);
    setCategories((c.data as Category[]) || []);
    setLoading(false);
  };
  useEffect(() => { fetchAll(); }, []);

  const onlyDigits = (v: string) => v.replace(/\D/g, "");

  const openCreate = () => {
    setEditing(null);
    setF({ ...blank, category_id: categories[0]?.id || "", order_code: String(items.length + 1) });
    setView("form");
  };
  const openEdit = (s: ServiceItem) => {
    setEditing(s);
    setF({
      category_id: s.category_id, order_code: s.order_code || "", code: s.code || "",
      full_name: s.full_name, short_name: s.short_name || "", active: s.active,
    });
    setView("form");
  };
  const back = () => { setView("list"); setEditing(null); };

  const save = async () => {
    if (!f.category_id || !f.full_name.trim() || !f.order_code.trim() || !f.code.trim() || !f.short_name.trim()) {
      toast.error("Barcha majburiy maydonlarni to'ldiring"); return;
    }
    setSaving(true);
    const payload = {
      category_id: f.category_id, order_code: f.order_code.trim(), code: f.code.trim(),
      full_name: f.full_name.trim(), short_name: f.short_name.trim(), active: f.active,
      sort_order: Number(f.order_code) || 0,
    };
    if (editing) {
      const { error } = await supabase.from("service_items").update(payload).eq("id", editing.id);
      if (error) { toast.error(error.message); setSaving(false); return; }
      toast.success("Yangilandi");
    } else {
      const { error } = await supabase.from("service_items").insert(payload);
      if (error) { toast.error(error.message); setSaving(false); return; }
      toast.success("Qo'shildi");
    }
    setSaving(false); setView("list"); setEditing(null); fetchAll();
  };

  const remove = async (s: ServiceItem) => {
    const { error } = await supabase.from("service_items").delete().eq("id", s.id);
    if (error) { toast.error(error.message); return; }
    toast.success("O'chirildi"); fetchAll();
  };

  if (view === "form") {
    const formTitle = editing ? `${TITLE} — tahrirlash` : `${TITLE} — qo'shish`;
    return (
      <ErpFormPage title={formTitle} breadcrumb={[TITLE, editing ? "tahrirlash" : "qo'shish"]} onBack={back} onSave={save} saving={saving}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <ErpField label="Tartib raqami" required>
            <input value={f.order_code} onChange={(e) => setF({ ...f, order_code: onlyDigits(e.target.value) })} placeholder="Tartib raqami" className={erpInputClass} />
          </ErpField>
          <ErpField label="Kod" required>
            <input value={f.code} onChange={(e) => setF({ ...f, code: onlyDigits(e.target.value) })} placeholder="Kod" className={erpInputClass} />
          </ErpField>
          <ErpField label="To'liq nomi" required>
            <div className="relative">
              <input value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} placeholder="To'liq nomi" className={`${erpInputClass} pr-10`} />
              <button type="button" title="Tarjima" className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#1f80f0] hover:opacity-70"><Languages className="w-[18px] h-[18px]" /></button>
            </div>
          </ErpField>
          <ErpField label="Qisqa nomi" required>
            <div className="relative">
              <input value={f.short_name} onChange={(e) => setF({ ...f, short_name: e.target.value })} placeholder="Qisqa nomi" className={`${erpInputClass} pr-10`} />
              <button type="button" title="Tarjima" className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#1f80f0] hover:opacity-70"><Languages className="w-[18px] h-[18px]" /></button>
            </div>
          </ErpField>
          <ErpField label="Kategoriya" required>
            <Select value={f.category_id} onValueChange={(v) => setF({ ...f, category_id: v })}>
              <SelectTrigger className="h-10 rounded-lg border-[#b9b9b9]"><SelectValue placeholder="Tanlang" /></SelectTrigger>
              <SelectContent>{categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.full_name}</SelectItem>)}</SelectContent>
            </Select>
          </ErpField>
          <ErpField label="Holat">
            <div className="flex items-center gap-2 h-10">
              <Switch checked={f.active} onCheckedChange={(c) => setF({ ...f, active: c })} />
              <span className="text-[14px] text-[#3a3f4b] dark:text-[#cfd5e0]">{f.active ? "Faol" : "Nofaol"}</span>
            </div>
          </ErpField>
        </div>
      </ErpFormPage>
    );
  }

  const columns: ErpColumn<ServiceItem>[] = [
    { key: "order_code", title: "Tartib raqami", className: "w-32 text-[#677488]", sortable: true, render: (r) => r.order_code || "—" },
    { key: "code", title: "Kod", className: "w-24 text-[#677488]", sortable: true, render: (r) => r.code || "—" },
    { key: "category", title: "Kategoriya", render: (r) => <span className="text-[#677488]">{(r as any).category?.full_name || "—"}</span> },
    { key: "full_name", title: "To'liq nomi", sortable: true, render: (r) => <span className="font-medium text-[#202224] dark:text-white">{r.full_name}</span> },
    { key: "short_name", title: "Qisqa nomi", render: (r) => <span className="text-[#677488]">{r.short_name || "—"}</span> },
    { key: "status", title: "Holat", className: "w-32", render: (r) => <ErpStatusTag active={r.active} /> },
  ];

  return (
    <div>
      <ErpPageHeader title={TITLE} onAdd={openCreate} />
      <ErpDataTable columns={columns} rows={items} loading={loading} searchKeys={["full_name", "short_name", "code"]} statusOf={(r) => r.active} onEdit={openEdit} onDelete={remove} />
    </div>
  );
}
