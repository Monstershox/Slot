import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, Plus, Pencil, Trash2, Music, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface VenueRow {
  id: string;
  title: string;
  location: string;
  address: string | null;
  capacity: number;
  rating: number;
  price_per_day: number;
  type: string;
  available: boolean;
  description: string | null;
  image_url: string | null;
  working_hours: string | null;
  contact_phone: string | null;
  amenities: string[] | null;
}

interface ServiceRow {
  id: string;
  label: string;
  label_key: string | null;
  active: boolean;
}

const emptyVenue: Omit<VenueRow, "id"> = {
  title: "", location: "", address: "", capacity: 0, rating: 0,
  price_per_day: 0, type: "Konsert zali", available: true,
  description: "", image_url: "", working_hours: "", contact_phone: "",
  amenities: [],
};

const emptyService: Omit<ServiceRow, "id"> = {
  label: "", label_key: "", active: true,
};

const AdminDashboard = () => {
  const navigate = useNavigate();

  const [venues, setVenues] = useState<VenueRow[]>([]);
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  const [venueDialog, setVenueDialog] = useState(false);
  const [editingVenue, setEditingVenue] = useState<VenueRow | null>(null);
  const [venueForm, setVenueForm] = useState(emptyVenue);

  const [serviceDialog, setServiceDialog] = useState(false);
  const [editingService, setEditingService] = useState<ServiceRow | null>(null);
  const [serviceForm, setServiceForm] = useState(emptyService);

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoadingData(true);
    const [v, s] = await Promise.all([
      supabase.from("venues").select("*").order("created_at", { ascending: false }),
      supabase.from("services").select("*").order("created_at", { ascending: false }),
    ]);
    setVenues((v.data as VenueRow[]) || []);
    setServices((s.data as ServiceRow[]) || []);
    setLoadingData(false);
  };

  // Venue CRUD
  const openVenueCreate = () => { setEditingVenue(null); setVenueForm(emptyVenue); setVenueDialog(true); };
  const openVenueEdit = (v: VenueRow) => {
    setEditingVenue(v);
    setVenueForm({ title: v.title, location: v.location, address: v.address || "", capacity: v.capacity, rating: v.rating, price_per_day: v.price_per_day, type: v.type, available: v.available, description: v.description || "", image_url: v.image_url || "", working_hours: v.working_hours || "", contact_phone: v.contact_phone || "", amenities: v.amenities || [] });
    setVenueDialog(true);
  };
  const saveVenue = async () => {
    if (!venueForm.title || !venueForm.location) { toast.error("Nom va joylashuv majburiy"); return; }
    setSaving(true);
    const payload = { ...venueForm, amenities: venueForm.amenities || [] };
    if (editingVenue) {
      const { error } = await supabase.from("venues").update(payload).eq("id", editingVenue.id);
      if (error) { toast.error(error.message); setSaving(false); return; }
      toast.success("Zal yangilandi");
    } else {
      const { error } = await supabase.from("venues").insert(payload);
      if (error) { toast.error(error.message); setSaving(false); return; }
      toast.success("Zal qo'shildi");
    }
    setSaving(false);
    setVenueDialog(false);
    fetchData();
  };
  const deleteVenue = async (id: string) => {
    const { error } = await supabase.from("venues").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Zal o'chirildi");
    fetchData();
  };

  // Service CRUD
  const openServiceCreate = () => { setEditingService(null); setServiceForm(emptyService); setServiceDialog(true); };
  const openServiceEdit = (s: ServiceRow) => {
    setEditingService(s);
    setServiceForm({ label: s.label, label_key: s.label_key || "", active: s.active });
    setServiceDialog(true);
  };
  const saveService = async () => {
    if (!serviceForm.label) { toast.error("Xizmat nomi majburiy"); return; }
    setSaving(true);
    if (editingService) {
      const { error } = await supabase.from("services").update(serviceForm).eq("id", editingService.id);
      if (error) { toast.error(error.message); setSaving(false); return; }
      toast.success("Xizmat yangilandi");
    } else {
      const { error } = await supabase.from("services").insert(serviceForm);
      if (error) { toast.error(error.message); setSaving(false); return; }
      toast.success("Xizmat qo'shildi");
    }
    setSaving(false);
    setServiceDialog(false);
    fetchData();
  };
  const deleteService = async (id: string) => {
    const { error } = await supabase.from("services").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Xizmat o'chirildi");
    fetchData();
  };

  if (loadingData && venues.length === 0) {
    return <div className="min-h-screen flex items-center justify-center bg-background"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  const formatPrice = (n: number) => n.toLocaleString("uz-UZ").replace(/,/g, " ");

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Building2 className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-heading font-bold text-foreground">Admin Panel</span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate("/")} className="text-muted-foreground">Bosh sahifa</Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        <Tabs defaultValue="venues">
          <TabsList className="mb-6">
            <TabsTrigger value="venues" className="gap-1.5"><Building2 className="w-4 h-4" /> Zallar</TabsTrigger>
            <TabsTrigger value="services" className="gap-1.5"><Music className="w-4 h-4" /> Xizmatlar</TabsTrigger>
          </TabsList>

          {/* VENUES TAB */}
          <TabsContent value="venues" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">Zallar ro'yxati ({venues.length})</h2>
              <Button onClick={openVenueCreate} size="sm" className="gap-1.5"><Plus className="w-4 h-4" /> Yangi zal</Button>
            </div>

            {loadingData ? (
              <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
            ) : venues.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">Hali zallar qo'shilmagan</div>
            ) : (
              <div className="border border-border rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="text-left p-3 font-medium text-muted-foreground">Nomi</th>
                        <th className="text-left p-3 font-medium text-muted-foreground">Joylashuv</th>
                        <th className="text-left p-3 font-medium text-muted-foreground">Turi</th>
                        <th className="text-right p-3 font-medium text-muted-foreground">Narxi</th>
                        <th className="text-center p-3 font-medium text-muted-foreground">Holat</th>
                        <th className="text-right p-3 font-medium text-muted-foreground">Amallar</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {venues.map((v) => (
                        <tr key={v.id} className="hover:bg-muted/30 transition-colors">
                          <td className="p-3 font-medium text-foreground max-w-[200px] truncate">{v.title}</td>
                          <td className="p-3 text-muted-foreground">{v.location}</td>
                          <td className="p-3 text-muted-foreground">{v.type}</td>
                          <td className="p-3 text-right text-foreground">{formatPrice(v.price_per_day)} so'm</td>
                          <td className="p-3 text-center">
                            <span className={`inline-block w-2 h-2 rounded-full ${v.available ? "bg-green-500" : "bg-red-500"}`} />
                          </td>
                          <td className="p-3 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openVenueEdit(v)}><Pencil className="w-3.5 h-3.5" /></Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteVenue(v.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </TabsContent>

          {/* SERVICES TAB */}
          <TabsContent value="services" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">Xizmatlar ro'yxati ({services.length})</h2>
              <Button onClick={openServiceCreate} size="sm" className="gap-1.5"><Plus className="w-4 h-4" /> Yangi xizmat</Button>
            </div>

            {loadingData ? (
              <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
            ) : services.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">Hali xizmatlar qo'shilmagan</div>
            ) : (
              <div className="border border-border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left p-3 font-medium text-muted-foreground">Nomi</th>
                      <th className="text-center p-3 font-medium text-muted-foreground">Holat</th>
                      <th className="text-right p-3 font-medium text-muted-foreground">Amallar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {services.map((s) => (
                      <tr key={s.id} className="hover:bg-muted/30 transition-colors">
                        <td className="p-3 font-medium text-foreground">{s.label}</td>
                        <td className="p-3 text-center">
                          <span className={`inline-block w-2 h-2 rounded-full ${s.active ? "bg-green-500" : "bg-red-500"}`} />
                        </td>
                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openServiceEdit(s)}><Pencil className="w-3.5 h-3.5" /></Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteService(s.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      {/* Venue Dialog */}
      <Dialog open={venueDialog} onOpenChange={setVenueDialog}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingVenue ? "Zalni tahrirlash" : "Yangi zal qo'shish"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Nomi *</Label>
                <Input value={venueForm.title} onChange={(e) => setVenueForm({ ...venueForm, title: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Joylashuv *</Label>
                <Input value={venueForm.location} onChange={(e) => setVenueForm({ ...venueForm, location: e.target.value })} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Manzil</Label>
              <Input value={venueForm.address || ""} onChange={(e) => setVenueForm({ ...venueForm, address: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <Label>Sig'im</Label>
                <Input type="number" value={venueForm.capacity} onChange={(e) => setVenueForm({ ...venueForm, capacity: +e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Reyting</Label>
                <Input type="number" step="0.1" min="0" max="5" value={venueForm.rating} onChange={(e) => setVenueForm({ ...venueForm, rating: +e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Narx (so'm)</Label>
                <Input type="number" value={venueForm.price_per_day} onChange={(e) => setVenueForm({ ...venueForm, price_per_day: +e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Turi</Label>
                <Select value={venueForm.type} onValueChange={(v) => setVenueForm({ ...venueForm, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Konsert zali">Konsert zali</SelectItem>
                    <SelectItem value="San'at saroyi">San'at saroyi</SelectItem>
                    <SelectItem value="Ko'rgazma zali">Ko'rgazma zali</SelectItem>
                    <SelectItem value="Konferens zal">Konferens zal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Tavsif</Label>
              <Textarea value={venueForm.description || ""} onChange={(e) => setVenueForm({ ...venueForm, description: e.target.value })} rows={3} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Ish vaqti</Label>
                <Input value={venueForm.working_hours || ""} onChange={(e) => setVenueForm({ ...venueForm, working_hours: e.target.value })} placeholder="9:00 — 22:00" />
              </div>
              <div className="space-y-1.5">
                <Label>Telefon</Label>
                <Input value={venueForm.contact_phone || ""} onChange={(e) => setVenueForm({ ...venueForm, contact_phone: e.target.value })} placeholder="+998 XX XXX XX XX" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Rasm URL</Label>
              <Input value={venueForm.image_url || ""} onChange={(e) => setVenueForm({ ...venueForm, image_url: e.target.value })} />
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={venueForm.available} onCheckedChange={(c) => setVenueForm({ ...venueForm, available: c })} />
              <Label>Mavjud</Label>
            </div>
            <Button onClick={saveVenue} disabled={saving} className="w-full">
              {saving && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              {editingVenue ? "Saqlash" : "Qo'shish"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Service Dialog */}
      <Dialog open={serviceDialog} onOpenChange={setServiceDialog}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{editingService ? "Xizmatni tahrirlash" : "Yangi xizmat qo'shish"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Nomi *</Label>
              <Input value={serviceForm.label} onChange={(e) => setServiceForm({ ...serviceForm, label: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Kalit so'z (ixtiyoriy)</Label>
              <Input value={serviceForm.label_key || ""} onChange={(e) => setServiceForm({ ...serviceForm, label_key: e.target.value })} placeholder="service.sound" />
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={serviceForm.active} onCheckedChange={(c) => setServiceForm({ ...serviceForm, active: c })} />
              <Label>Faol</Label>
            </div>
            <Button onClick={saveService} disabled={saving} className="w-full">
              {saving && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              {editingService ? "Saqlash" : "Qo'shish"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDashboard;
