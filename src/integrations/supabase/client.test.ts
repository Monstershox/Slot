import { describe, it, expect, beforeEach } from "vitest";
import { supabase, resetMockDb } from "./client";

beforeEach(() => {
  localStorage.clear();
  resetMockDb();
});

describe("mock supabase data layer", () => {
  it("seeds venues and supports select + order", async () => {
    const { data, error } = await supabase
      .from("venues")
      .select("*")
      .order("rating", { ascending: false });
    expect(error).toBeNull();
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThan(40);
    // ordered desc by rating
    for (let i = 1; i < data.length; i++) {
      expect(data[i - 1].rating >= data[i].rating).toBe(true);
    }
    // venue ids are string uuids (booking modal requires this)
    expect(typeof data[0].id).toBe("string");
  });

  it("count + head returns count only", async () => {
    const { data, count } = await supabase
      .from("venues")
      .select("id", { count: "exact", head: true });
    expect(data).toBeNull();
    expect(count).toBeGreaterThan(40);
  });

  it("eq filter + maybeSingle", async () => {
    const all = await supabase.from("venues").select("*");
    const target = all.data[0];
    const { data } = await supabase.from("venues").select("title").eq("id", target.id).maybeSingle();
    expect(data.title).toBe(target.title);
  });

  it("inserts a rental_request and reads it back via rpc token", async () => {
    const venue = (await supabase.from("venues").select("*")).data[0];
    const token = "tok-123";
    const { error } = await supabase.from("rental_requests").insert({
      access_token: token,
      venue_id: venue.id,
      applicant_type: "individual",
      requester_name: "Test",
      requester_phone: "+998901112233",
      event_type: "Konsert",
      guest_count: 50,
      rental_type: "daily",
      event_date: "2026-07-01",
      total_amount: 1000000,
      prepayment_amount: 300000,
      status: "pending",
    });
    expect(error).toBeNull();

    const got = await supabase.rpc("get_rental_request_by_token", { p_token: token });
    expect(got.data.length).toBe(1);
    expect(got.data[0].requester_name).toBe("Test");
  });

  it("check_venue_availability: only approved requests block a date", async () => {
    const venue = (await supabase.from("venues").select("*")).data[0];

    // a PENDING request must NOT block — several clients may apply for a free date
    await supabase.from("rental_requests").insert({
      access_token: "p1", venue_id: venue.id, applicant_type: "individual",
      requester_name: "P", requester_phone: "x", rental_type: "daily",
      event_date: "2026-08-10", event_date_to: "2026-08-12", status: "pending",
    });
    const stillFree = await supabase.rpc("check_venue_availability", {
      p_venue_id: venue.id, p_date_from: "2026-08-11", p_date_to: "2026-08-11",
    });
    expect(stillFree.data).toBe(true);

    // an APPROVED request DOES block overlapping dates
    await supabase.from("rental_requests").insert({
      access_token: "a1", venue_id: venue.id, applicant_type: "individual",
      requester_name: "A", requester_phone: "x", rental_type: "daily",
      event_date: "2026-08-10", event_date_to: "2026-08-12", status: "approved",
    });
    const clash = await supabase.rpc("check_venue_availability", {
      p_venue_id: venue.id, p_date_from: "2026-08-11", p_date_to: "2026-08-11",
    });
    expect(clash.data).toBe(false);

    // a different free date stays available
    const free = await supabase.rpc("check_venue_availability", {
      p_venue_id: venue.id, p_date_from: "2026-09-01", p_date_to: "2026-09-01",
    });
    expect(free.data).toBe(true);
  });

  it("organizer-blocked dates make a date unavailable (per venue)", async () => {
    const all = (await supabase.from("venues").select("*")).data;
    const venue = all[0], other = all[1];

    const before = await supabase.rpc("check_venue_availability", {
      p_venue_id: venue.id, p_date_from: "2026-10-05", p_date_to: "2026-10-05",
    });
    expect(before.data).toBe(true);

    await supabase.from("blocked_dates").insert({ venue_id: venue.id, date: "2026-10-05" });

    const after = await supabase.rpc("check_venue_availability", {
      p_venue_id: venue.id, p_date_from: "2026-10-05", p_date_to: "2026-10-05",
    });
    expect(after.data).toBe(false);

    // blocking is per-venue — another venue stays free
    const otherFree = await supabase.rpc("check_venue_availability", {
      p_venue_id: other.id, p_date_from: "2026-10-05", p_date_to: "2026-10-05",
    });
    expect(otherFree.data).toBe(true);

    // unblocking restores availability
    await supabase.from("blocked_dates").delete().eq("venue_id", venue.id).eq("date", "2026-10-05");
    const restored = await supabase.rpc("check_venue_availability", {
      p_venue_id: venue.id, p_date_from: "2026-10-05", p_date_to: "2026-10-05",
    });
    expect(restored.data).toBe(true);
  });

  it("update_rental_request_by_token advances the status machine", async () => {
    const venue = (await supabase.from("venues").select("*")).data[0];
    const token = "t-status";
    await supabase.from("rental_requests").insert({
      access_token: token, venue_id: venue.id, applicant_type: "individual",
      requester_name: "A", requester_phone: "x", rental_type: "daily",
      event_date: "2026-08-10", total_amount: 1, prepayment_amount: 1,
      status: "approved",
    });
    // uploading a permit while 'approved' → 'permit_uploaded'
    const r = await supabase.rpc("update_rental_request_by_token", {
      p_token: token, p_mvd_permit_url: "data:permit",
    });
    expect(r.data.status).toBe("permit_uploaded");
  });

  it("embedded select resolves foreign rows (venue:venues)", async () => {
    const venue = (await supabase.from("venues").select("*")).data[0];
    await supabase.from("rental_requests").insert({
      access_token: "te", venue_id: venue.id, applicant_type: "individual",
      requester_name: "A", requester_phone: "x", rental_type: "daily",
      event_date: "2026-08-10", total_amount: 1, prepayment_amount: 1, status: "pending",
    });
    const { data } = await supabase
      .from("rental_requests")
      .select("*, venue:venues(title)")
      .eq("access_token", "te")
      .single();
    expect(data.venue.title).toBe(venue.title);
  });

  it("venue_types seed uses the common info-reference shape", async () => {
    const { data } = await supabase.from("venue_types").select("*").order("order_code");
    expect(data.length).toBeGreaterThan(0);
    const r = data[0];
    expect(r).toHaveProperty("order_code");
    expect(r).toHaveProperty("code");
    expect(r).toHaveProperty("full_name");
    expect(r).toHaveProperty("short_name");
    expect(typeof r.active).toBe("boolean");
    // at least one inactive row exists so the Nofaol filter has data
    expect(data.some((x: any) => x.active === false)).toBe(true);
  });

  it("organizations have an active flag for the Faol/Nofaol filter", async () => {
    const { data } = await supabase.from("organizations").select("*");
    expect(data.some((o: any) => o.active === true)).toBe(true);
    expect(data.some((o: any) => o.active === false)).toBe(true);
  });

  it("delete removes rows", async () => {
    const t = (await supabase.from("venue_types").select("*")).data[0];
    await supabase.from("venue_types").delete().eq("id", t.id);
    const after = await supabase.from("venue_types").select("*").eq("id", t.id);
    expect(after.data.length).toBe(0);
  });
});
