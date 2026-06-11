import { useState, useEffect } from "react";
import { Loader2, Check, X, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface Request {
  id: string; venue_id: string; requester_name: string; requester_phone: string;
  requester_email: string | null; event_date: string; event_type: string | null;
  guest_count: number; message: string | null; status: string;
  selected_services: string[] | null; created_at: string;
  venue?: { title: string };
}

export default function RentalRequestsPage() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<Request | null>(null);

  const fetch_ = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("rental_requests")
      .select("*, venue:venues(title)")
      .order("created_at", { ascending: false });
    setRequests((data as any[]) || []);
    setLoading(false);
  };

  useEffect(() => { fetch_(); }, []);

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("rental_requests").update({ status }).eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success(status === "approved" ? "Tasdiqlandi" : "Rad etildi");
    fetch_();
    if (detail?.id === id) setDetail(null);
  };

  const statusBadge = (s: string) => {
    if (s === "approved") return <Badge className="bg-green-500/10 text-green-600 border-green-500/20">Tasdiqlangan</Badge>;
    if (s === "rejected") return <Badge variant="destructive" className="bg-red-500/10 text-red-600 border-red-500/20">Rad etilgan</Badge>;
    return <Badge variant="secondary">Kutilmoqda</Badge>;
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-foreground">Ijara so'rovlari</h1>
      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
      ) : requests.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">Hali so'rovlar yo'q</div>
      ) : (
        <div className="border border-border rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left p-3 font-medium text-muted-foreground">Ism</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Zal</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Sana</th>
                  <th className="text-center p-3 font-medium text-muted-foreground">Holat</th>
                  <th className="text-right p-3 font-medium text-muted-foreground">Amallar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {requests.map((r) => (
                  <tr key={r.id} className="hover:bg-muted/30">
                    <td className="p-3 text-foreground">{r.requester_name}</td>
                    <td className="p-3 text-muted-foreground">{r.venue?.title || "—"}</td>
                    <td className="p-3 text-muted-foreground">{r.event_date}</td>
                    <td className="p-3 text-center">{statusBadge(r.status)}</td>
                    <td className="p-3 text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setDetail(r)}><Eye className="w-3.5 h-3.5" /></Button>
                        {r.status === "pending" && (
                          <>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-green-600" onClick={() => updateStatus(r.id, "approved")}><Check className="w-3.5 h-3.5" /></Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => updateStatus(r.id, "rejected")}><X className="w-3.5 h-3.5" /></Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Dialog open={!!detail} onOpenChange={() => setDetail(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>So'rov tafsilotlari</DialogTitle></DialogHeader>
          {detail && (
            <div className="space-y-3 text-sm">
              <div><span className="text-muted-foreground">Ism:</span> <span className="text-foreground font-medium">{detail.requester_name}</span></div>
              <div><span className="text-muted-foreground">Telefon:</span> <span className="text-foreground">{detail.requester_phone}</span></div>
              {detail.requester_email && <div><span className="text-muted-foreground">Email:</span> <span className="text-foreground">{detail.requester_email}</span></div>}
              <div><span className="text-muted-foreground">Zal:</span> <span className="text-foreground">{detail.venue?.title}</span></div>
              <div><span className="text-muted-foreground">Sana:</span> <span className="text-foreground">{detail.event_date}</span></div>
              {detail.event_type && <div><span className="text-muted-foreground">Tadbir turi:</span> <span className="text-foreground">{detail.event_type}</span></div>}
              {detail.guest_count > 0 && <div><span className="text-muted-foreground">Mehmonlar:</span> <span className="text-foreground">{detail.guest_count}</span></div>}
              {detail.message && <div><span className="text-muted-foreground">Xabar:</span> <span className="text-foreground">{detail.message}</span></div>}
              <div><span className="text-muted-foreground">Holat:</span> {statusBadge(detail.status)}</div>
              {detail.status === "pending" && (
                <div className="flex gap-2 pt-2">
                  <Button size="sm" className="flex-1 bg-green-600 hover:bg-green-700" onClick={() => updateStatus(detail.id, "approved")}>Tasdiqlash</Button>
                  <Button size="sm" variant="destructive" className="flex-1" onClick={() => updateStatus(detail.id, "rejected")}>Rad etish</Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
