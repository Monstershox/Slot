import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CheckCircle2, XCircle, Clock, Phone, ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";

const STATUS_LABEL: Record<string, { label: string; color: string }> = {
  pending: { label: "Ko'rib chiqilmoqda", color: "bg-yellow-500" },
  approved: { label: "Qabul qilindi", color: "bg-green-600" },
  rejected: { label: "Rad etilgan", color: "bg-destructive" },
};

export default function BookingStatusPage() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [req, setReq] = useState<any>(null);
  const [venueInfo, setVenueInfo] = useState<any>(null);

  const load = async () => {
    if (!token) return;
    setLoading(true);
    const { data, error } = await supabase.rpc("get_rental_request_by_token", { p_token: token });
    if (error) toast.error(error.message);
    const r = (data as any[])?.[0] || null;
    setReq(r);
    if (r?.venue_id) {
      const { data: v } = await supabase
        .from("venues")
        .select("title, contact_phone, organization:organizations(name, phone)")
        .eq("id", r.venue_id)
        .maybeSingle();
      setVenueInfo(v);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, [token]);

  // Realtime: refresh when this request changes
  useEffect(() => {
    if (!token) return;
    const ch = supabase
      .channel(`booking-${token}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "rental_requests" }, (payload) => {
        const row: any = payload.new;
        if (row.access_token === token) {
          setReq((prev: any) => (prev ? { ...prev, ...row } : prev));
          toast.info("Holat yangilandi");
        }
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [token]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin" /></div>;
  if (!req) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">So'rov topilmadi</div>;

  const status = STATUS_LABEL[req.status] || { label: req.status, color: "bg-muted" };
  const contactPhone = venueInfo?.contact_phone || venueInfo?.organization?.phone;

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <Button variant="ghost" size="sm" onClick={() => navigate("/my-bookings")}>
          <ArrowLeft className="w-4 h-4 mr-1" />Mening so'rovlarim
        </Button>
        <h1 className="font-heading text-2xl md:text-3xl font-bold text-foreground">Bron so'rovi holati</h1>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <CardTitle>So'rov #{String(req.id).slice(0, 8)}</CardTitle>
                <CardDescription>{venueInfo?.title || req.event_type} — {req.event_date}</CardDescription>
              </div>
              <Badge className={`${status.color} text-white`}>{status.label}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="grid grid-cols-2 gap-2">
              <div><span className="text-muted-foreground">F.I.O:</span> {req.requester_name}</div>
              <div><span className="text-muted-foreground">Telefon:</span> {req.requester_phone}</div>
              <div><span className="text-muted-foreground">Tadbir:</span> {req.event_type}</div>
              <div><span className="text-muted-foreground">Mehmonlar:</span> {req.guest_count}</div>
              <div><span className="text-muted-foreground">Tur:</span> {req.applicant_type === "legal" ? "Yuridik" : "Jismoniy"}</div>
              <div>
                <span className="text-muted-foreground">Ijara:</span>{" "}
                {req.rental_type === "hourly" ? `Soatlik (${req.time_from}–${req.time_to})` : "Kunlik"}
                {req.event_date_to && ` · ${req.event_date} — ${req.event_date_to}`}
              </div>
            </div>
            {req.message && (
              <div className="pt-2 border-t border-border text-muted-foreground">
                <span className="font-medium text-foreground">Izoh:</span> {req.message}
              </div>
            )}
          </CardContent>
        </Card>

        {/* status-specific message */}
        {req.status === "pending" && (
          <Alert>
            <Clock className="w-4 h-4" />
            <AlertTitle>So'rovingiz ko'rib chiqilmoqda</AlertTitle>
            <AlertDescription className="text-sm">
              Tashkilot so'rovingizni ko'rib chiqmoqda. Javob shu sahifada avtomatik yangilanadi.
            </AlertDescription>
          </Alert>
        )}

        {req.status === "approved" && (
          <Card className="border-green-500/40 bg-green-500/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-400">
                <CheckCircle2 className="w-5 h-5" /> So'rovingiz qabul qilindi!
              </CardTitle>
              <CardDescription>
                Tashkilot tez orada siz bilan bog'lanadi. Shartnoma va to'lov shartlari telefon orqali kelishiladi.
              </CardDescription>
            </CardHeader>
            {contactPhone && (
              <CardContent>
                <a href={`tel:${contactPhone}`} className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
                  <Phone className="w-4 h-4" /> {contactPhone}
                </a>
                {venueInfo?.organization?.name && (
                  <p className="text-xs text-muted-foreground mt-1">{venueInfo.organization.name}</p>
                )}
              </CardContent>
            )}
          </Card>
        )}

        {req.status === "rejected" && (
          <Alert variant="destructive">
            <XCircle className="w-4 h-4" />
            <AlertTitle>So'rov rad etildi</AlertTitle>
            {req.admin_notes && <AlertDescription>{req.admin_notes}</AlertDescription>}
          </Alert>
        )}
      </div>
    </div>
  );
}
