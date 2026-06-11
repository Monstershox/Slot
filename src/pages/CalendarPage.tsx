import { useEffect, useState, useCallback } from "react";
import { ChevronLeft, ChevronRight, Building2, Lock, Unlock, Loader2 } from "lucide-react";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { ErpPageHeader, ErpCard } from "@/components/admin/erp";

interface Venue { id: string; title: string; }
interface Booking {
  id: string; venue_id: string; event_date: string; event_date_to: string | null;
  requester_name: string; event_type: string | null;
}
interface Blocked { id: string; venue_id: string; date: string; }

const MONTH_NAMES = [
  "Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun",
  "Iyul", "Avgust", "Sentabr", "Oktabr", "Noyabr", "Dekabr",
];
const DAY_NAMES = ["Du", "Se", "Cho", "Pa", "Ju", "Sha", "Ya"];

const getDaysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
const getFirstDayOfMonth = (y: number, m: number) => {
  const d = new Date(y, m, 1).getDay();
  return d === 0 ? 6 : d - 1; // Monday-first
};
const dateStr = (y: number, m: number, d: number) =>
  `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const inRange = (date: string, start: string, end: string) => date >= start && date <= end;

const CalendarPage = () => {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [venues, setVenues] = useState<Venue[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [blocked, setBlocked] = useState<Blocked[]>([]);
  const [selectedVenueId, setSelectedVenueId] = useState<string>("all");
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const [v, r, b] = await Promise.all([
      supabase.from("venues").select("id, title").order("title"),
      supabase.from("rental_requests")
        .select("id, venue_id, event_date, event_date_to, requester_name, event_type")
        .eq("status", "approved"),
      supabase.from("blocked_dates").select("*"),
    ]);
    setVenues((v.data as Venue[]) || []);
    setBookings((r.data as Booking[]) || []);
    setBlocked((b.data as Blocked[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  // realtime: bookings + blocked days
  useEffect(() => {
    const ch = supabase
      .channel("calendar-watch")
      .on("postgres_changes", { event: "*", schema: "public", table: "rental_requests" }, () => load())
      .on("postgres_changes", { event: "*", schema: "public", table: "blocked_dates" }, () => load())
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [load]);

  const specificVenue = selectedVenueId !== "all";
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const todayStr = dateStr(today.getFullYear(), today.getMonth(), today.getDate());

  const venueFilter = (vid: string) => selectedVenueId === "all" || vid === selectedVenueId;
  const bookingsForDate = (ds: string) =>
    bookings.filter((b) => venueFilter(b.venue_id) && inRange(ds, b.event_date, b.event_date_to || b.event_date));
  const blockedRowFor = (ds: string) =>
    specificVenue ? blocked.find((b) => b.venue_id === selectedVenueId && b.date === ds) : undefined;

  const prevMonth = () => { if (month === 0) { setMonth(11); setYear((y) => y - 1); } else setMonth((m) => m - 1); };
  const nextMonth = () => { if (month === 11) { setMonth(0); setYear((y) => y + 1); } else setMonth((m) => m + 1); };

  const toggleBlock = async (ds: string) => {
    if (!specificVenue) { toast.error("Avval zalni tanlang"); return; }
    if (bookingsForDate(ds).length > 0) { toast.error("Bu kun bron qilingan, yopib bo'lmaydi"); return; }
    setBusy(true);
    const existing = blockedRowFor(ds);
    if (existing) {
      const { error } = await supabase.from("blocked_dates").delete().eq("id", existing.id);
      if (error) toast.error(error.message); else toast.success("Kun ochildi");
    } else {
      const { error } = await supabase.from("blocked_dates").insert({ venue_id: selectedVenueId, date: ds });
      if (error) toast.error(error.message); else toast.success("Kun yopildi (band)");
    }
    await load();
    setBusy(false);
  };

  const onDayClick = (ds: string) => {
    setSelectedDate(ds);
    if (specificVenue) toggleBlock(ds);
  };

  const selDayBookings = selectedDate ? bookingsForDate(selectedDate) : [];
  const selDayBlocked = selectedDate ? blockedRowFor(selectedDate) : undefined;

  return (
    <div>
      <ErpPageHeader title="Kalendar" />

      <div className="space-y-5">
        {/* Controls */}
        <ErpCard className="p-4">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={prevMonth} className="w-10 h-10 rounded-lg border border-[#e5e5e7] dark:border-[#313d4f] flex items-center justify-center text-[#677488] hover:border-[#1f80f0]/40 hover:text-[#1f80f0] transition-colors">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <h2 className="text-xl font-bold text-[#202224] dark:text-white min-w-[180px] text-center">
                {MONTH_NAMES[month]} {year}
              </h2>
              <button onClick={nextMonth} className="w-10 h-10 rounded-lg border border-[#e5e5e7] dark:border-[#313d4f] flex items-center justify-center text-[#677488] hover:border-[#1f80f0]/40 hover:text-[#1f80f0] transition-colors">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <Select value={selectedVenueId} onValueChange={(v) => { setSelectedVenueId(v); setSelectedDate(null); }}>
              <SelectTrigger className="w-full sm:w-80 h-10 rounded-lg border-[#e5e5e7] dark:border-[#313d4f]">
                <SelectValue placeholder="Barcha zallar" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Barcha zallar</SelectItem>
                {venues.map((v) => <SelectItem key={v.id} value={v.id}>{v.title}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {/* Legend + hint */}
          <div className="flex flex-wrap items-center gap-4 text-xs mt-4 text-[#677488]">
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-[#1f80f0]" /> Bron (tasdiqlangan)</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-[#fdeaea] border border-[#d92d20]" /> Yopilgan</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-[#f1f3f7] dark:bg-[#1f2636] border border-[#e5e5e7] dark:border-[#313d4f]" /> Bo'sh</span>
            <span className="ml-auto font-medium text-[#1f80f0]">
              {specificVenue ? "Kun ustiga bosib yoping/oching" : "Yopish uchun zalni tanlang"}
            </span>
          </div>
        </ErpCard>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
          {/* Calendar grid */}
          <ErpCard className="lg:col-span-3 overflow-hidden relative">
            {(loading || busy) && (
              <div className="absolute inset-0 bg-white/50 dark:bg-[#273142]/50 flex items-center justify-center z-10">
                <Loader2 className="w-6 h-6 animate-spin text-[#1f80f0]" />
              </div>
            )}
            <div className="grid grid-cols-7 border-b border-[#e5e5e7] dark:border-[#313d4f]">
              {DAY_NAMES.map((d) => (
                <div key={d} className="py-2.5 text-center text-xs font-semibold text-[#677488]">{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {Array.from({ length: firstDay }).map((_, i) => (
                <div key={`e-${i}`} className="h-24 border-b border-r border-[#eef0f3] dark:border-[#313d4f]" />
              ))}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const ds = dateStr(year, month, day);
                const dayBookings = bookingsForDate(ds);
                const blk = blockedRowFor(ds);
                const isToday = ds === todayStr;
                const isSelected = ds === selectedDate;

                return (
                  <button
                    key={day}
                    onClick={() => onDayClick(ds)}
                    className={`h-24 border-b border-r border-[#eef0f3] dark:border-[#313d4f] p-1.5 text-left transition-colors hover:bg-[#1f80f0]/10 ${
                      isSelected ? "bg-[#1f80f0]/5 ring-1 ring-inset ring-[#1f80f0]" : ""
                    } ${blk ? "bg-[#fdeaea]/60 dark:bg-[#d92d20]/10" : ""}`}
                  >
                    <span className={`inline-flex items-center justify-center w-6 h-6 text-xs font-semibold rounded-full ${
                      isToday ? "bg-[#1f80f0] text-white" : "text-[#202224] dark:text-white"
                    }`}>
                      {day}
                    </span>
                    <div className="mt-0.5 space-y-0.5 overflow-hidden">
                      {blk && (
                        <div className="text-[10px] leading-tight px-1 py-0.5 rounded bg-[#fdeaea] text-[#d92d20] font-semibold flex items-center gap-0.5">
                          <Lock className="w-2.5 h-2.5" /> Yopilgan
                        </div>
                      )}
                      {dayBookings.slice(0, blk ? 1 : 2).map((b) => {
                        const venue = venues.find((v) => v.id === b.venue_id);
                        return (
                          <div key={b.id} className="text-[10px] leading-tight px-1 py-0.5 rounded truncate bg-[#1f80f0] text-white">
                            {selectedVenueId === "all" ? (venue?.title.split(" ")[0] || "Bron") : (b.event_type || b.requester_name)}
                          </div>
                        );
                      })}
                      {dayBookings.length > (blk ? 1 : 2) && (
                        <div className="text-[10px] text-[#677488] px-1">+{dayBookings.length - (blk ? 1 : 2)}</div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </ErpCard>

          {/* Sidebar */}
          <div className="space-y-5">
            <ErpCard className="p-4">
              <h3 className="font-bold text-[#202224] dark:text-white mb-3 text-sm">
                {selectedDate
                  ? `${Number(selectedDate.split("-")[2])} ${MONTH_NAMES[Number(selectedDate.split("-")[1]) - 1]}`
                  : "Sana tanlang"}
              </h3>

              {!selectedDate && (
                <p className="text-xs text-[#677488]">Kalendardagi kunni bosing</p>
              )}

              {selectedDate && (
                <div className="space-y-3">
                  {/* block toggle for a specific venue */}
                  {specificVenue && selDayBookings.length === 0 && (
                    <button
                      onClick={() => toggleBlock(selectedDate)}
                      disabled={busy}
                      className={`w-full inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-lg text-[14px] font-semibold transition-colors disabled:opacity-60 ${
                        selDayBlocked
                          ? "bg-[#e6f4ea] text-[#1f9254] hover:bg-[#d8eede]"
                          : "bg-[#fdeaea] text-[#d92d20] hover:bg-[#fbdcdc]"
                      }`}
                    >
                      {selDayBlocked ? <><Unlock className="w-4 h-4" /> Ochish</> : <><Lock className="w-4 h-4" /> Band qilish</>}
                    </button>
                  )}
                  {specificVenue && selDayBlocked && (
                    <p className="text-xs text-[#d92d20] flex items-center gap-1"><Lock className="w-3 h-3" /> Bu kun yopilgan (band)</p>
                  )}
                  {!specificVenue && (
                    <p className="text-xs text-[#677488]">Yopish uchun yuqorida zalni tanlang</p>
                  )}

                  {selDayBookings.length === 0 ? (
                    <div className="text-center py-4 text-[#677488]">
                      <Building2 className="w-7 h-7 mx-auto mb-1.5 opacity-30" />
                      <p className="text-xs">Bu kunda bron yo'q</p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {selDayBookings.map((b) => {
                        const venue = venues.find((v) => v.id === b.venue_id);
                        return (
                          <div key={b.id} className="border border-[#e5e5e7] dark:border-[#313d4f] rounded-lg p-3 space-y-1">
                            <p className="text-sm font-semibold text-[#202224] dark:text-white leading-tight">{venue?.title}</p>
                            <div className="text-xs text-[#677488] space-y-0.5">
                              <p>📋 {b.event_type || "—"}</p>
                              <p>👤 {b.requester_name}</p>
                              <p>📅 {b.event_date}{b.event_date_to && ` — ${b.event_date_to}`}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </ErpCard>

            {/* Month stats */}
            <ErpCard className="p-4">
              <h3 className="font-bold text-[#202224] dark:text-white mb-3 text-sm">Oy statistikasi</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#677488]">Bron qilingan kunlar</span>
                  <span className="font-bold text-[#1f80f0]">
                    {bookings.filter((b) => venueFilter(b.venue_id) && b.event_date.startsWith(`${year}-${String(month + 1).padStart(2, "0")}`)).length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#677488]">Yopilgan kunlar</span>
                  <span className="font-bold text-[#d92d20]">
                    {blocked.filter((b) => venueFilter(b.venue_id) && b.date.startsWith(`${year}-${String(month + 1).padStart(2, "0")}`)).length}
                  </span>
                </div>
              </div>
            </ErpCard>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarPage;
