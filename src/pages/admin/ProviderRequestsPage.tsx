import { useState, useEffect } from "react";
import { Check, X, Eye, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { ErpPageHeader, ErpDataTable, ErpColumn } from "@/components/admin/erp";

type Request = any;

const STATUS_LABELS: Record<string, string> = {
  pending: "Kutilmoqda",
  approved: "Qabul qilindi",
  rejected: "Rad etilgan",
};

const FILTERS: Array<{ value: string; label: string }> = [
  { value: "all", label: "Hammasi" },
  { value: "pending", label: "Yangi" },
  { value: "approved", label: "Qabul qilingan" },
  { value: "rejected", label: "Rad etilgan" },
];

function rangesOverlap(aF: string, aT: string, bF: string, bT: string) {
  return aF <= bT && bF <= aT;
}

export default function ProviderRequestsPage() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<Request | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState<string>("pending");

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

  // Realtime: any change reloads the list
  useEffect(() => {
    const ch = supabase
      .channel("admin-requests")
      .on("postgres_changes", { event: "*", schema: "public", table: "rental_requests" }, () => fetch_())
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, []);

  const reject = async (r: Request, note?: string) => {
    const { error } = await supabase
      .from("rental_requests")
      .update({ status: "rejected", admin_notes: note ?? adminNotes })
      .eq("id", r.id);
    if (error) { toast.error(error.message); return; }
    toast.success("Rad etildi");
    setDetail(null);
    fetch_();
  };

  const approve = async (r: Request) => {
    setBusy(true);
    try {
      // a date is taken only by an already-approved request
      const { data: free } = await supabase.rpc("check_venue_availability", {
        p_venue_id: r.venue_id,
        p_date_from: r.event_date,
        p_date_to: r.rental_type === "daily" ? (r.event_date_to || r.event_date) : r.event_date,
        p_time_from: r.rental_type === "hourly" ? r.time_from : null,
        p_time_to: r.rental_type === "hourly" ? r.time_to : null,
        p_exclude_id: r.id,
      });
      if (free === false) {
        toast.error("Bu sana allaqachon band");
        setBusy(false);
        return;
      }

      const { error } = await supabase
        .from("rental_requests")
        .update({ status: "approved", admin_notes: adminNotes || null })
        .eq("id", r.id);
      if (error) { toast.error(error.message); setBusy(false); return; }

      // auto-reject other pending requests for the same venue + overlapping date
      const { data: others } = await supabase
        .from("rental_requests")
        .select("*")
        .eq("venue_id", r.venue_id)
        .eq("status", "pending")
        .neq("id", r.id);

      const aF = r.event_date, aT = r.event_date_to || r.event_date;
      const conflicting = (others || []).filter((o: Request) => {
        const bF = o.event_date, bT = o.event_date_to || o.event_date;
        if (!rangesOverlap(aF, aT, bF, bT)) return false;
        if (r.rental_type === "daily" || o.rental_type === "daily") return true;
        return o.time_from < (r.time_to || "23:59") && r.time_from < (o.time_to || "23:59");
      });
      for (const o of conflicting) {
        await supabase
          .from("rental_requests")
          .update({ status: "rejected", admin_notes: "Sana boshqa mijozga tasdiqlandi" })
          .eq("id", o.id);
      }

      toast.success(
        conflicting.length > 0
          ? `Qabul qilindi. ${conflicting.length} ta bir xil sanadagi so'rov rad etildi.`
          : "Qabul qilindi"
      );
      setDetail(null);
      fetch_();
    } finally {
      setBusy(false);
    }
  };

  const statusBadge = (s: string) => {
    const tone: Record<string, string> = {
      pending: "bg-[#fef0c7] text-[#b54708]",
      approved: "bg-[#e6f4ea] text-[#1f9254]",
      rejected: "bg-[#fdeaea] text-[#d92d20]",
    };
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-md text-[13px] font-semibold whitespace-nowrap ${tone[s] || "bg-[#e7f1fe] text-[#1f80f0]"}`}>
        {STATUS_LABELS[s] || s}
      </span>
    );
  };

  const counts: Record<string, number> = requests.reduce((acc: any, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1;
    return acc;
  }, {});
  const visible = requests.filter((r) => (filter === "all" ? true : r.status === filter));

  const columns: ErpColumn<Request>[] = [
    {
      key: "requester_name",
      title: "Ism",
      sortable: true,
      render: (r) => (
        <span className="font-medium text-[#202224] dark:text-white">
          {r.requester_name}
          {r.applicant_type === "legal" && (
            <span className="ml-1.5 inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-semibold bg-[#e7f1fe] text-[#1f80f0]">YU</span>
          )}
        </span>
      ),
    },
    { key: "venue", title: "Zal", render: (r) => r.venue?.title || "—" },
    { key: "event_date", title: "Sana", sortable: true, render: (r) => r.event_date },
    { key: "rental_type", title: "Tur", render: (r) => (r.rental_type === "hourly" ? "Soatlik" : "Kunlik") },
    { key: "status", title: "Holat", className: "w-40", render: (r) => statusBadge(r.status) },
    {
      key: "actions",
      title: "Amallar",
      className: "w-20 text-right",
      render: (r) => (
        <button
          onClick={() => { setDetail(r); setAdminNotes(r.admin_notes || ""); }}
          className="w-8 h-8 inline-flex items-center justify-center rounded-md text-[#1f80f0] hover:bg-[#e7f1fe] transition-colors"
          title="Ko'rish"
        >
          <Eye className="w-4 h-4" />
        </button>
      ),
    },
  ];

  return (
    <div>
      <ErpPageHeader
        title="So'rovlarni ko'rib chiqish"
        right={
          <div className="flex flex-wrap gap-1">
            {FILTERS.map((f) => {
              const n = f.value === "all" ? requests.length : counts[f.value] || 0;
              const active = filter === f.value;
              return (
                <button
                  key={f.value}
                  onClick={() => setFilter(f.value)}
                  className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-[13px] font-semibold transition-colors ${
                    active
                      ? "bg-[#1f80f0] text-white"
                      : "bg-white dark:bg-[#273142] border border-[#e5e5e7] dark:border-[#313d4f] text-[#677488] hover:border-[#1f80f0]/40 hover:text-[#1f80f0]"
                  }`}
                >
                  {f.label}
                  {n > 0 && (
                    <span className={`inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded text-[10px] font-bold ${active ? "bg-white/25 text-white" : "bg-[#e7f1fe] text-[#1f80f0]"}`}>{n}</span>
                  )}
                </button>
              );
            })}
          </div>
        }
      />
      <ErpDataTable
        columns={columns}
        rows={visible}
        loading={loading}
        searchKeys={["requester_name", "event_date"]}
      />

      <Dialog open={!!detail} onOpenChange={() => setDetail(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto erp">
          <DialogHeader><DialogTitle className="text-[#202224] dark:text-white">So'rov tafsilotlari</DialogTitle></DialogHeader>
          {detail && (
            <div className="space-y-4 text-[14px] text-[#202224] dark:text-[#cfd5e0]">
              <div className="grid grid-cols-2 gap-2">
                <div><span className="text-[#677488]">Ism:</span> <b className="text-[#202224] dark:text-white">{detail.requester_name}</b></div>
                <div><span className="text-[#677488]">Telefon:</span> {detail.requester_phone}</div>
                <div><span className="text-[#677488]">Pasport:</span> {detail.passport_series} {detail.passport_number}</div>
                <div><span className="text-[#677488]">PINFL:</span> {detail.pinfl}</div>
                <div><span className="text-[#677488]">Zal:</span> {detail.venue?.title}</div>
                <div><span className="text-[#677488]">Tadbir:</span> {detail.event_type}</div>
                <div><span className="text-[#677488]">Mehmonlar:</span> {detail.guest_count}</div>
                <div><span className="text-[#677488]">Tur:</span> {detail.rental_type === "hourly" ? `Soatlik (${detail.time_from}–${detail.time_to})` : "Kunlik"}</div>
                <div><span className="text-[#677488]">Sana:</span> {detail.event_date}{detail.event_date_to && ` — ${detail.event_date_to}`}</div>
                <div className="flex items-center gap-1.5"><span className="text-[#677488]">Holat:</span> {statusBadge(detail.status)}</div>
              </div>

              {detail.applicant_type === "legal" && (
                <>
                  <div className="border-t border-[#e5e5e7] dark:border-[#313d4f]" />
                  <div>
                    <p className="font-semibold mb-2 text-[#202224] dark:text-white">Tashkilot rekvizitlari</p>
                    <div className="grid grid-cols-2 gap-2 text-[13px] text-[#677488]">
                      <div>Nomi: {detail.org_name}</div>
                      <div>Rahbar: {detail.org_director}</div>
                      <div className="col-span-2">Manzil: {detail.org_address}</div>
                      <div>STR/INN: {detail.org_str_inn}</div>
                      <div>X/r: {detail.org_account}</div>
                      <div>MFO: {detail.org_mfo}</div>
                      <div>OKONX: {detail.org_okonx}</div>
                      <div className="col-span-2">Tel: {detail.org_phone}</div>
                    </div>
                  </div>
                </>
              )}

              {detail.message && (
                <div className="text-[13px]"><span className="text-[#677488]">Xabar:</span> {detail.message}</div>
              )}

              <div className="border-t border-[#e5e5e7] dark:border-[#313d4f]" />

              <div className="space-y-1.5">
                <label className="text-[13px] font-semibold text-[#333] dark:text-white">Izoh (rad etish sababi)</label>
                <textarea rows={2} value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Masalan: sana band, ma'lumotlar to'liq emas..."
                  className="w-full px-3 py-2 rounded-lg border border-[#b9b9b9] dark:border-[#3a3f55] bg-white dark:bg-[#1f2636] text-[14px] outline-none focus:border-[#448aff] focus:ring-2 focus:ring-[#448aff]/20 transition resize-none" />
              </div>

              {detail.status === "pending" ? (
                <div className="flex gap-2">
                  <button
                    className="flex-1 inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-lg bg-[#e6f4ea] text-[#1f9254] hover:bg-[#d8eede] text-[14px] font-semibold transition-colors disabled:opacity-60"
                    disabled={busy}
                    onClick={() => approve(detail)}
                  >
                    {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Qabul qilish
                  </button>
                  <button
                    className="flex-1 inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-lg bg-[#fdeaea] text-[#d92d20] hover:bg-[#fbdcdc] text-[14px] font-semibold transition-colors disabled:opacity-60"
                    disabled={busy}
                    onClick={() => reject(detail)}
                  >
                    <X className="w-4 h-4" /> Rad etish
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-[14px]">
                  <span className="text-[#677488]">Yakuniy holat:</span> {statusBadge(detail.status)}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
