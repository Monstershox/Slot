import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import {
  ClipboardList, CheckCircle2, FileSignature, Trophy, Loader2,
  Calendar as CalendarIcon, TrendingUp, ExternalLink, Bell,
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from "recharts";
import { toast } from "sonner";
import { formatSum } from "@/data/services";
import { ErpPageHeader, ErpCard } from "@/components/admin/erp";

type Counts = {
  pending: number;
  todayEvents: number;
  awaitingContract: number;
  completedMonth: number;
};

type RecentReq = {
  id: string;
  requester_name: string;
  event_type: string;
  event_date: string;
  status: string;
  total_amount: number | null;
  access_token: string;
};

const STATUS_COLOR: Record<string, string> = {
  pending: "bg-[#f5a623]",
  approved: "bg-[#1f80f0]",
  permit_uploaded: "bg-[#1f80f0]",
  contract_sent: "bg-[#4480ff]",
  contract_signed: "bg-[#4480ff]",
  prepaid: "bg-[#4480ff]",
  confirmed: "bg-[#1f9254]",
  final_paid: "bg-[#1f9254]",
  completed: "bg-[#1f9254]",
  rejected: "bg-[#d92d20]",
  date_conflict: "bg-[#f5a623]",
};

const today = () => new Date().toISOString().slice(0, 10);
const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
const ymd = (d: Date) => d.toISOString().slice(0, 10);

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [counts, setCounts] = useState<Counts>({ pending: 0, todayEvents: 0, awaitingContract: 0, completedMonth: 0 });
  const [recent, setRecent] = useState<RecentReq[]>([]);
  const [heatmap, setHeatmap] = useState<{ date: string; count: number }[]>([]);
  const [trend, setTrend] = useState<{ date: string; pending: number; confirmed: number; rejected: number }[]>([]);
  const [topVenues, setTopVenues] = useState<{ title: string; count: number }[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    const now = new Date();
    const monthAgo = ymd(addDays(now, -30));
    const days14 = ymd(addDays(now, -13));
    const days30Forward = ymd(addDays(now, 30));

    const [pendingQ, todayQ, contractQ, monthQ, recentQ, heatQ, trendQ, topQ] = await Promise.all([
      supabase.from("rental_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
      supabase.from("rental_requests").select("id", { count: "exact", head: true }).eq("event_date", today()).in("status", ["confirmed", "completed", "contract_signed"]),
      supabase.from("rental_requests").select("id", { count: "exact", head: true }).in("status", ["contract_sent", "approved", "permit_uploaded"]),
      supabase.from("rental_requests").select("id", { count: "exact", head: true }).eq("status", "completed").gte("updated_at", monthAgo),
      supabase.from("rental_requests").select("id,requester_name,event_type,event_date,status,total_amount,access_token").order("created_at", { ascending: false }).limit(10),
      supabase.from("rental_requests").select("event_date,status").gte("event_date", today()).lte("event_date", days30Forward).neq("status", "rejected").neq("status", "date_conflict"),
      supabase.from("rental_requests").select("created_at,status").gte("created_at", days14),
      supabase.from("rental_requests").select("venue_id,venues(title)").gte("created_at", monthAgo).neq("status", "rejected"),
    ]);

    setCounts({
      pending: pendingQ.count || 0,
      todayEvents: todayQ.count || 0,
      awaitingContract: contractQ.count || 0,
      completedMonth: monthQ.count || 0,
    });
    setRecent((recentQ.data as RecentReq[]) || []);

    // heatmap
    const hMap = new Map<string, number>();
    ((heatQ.data as any[]) || []).forEach((r) => {
      hMap.set(r.event_date, (hMap.get(r.event_date) || 0) + 1);
    });
    const hList: { date: string; count: number }[] = [];
    for (let i = 0; i < 30; i++) {
      const d = ymd(addDays(now, i));
      hList.push({ date: d, count: hMap.get(d) || 0 });
    }
    setHeatmap(hList);

    // trend
    const tMap = new Map<string, { pending: number; confirmed: number; rejected: number }>();
    for (let i = 13; i >= 0; i--) {
      tMap.set(ymd(addDays(now, -i)), { pending: 0, confirmed: 0, rejected: 0 });
    }
    ((trendQ.data as any[]) || []).forEach((r) => {
      const d = (r.created_at || "").slice(0, 10);
      const bucket = tMap.get(d);
      if (!bucket) return;
      if (r.status === "pending") bucket.pending++;
      else if (["confirmed", "completed", "final_paid", "prepaid", "contract_signed"].includes(r.status)) bucket.confirmed++;
      else if (r.status === "rejected") bucket.rejected++;
    });
    setTrend(Array.from(tMap.entries()).map(([date, v]) => ({ date: date.slice(5), ...v })));

    // top venues
    const vMap = new Map<string, { title: string; count: number }>();
    ((topQ.data as any[]) || []).forEach((r) => {
      const title = r.venues?.title || "—";
      const key = r.venue_id || title;
      const prev = vMap.get(key) || { title, count: 0 };
      prev.count++;
      vMap.set(key, prev);
    });
    setTopVenues(Array.from(vMap.values()).sort((a, b) => b.count - a.count).slice(0, 5));

    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  // Realtime: refresh + toast on new pending
  useEffect(() => {
    const ch = supabase
      .channel("admin-dashboard")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "rental_requests" }, (payload) => {
        const row: any = payload.new;
        toast.info("Yangi so'rov", { description: `${row.requester_name} — ${row.event_type}`, icon: <Bell className="w-4 h-4" /> });
        load();
      })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "rental_requests" }, load)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [load]);

  const maxHeat = Math.max(1, ...heatmap.map((h) => h.count));

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-[#9aa3b2]" />
      </div>
    );
  }

  return (
    <div>
      <ErpPageHeader title="Dashboard" />

      {/* Counters */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <StatCard icon={<ClipboardList className="w-5 h-5" />} label="Yangi so'rovlar" value={counts.pending} link="/admin/provider-requests" />
        <StatCard icon={<CalendarIcon className="w-5 h-5" />} label="Bugun tadbirlar" value={counts.todayEvents} />
        <StatCard icon={<FileSignature className="w-5 h-5" />} label="Shartnoma kutilmoqda" value={counts.awaitingContract} />
        <StatCard icon={<CheckCircle2 className="w-5 h-5" />} label="Oyda yakunlangan" value={counts.completedMonth} />
      </div>

      {/* Middle row */}
      <div className="grid lg:grid-cols-2 gap-4 mb-5">
        <ErpCard className="p-5">
          <div className="mb-1 flex items-center gap-2 text-base font-bold text-[#202224] dark:text-white">
            <CalendarIcon className="w-4 h-4 text-[#1f80f0]" />Keyingi 30 kun bandligi
          </div>
          <p className="text-[13px] text-[#677488] mb-4">Har bir kun uchun tadbirlar soni</p>
          <div className="grid grid-cols-10 gap-1.5">
            {heatmap.map((h) => {
              const intensity = h.count === 0 ? 0 : Math.min(1, h.count / maxHeat);
              const d = new Date(h.date);
              return (
                <div
                  key={h.date}
                  title={`${h.date}: ${h.count} ta`}
                  className="aspect-square rounded flex items-center justify-center text-[10px] font-medium border border-[#e5e5e7] dark:border-[#313d4f]"
                  style={{
                    backgroundColor: h.count === 0 ? "#f1f3f7" : `rgba(31, 128, 240, ${0.2 + intensity * 0.8})`,
                    color: intensity > 0.5 ? "#ffffff" : "#202224",
                  }}
                >
                  {d.getDate()}
                </div>
              );
            })}
          </div>
        </ErpCard>

        <ErpCard className="p-5">
          <div className="mb-1 flex items-center gap-2 text-base font-bold text-[#202224] dark:text-white">
            <TrendingUp className="w-4 h-4 text-[#1f80f0]" />14 kunlik dinamika
          </div>
          <p className="text-[13px] text-[#677488] mb-4">So'rovlar holati bo'yicha</p>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e7" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#677488" }} />
                <YAxis tick={{ fontSize: 10, fill: "#677488" }} allowDecimals={false} />
                <Tooltip contentStyle={{ background: "#ffffff", border: "1px solid #e5e5e7", borderRadius: 8, fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="pending" stroke="#f5a623" strokeWidth={2} name="Yangi" />
                <Line type="monotone" dataKey="confirmed" stroke="#1f9254" strokeWidth={2} name="Tasdiqlangan" />
                <Line type="monotone" dataKey="rejected" stroke="#d92d20" strokeWidth={2} name="Rad etilgan" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ErpCard>
      </div>

      {/* Bottom row */}
      <div className="grid lg:grid-cols-3 gap-4">
        <ErpCard className="lg:col-span-2 p-5">
          <div className="mb-4 text-base font-bold text-[#202224] dark:text-white">Oxirgi 10 so'rov</div>
          <div className="space-y-2">
            {recent.length === 0 && <p className="text-sm text-[#677488]">So'rovlar yo'q</p>}
            {recent.map((r) => (
              <div key={r.id} className="flex items-center gap-3 p-2 rounded-md hover:bg-[#f8f9fb] dark:hover:bg-[#1f2636] transition-colors">
                <div className={`w-2 h-2 rounded-full ${STATUS_COLOR[r.status] || "bg-[#9aa3b2]"}`} />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-[#202224] dark:text-white truncate">{r.requester_name}</div>
                  <div className="text-xs text-[#677488] truncate">{r.event_type} · {r.event_date}</div>
                </div>
                <div className="text-xs text-[#677488] hidden md:block">{formatSum(r.total_amount || 0)}</div>
                <Link
                  to={`/booking/${r.access_token}`}
                  target="_blank"
                  className="w-7 h-7 inline-flex items-center justify-center rounded-md text-[#9aa3b2] hover:bg-[#eef0f3] dark:hover:bg-[#313d4f] hover:text-[#1f80f0] transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
          <div className="mt-3 pt-3 border-t border-[#eef0f3] dark:border-[#313d4f]">
            <Link
              to="/admin/provider-requests"
              className="flex items-center justify-center w-full h-10 rounded-lg border border-[#e5e5e7] dark:border-[#3a3f55] text-[14px] font-semibold text-[#677488] hover:border-[#1f80f0]/40 hover:text-[#1f80f0] transition-colors"
            >
              Barcha so'rovlarni ko'rish
            </Link>
          </div>
        </ErpCard>

        <ErpCard className="p-5">
          <div className="mb-1 flex items-center gap-2 text-base font-bold text-[#202224] dark:text-white">
            <Trophy className="w-4 h-4 text-[#f5a623]" />Top zallar
          </div>
          <p className="text-[13px] text-[#677488] mb-4">Oxirgi 30 kun</p>
          <div className="space-y-2.5">
            {topVenues.length === 0 && <p className="text-sm text-[#677488]">Ma'lumot yo'q</p>}
            {topVenues.map((v, i) => (
              <div key={i} className="flex items-center gap-2.5">
                <span className="w-6 h-6 shrink-0 inline-flex items-center justify-center rounded-md bg-[#1f80f0]/10 text-[#1f80f0] text-[13px] font-bold">{i + 1}</span>
                <span className="text-sm flex-1 truncate text-[#202224] dark:text-white">{v.title}</span>
                <span className="px-2.5 py-0.5 rounded-md bg-[#1f80f0] text-white text-[12px] font-bold">{v.count}</span>
              </div>
            ))}
          </div>
        </ErpCard>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, link }: { icon: React.ReactNode; label: string; value: number; link?: string }) {
  const body = (
    <ErpCard className="p-4 hover:shadow-md transition-shadow cursor-pointer">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-lg flex items-center justify-center bg-[#1f80f0]/10 text-[#1f80f0]">{icon}</div>
        <div>
          <div className="text-2xl font-bold text-[#202224] dark:text-white leading-none">{value}</div>
          <div className="text-xs text-[#677488] mt-1.5">{label}</div>
        </div>
      </div>
    </ErpCard>
  );
  return link ? <Link to={link}>{body}</Link> : body;
}
