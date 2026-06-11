import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";

interface VenueRow {
  id: string; title: string; location: string; type: string;
  price_per_day: number; available: boolean; capacity: number; organization_id: string | null;
}
interface OrgRow { id: string; name: string; }

export default function ListedVenuesPage() {
  const [venues, setVenues] = useState<VenueRow[]>([]);
  const [organizations, setOrganizations] = useState<OrgRow[]>([]);
  const [filterOrg, setFilterOrg] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [v, o] = await Promise.all([
        supabase.from("venues").select("*").eq("available", true).order("title"),
        supabase.from("organizations").select("*").order("name"),
      ]);
      setVenues((v.data as VenueRow[]) || []);
      setOrganizations((o.data as OrgRow[]) || []);
      setLoading(false);
    })();
  }, []);

  const formatPrice = (n: number) => n.toLocaleString("uz-UZ").replace(/,/g, " ");
  const filtered = filterOrg === "all" ? venues : venues.filter((v) => v.organization_id === filterOrg);
  const orgName = (id: string | null) => organizations.find((o) => o.id === id)?.name || "—";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-xl font-semibold text-foreground">Ijaradagi zallar ({filtered.length})</h1>
        <Select value={filterOrg} onValueChange={setFilterOrg}>
          <SelectTrigger className="w-[220px]"><SelectValue placeholder="Tashkilot" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Barchasi</SelectItem>
            {organizations.map((o) => <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
      ) : (
        <div className="border border-border rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left p-3 font-medium text-muted-foreground">Nomi</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Tashkilot</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Joylashuv</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Turi</th>
                  <th className="text-right p-3 font-medium text-muted-foreground">Sig'im</th>
                  <th className="text-right p-3 font-medium text-muted-foreground">Narxi</th>
                  <th className="text-center p-3 font-medium text-muted-foreground">Holat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((v) => (
                  <tr key={v.id} className="hover:bg-muted/30">
                    <td className="p-3 font-medium text-foreground">{v.title}</td>
                    <td className="p-3 text-muted-foreground">{orgName(v.organization_id)}</td>
                    <td className="p-3 text-muted-foreground">{v.location}</td>
                    <td className="p-3 text-muted-foreground">{v.type}</td>
                    <td className="p-3 text-right text-foreground">{v.capacity}</td>
                    <td className="p-3 text-right text-foreground">{formatPrice(v.price_per_day)} so'm</td>
                    <td className="p-3 text-center"><Badge className="bg-green-500/10 text-green-600 border-green-500/20">Faol</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
