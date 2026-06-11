import { useNavigate } from "react-router-dom";
import { useMyBookings, removeMyBooking } from "@/hooks/useMyBookings";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, ChevronRight, Loader2, Trash2 } from "lucide-react";

const STATUS_LABEL: Record<string, { label: string; color: string }> = {
  pending: { label: "Ko'rib chiqilmoqda", color: "bg-yellow-500" },
  approved: { label: "Qabul qilindi", color: "bg-green-600" },
  rejected: { label: "Rad etilgan", color: "bg-destructive" },
};

export default function MyBookingsPage() {
  const navigate = useNavigate();
  const { requests, loading, refs, reload } = useMyBookings();

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => navigate("/")}><ArrowLeft className="w-4 h-4 mr-1" />Bosh sahifa</Button>
          <h1 className="text-xl font-heading font-bold ml-2">Mening so'rovlarim</h1>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
        ) : requests.length === 0 ? (
          <Card><CardContent className="py-12 text-center text-muted-foreground">Hozircha so'rovlar yo'q</CardContent></Card>
        ) : (
          requests.map((r) => {
            const s = STATUS_LABEL[r.status] || { label: r.status, color: "bg-muted" };
            const ref = refs.find((x) => x.token === r.access_token);
            return (
              <Card key={r.id} className="hover:border-primary/40 transition cursor-pointer" onClick={() => navigate(`/booking/${r.access_token}`)}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <CardTitle className="text-base">{ref?.venueTitle || `So'rov #${String(r.id).slice(0, 8)}`}</CardTitle>
                      <CardDescription className="text-xs">{r.event_type} · {r.event_date}</CardDescription>
                    </div>
                    <Badge className={`${s.color} text-white whitespace-nowrap`}>{s.label}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="flex items-center justify-between pt-0">
                  <div className="text-xs text-muted-foreground">{r.requester_name} · {r.guest_count} mehmon</div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); if (confirm("O'chirilsinmi?")) { removeMyBooking(r.access_token); reload(); } }}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}