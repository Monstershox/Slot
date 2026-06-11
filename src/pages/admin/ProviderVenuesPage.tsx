import { useState, useEffect } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import {
  ErpPageHeader, ErpDataTable, ErpStatusTag, ErpColumn,
  ErpFormPage, ErpField, erpInputClass,
} from "@/components/admin/erp";

interface VenueRow {
  id: string; order_code: string | null; code: string | null; short_name: string | null;
  title: string; location: string; address: string | null;
  capacity: number; rating: number; price_per_day: number; type: string;
  available: boolean; description: string | null; image_url: string | null;
  working_hours: string | null; contact_phone: string | null; amenities: string[] | null;
}
interface CategoryRow { id: string; full_name: string; active: boolean; }
interface ServiceItemRow { id: string; category_id: string; full_name: string; sort_order: number; active: boolean; }
interface VenueType { id: string; full_name: string; }

const TITLE = "Zallarni boshqarish";

const emptyVenue: Omit<VenueRow, "id"> = {
  order_code: "", code: "", short_name: "",
  title: "", location: "", address: "", capacity: 0, rating: 0,
  price_per_day: 0, type: "Konsert zali", available: true,
  description: "", image_url: "", working_hours: "", contact_phone: "", amenities: [],
};

const onlyDigits = (v: string) => v.replace(/\D/g, "");

export default function ProviderVenuesPage() {
  const [venues, setVenues] = useState<VenueRow[]>([]);
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [serviceItems, setServiceItems] = useState<ServiceItemRow[]>([]);
  const [venueTypes, setVenueTypes] = useState<VenueType[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"list" | "form">("list");
  const [editing, setEditing] = useState<VenueRow | null>(null);
  const [form, setForm] = useState(emptyVenue);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [expandedCat, setExpandedCat] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    const [v, s, t, si] = await Promise.all([
      supabase.from("venues").select("*").order("created_at", { ascending: false }),
      supabase.from("services").select("*").eq("active", true).order("full_name"),
      supabase.from("venue_types").select("*").order("full_name"),
      supabase.from("service_items").select("*").eq("active", true).order("sort_order"),
    ]);
    setVenues((v.data as VenueRow[]) || []);
    setCategories((s.data as CategoryRow[]) || []);
    setVenueTypes((t.data as VenueType[]) || []);
    setServiceItems((si.data as ServiceItemRow[]) || []);
    setLoading(false);
  };
  useEffect(() => { fetchAll(); }, []);

  const openCreate = () => {
    setEditing(null); setForm(emptyVenue); setSelectedServices([]); setExpandedCat(null); setView("form");
  };
  const openEdit = async (v: VenueRow) => {
    setEditing(v);
    setForm({
      order_code: v.order_code || "", code: v.code || "", short_name: v.short_name || "",
      title: v.title, location: v.location, address: v.address || "", capacity: v.capacity,
      rating: v.rating, price_per_day: v.price_per_day, type: v.type, available: v.available,
      description: v.description || "", image_url: v.image_url || "",
      working_hours: v.working_hours || "", contact_phone: v.contact_phone || "",
      amenities: v.amenities || [],
    });
    const { data } = await supabase.from("venue_services").select("service_id").eq("venue_id", v.id);
    setSelectedServices((data || []).map((d: any) => d.service_id));
    setExpandedCat(null); setView("form");
  };
  const back = () => { setView("list"); setEditing(null); };

  const toggleService = (id: string) =>
    setSelectedServices((prev) => prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]);

  const save = async () => {
    if (!form.title || !form.location) { toast.error("Nom va joylashuv majburiy"); return; }
    setSaving(true);
    const payload = { ...form, amenities: form.amenities || [] };
    let venueId: string;

    if (editing) {
      const { error } = await supabase.from("venues").update(payload).eq("id", editing.id);
      if (error) { toast.error(error.message); setSaving(false); return; }
      venueId = editing.id;
    } else {
      const { data, error } = await supabase.from("venues").insert(payload).select("id").single();
      if (error || !data) { toast.error(error?.message || "Xatolik"); setSaving(false); return; }
      venueId = data.id;
    }

    await supabase.from("venue_services").delete().eq("venue_id", venueId);
    if (selectedServices.length > 0) {
      await supabase.from("venue_services").insert(
        selectedServices.map((sid) => ({ venue_id: venueId, service_id: sid }))
      );
    }

    toast.success(editing ? "Zal yangilandi" : "Zal qo'shildi");
    setSaving(false); setView("list"); setEditing(null); fetchAll();
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from("venues").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("O'chirildi"); fetchAll();
  };

  const formatPrice = (n: number) => n.toLocaleString("uz-UZ").replace(/,/g, " ");

  // ---------------------------------------------------------------- form ----
  if (view === "form") {
    const formTitle = editing ? `${TITLE} — tahrirlash` : `${TITLE} — qo'shish`;
    return (
      <ErpFormPage title={formTitle} breadcrumb={[TITLE, editing ? "tahrirlash" : "qo'shish"]} onBack={back} onSave={save} saving={saving}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <ErpField label="Tartib raqami">
            <input className={erpInputClass} value={form.order_code} onChange={(e) => setForm({ ...form, order_code: onlyDigits(e.target.value) })} placeholder="Tartib raqami" />
          </ErpField>
          <ErpField label="Kod">
            <input className={erpInputClass} value={form.code} onChange={(e) => setForm({ ...form, code: onlyDigits(e.target.value) })} placeholder="Kod" />
          </ErpField>

          <ErpField label="To'liq nomi" required className="md:col-span-2">
            <input className={erpInputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="To'liq nomi" />
          </ErpField>
          <ErpField label="Qisqa nomi">
            <input className={erpInputClass} value={form.short_name} onChange={(e) => setForm({ ...form, short_name: e.target.value })} placeholder="Qisqa nomi" />
          </ErpField>

          <ErpField label="Joylashuv" required><input className={erpInputClass} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></ErpField>
          <ErpField label="Manzil" className="md:col-span-2"><input className={erpInputClass} value={form.address || ""} onChange={(e) => setForm({ ...form, address: e.target.value })} /></ErpField>

          <ErpField label="Turi">
            <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
              <SelectTrigger className="h-10 rounded-lg border-[#b9b9b9]"><SelectValue /></SelectTrigger>
              <SelectContent>{venueTypes.map((t) => <SelectItem key={t.id} value={t.full_name}>{t.full_name}</SelectItem>)}</SelectContent>
            </Select>
          </ErpField>
          <ErpField label="Sig'im"><input className={erpInputClass} type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: +e.target.value })} /></ErpField>
          <ErpField label="Reyting"><input className={erpInputClass} type="number" step="0.1" min="0" max="5" value={form.rating} onChange={(e) => setForm({ ...form, rating: +e.target.value })} /></ErpField>

          <ErpField label="Narx (so'm)">
            <input className={erpInputClass} type="number" value={form.price_per_day === -1 ? 0 : form.price_per_day} onChange={(e) => setForm({ ...form, price_per_day: +e.target.value })} disabled={form.price_per_day === -1} />
            <label className="flex items-center gap-2 mt-1.5 cursor-pointer">
              <Checkbox checked={form.price_per_day === -1} onCheckedChange={(checked) => setForm({ ...form, price_per_day: checked ? -1 : 0 })} />
              <span className="text-xs text-[#677488]">Kelishilgan narx</span>
            </label>
          </ErpField>
          <ErpField label="Ish vaqti"><input className={erpInputClass} value={form.working_hours || ""} onChange={(e) => setForm({ ...form, working_hours: e.target.value })} placeholder="9:00 — 22:00" /></ErpField>
          <ErpField label="Telefon"><input className={erpInputClass} value={form.contact_phone || ""} onChange={(e) => setForm({ ...form, contact_phone: e.target.value })} placeholder="+998 XX XXX XX XX" /></ErpField>

          <ErpField label="Rasm URL" className="md:col-span-2"><input className={erpInputClass} value={form.image_url || ""} onChange={(e) => setForm({ ...form, image_url: e.target.value })} /></ErpField>
          <ErpField label="Tavsif" className="md:col-span-3">
            <Textarea value={form.description || ""} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="border-[#b9b9b9] rounded-lg" />
          </ErpField>
        </div>

        {/* Category-based service selection */}
        {categories.length > 0 && (
          <div className="mt-6 pt-4 border-t border-[#eef0f3] dark:border-[#313d4f]">
            <p className="text-[14px] font-semibold text-[#333] dark:text-white mb-2">Qo'shimcha xizmatlar</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {categories.map((cat) => {
                const catItems = serviceItems.filter((si) => si.category_id === cat.id);
                if (catItems.length === 0) return null;
                const isExpanded = expandedCat === cat.id;
                return (
                  <div key={cat.id} className="border border-[#e5e5e7] dark:border-[#313d4f] rounded-lg overflow-hidden h-fit">
                    <button type="button" className="w-full flex items-center justify-between p-2.5 text-sm font-medium text-[#202224] dark:text-white hover:bg-[#f8f9fb] dark:hover:bg-[#1f2636]" onClick={() => setExpandedCat(isExpanded ? null : cat.id)}>
                      {cat.full_name}
                      <span className="text-xs text-[#677488]">{catItems.filter((i) => selectedServices.includes(i.id)).length}/{catItems.length}</span>
                    </button>
                    {isExpanded && (
                      <div className="border-t border-[#e5e5e7] dark:border-[#313d4f] p-2 space-y-1">
                        {catItems.map((si) => (
                          <label key={si.id} className="flex items-center gap-2 p-1.5 rounded hover:bg-[#f8f9fb] dark:hover:bg-[#1f2636] cursor-pointer">
                            <Checkbox checked={selectedServices.includes(si.id)} onCheckedChange={() => toggleService(si.id)} />
                            <span className="text-sm text-[#202224] dark:text-white">{si.full_name}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </ErpFormPage>
    );
  }

  // ---------------------------------------------------------------- list ----
  const columns: ErpColumn<VenueRow>[] = [
    { key: "order_code", title: "Tartib raqami", className: "w-28 text-[#677488]", sortable: true, render: (v) => v.order_code || "—" },
    { key: "code", title: "Kod", className: "w-20 text-[#677488]", sortable: true, render: (v) => v.code || "—" },
    { key: "title", title: "To'liq nomi", sortable: true, render: (v) => <span className="font-medium text-[#202224] dark:text-white max-w-[200px] truncate inline-block align-bottom">{v.title}</span> },
    { key: "location", title: "Joylashuv", sortable: true },
    { key: "type", title: "Turi", sortable: true },
    { key: "price_per_day", title: "Narxi", sortable: true, render: (v) => v.price_per_day === -1 ? <span className="text-[13px] text-[#677488] italic">Kelishilgan</span> : <>{formatPrice(v.price_per_day)} so'm</> },
    { key: "available", title: "Holat", className: "w-32", render: (v) => <ErpStatusTag active={v.available} /> },
  ];

  return (
    <div>
      <ErpPageHeader title={TITLE} onAdd={openCreate} />
      <ErpDataTable
        columns={columns}
        rows={venues}
        loading={loading}
        searchKeys={["title", "short_name", "code", "location", "type"]}
        statusOf={(v) => v.available}
        onEdit={openEdit}
        onDelete={(v) => remove(v.id)}
      />
    </div>
  );
}
