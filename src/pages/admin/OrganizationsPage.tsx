import { useState, useEffect } from "react";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import {
  ErpPageHeader, ErpDataTable, ErpStatusTag, ErpColumn,
  ErpFormPage, ErpField, erpInputClass,
} from "@/components/admin/erp";

interface Org {
  id: string;
  name: string;
  created_at: string;
  active?: boolean;
  payment_account?: string | null;
  payment_mfo?: string | null;
  payment_bank?: string | null;
  payment_inn?: string | null;
  director_name?: string | null;
  address?: string | null;
  phone?: string | null;
}

const TITLE = "Tashkilotlar";
const blank = { name: "", account: "", mfo: "", bank: "", inn: "", director: "", address: "", phone: "", active: true };

export default function OrganizationsPage() {
  const [orgs, setOrgs] = useState<Org[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"list" | "form">("list");
  const [editing, setEditing] = useState<Org | null>(null);
  const [f, setF] = useState({ ...blank });
  const [saving, setSaving] = useState(false);

  const fetch_ = async () => {
    setLoading(true);
    const { data } = await supabase.from("organizations").select("*").order("name");
    setOrgs((data as Org[]) || []);
    setLoading(false);
  };
  useEffect(() => { fetch_(); }, []);

  const openCreate = () => { setEditing(null); setF({ ...blank }); setView("form"); };
  const openEdit = (o: Org) => {
    setEditing(o);
    setF({
      name: o.name, account: o.payment_account || "", mfo: o.payment_mfo || "", bank: o.payment_bank || "",
      inn: o.payment_inn || "", director: o.director_name || "", address: o.address || "", phone: o.phone || "",
      active: o.active !== false,
    });
    setView("form");
  };
  const back = () => { setView("list"); setEditing(null); };

  const save = async () => {
    if (!f.name.trim()) { toast.error("Nom majburiy"); return; }
    setSaving(true);
    const payload = {
      name: f.name.trim(), payment_account: f.account.trim() || null, payment_mfo: f.mfo.trim() || null,
      payment_bank: f.bank.trim() || null, payment_inn: f.inn.trim() || null, director_name: f.director.trim() || null,
      address: f.address.trim() || null, phone: f.phone.trim() || null, active: f.active,
    };
    if (editing) {
      const { error } = await supabase.from("organizations").update(payload).eq("id", editing.id);
      if (error) { toast.error(error.message); setSaving(false); return; }
      toast.success("Yangilandi");
    } else {
      const { error } = await supabase.from("organizations").insert(payload);
      if (error) { toast.error(error.message); setSaving(false); return; }
      toast.success("Qo'shildi");
    }
    setSaving(false); setView("list"); setEditing(null); fetch_();
  };

  const remove = async (o: Org) => {
    const { error } = await supabase.from("organizations").delete().eq("id", o.id);
    if (error) { toast.error(error.message); return; }
    toast.success("O'chirildi"); fetch_();
  };

  if (view === "form") {
    const formTitle = editing ? `${TITLE} — tahrirlash` : `${TITLE} — qo'shish`;
    const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
    return (
      <ErpFormPage title={formTitle} breadcrumb={[TITLE, editing ? "tahrirlash" : "qo'shish"]} onBack={back} onSave={save} saving={saving}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <ErpField label="Tashkilot nomi" required className="md:col-span-2">
            <input value={f.name} onChange={set("name")} placeholder="Turkiston saroyi" className={erpInputClass} />
          </ErpField>
          <ErpField label="Holat">
            <div className="flex items-center gap-2 h-10">
              <Switch checked={f.active} onCheckedChange={(c) => setF({ ...f, active: c })} />
              <span className="text-[14px] text-[#3a3f4b] dark:text-[#cfd5e0]">{f.active ? "Faol" : "Nofaol"}</span>
            </div>
          </ErpField>
        </div>

        <p className="text-[12px] font-semibold text-[#677488] mt-6 mb-3 pt-4 border-t border-[#eef0f3] dark:border-[#313d4f]">Aloqa ma'lumotlari</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <ErpField label="Direktor F.I.O"><input value={f.director} onChange={set("director")} className={erpInputClass} /></ErpField>
          <ErpField label="Manzil"><input value={f.address} onChange={set("address")} className={erpInputClass} /></ErpField>
          <ErpField label="Telefon"><input value={f.phone} onChange={set("phone")} className={erpInputClass} /></ErpField>
        </div>

        <p className="text-[12px] font-semibold text-[#677488] mt-6 mb-3 pt-4 border-t border-[#eef0f3] dark:border-[#313d4f]">To'lov rekvizitlari</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <ErpField label="Xisob raqami" className="md:col-span-2"><input value={f.account} onChange={set("account")} className={erpInputClass} /></ErpField>
          <ErpField label="MFO"><input value={f.mfo} onChange={set("mfo")} className={erpInputClass} /></ErpField>
          <ErpField label="INN"><input value={f.inn} onChange={set("inn")} className={erpInputClass} /></ErpField>
          <ErpField label="Bank" className="md:col-span-2"><input value={f.bank} onChange={set("bank")} className={erpInputClass} /></ErpField>
        </div>
      </ErpFormPage>
    );
  }

  const columns: ErpColumn<Org>[] = [
    { key: "n", title: "ID", className: "w-20 text-[#677488]", render: (_r, i) => i + 1 },
    { key: "name", title: "Tashkilot nomi", sortable: true, render: (r) => <span className="font-medium text-[#202224] dark:text-white">{r.name}</span> },
    { key: "director_name", title: "Direktor", render: (r) => <span className="text-[#677488]">{r.director_name || "—"}</span> },
    { key: "payment_inn", title: "INN", className: "w-32", render: (r) => <span className="text-[#677488]">{r.payment_inn || "—"}</span> },
    { key: "phone", title: "Telefon", render: (r) => <span className="text-[#677488]">{r.phone || "—"}</span> },
    { key: "status", title: "Holat", className: "w-32", render: (r) => <ErpStatusTag active={r.active !== false} /> },
  ];

  return (
    <div>
      <ErpPageHeader title={TITLE} onAdd={openCreate} />
      <ErpDataTable columns={columns} rows={orgs} loading={loading} searchKeys={["name", "payment_inn", "director_name"]} statusOf={(r) => r.active !== false} onEdit={openEdit} onDelete={remove} />
    </div>
  );
}
