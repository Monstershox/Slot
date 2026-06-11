import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export type MyBookingRef = { token: string; venueTitle?: string; eventDate?: string };
const KEY = "my_bookings";

export function readMyBookings(): MyBookingRef[] {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
}
export function addMyBooking(b: MyBookingRef) {
  const list = readMyBookings().filter((x) => x.token !== b.token);
  list.unshift(b);
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 30)));
}
export function removeMyBooking(token: string) {
  localStorage.setItem(KEY, JSON.stringify(readMyBookings().filter((x) => x.token !== token)));
}

// Statuses worth surfacing on the bell — the organization has responded.
const ACTION_STATUSES = new Set(["approved", "rejected"]);

export function useMyBookings() {
  const [refs, setRefs] = useState<MyBookingRef[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const list = readMyBookings();
    setRefs(list);
    if (list.length === 0) { setRequests([]); setLoading(false); return; }
    setLoading(true);
    const results = await Promise.all(
      list.map((r) =>
        supabase.rpc("get_rental_request_by_token", { p_token: r.token })
          .then(({ data }) => (data as any[])?.[0])
      )
    );
    setRequests(results.filter(Boolean));
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const channel = supabase
      .channel("my-bookings-watch")
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "rental_requests" }, (payload) => {
        const tokens = readMyBookings().map((r) => r.token);
        const row: any = payload.new;
        if (tokens.includes(row.access_token)) {
          setRequests((prev) => prev.map((r) => (r.id === row.id ? { ...r, ...row } : r)));
        }
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const actionCount = requests.filter((r) => ACTION_STATUSES.has(r.status)).length;

  return { refs, requests, loading, actionCount, reload: load };
}