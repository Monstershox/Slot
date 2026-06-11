// Local mock of the Supabase client.
// Implements the slice of the supabase-js surface this app uses
// (PostgREST-style query builder, rpc, realtime channels, auth, storage)
// backed entirely by localStorage. Drop-in: pages import { supabase } unchanged.

import { buildSeed, ADMIN_USER, type DB, type Row } from "./seed";

const DB_KEY = "mock_db_v4";
const STORAGE_KEY = "mock_storage_v1";
const SESSION_KEY = "mock_session_v1";
const EVENT_KEY = "mock_event_v1";

const uuid = () =>
  globalThis.crypto?.randomUUID?.() ??
  "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
const nowIso = () => new Date().toISOString();

// ---------------------------------------------------------------- store ----
function loadDB(): DB {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  const seeded = buildSeed();
  localStorage.setItem(DB_KEY, JSON.stringify(seeded));
  return seeded;
}
function saveDB(db: DB) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}
function table(db: DB, name: string): Row[] {
  if (!db[name]) db[name] = [];
  return db[name];
}

/** Wipe the local database and reseed (handy for demos). */
export function resetMockDb() {
  localStorage.removeItem(DB_KEY);
  localStorage.removeItem(STORAGE_KEY);
  loadDB();
}

// ------------------------------------------------------------ realtime ----
type Listener = { table: string; event: string; cb: (payload: any) => void };
const listeners: Listener[] = [];

function dispatch(table: string, eventType: string, newRow: Row | null, oldRow: Row | null) {
  const payload = { schema: "public", table, eventType, new: newRow, old: oldRow };
  for (const l of listeners) {
    if (l.table === table && (l.event === "*" || l.event === eventType)) {
      try { l.cb(payload); } catch { /* ignore */ }
    }
  }
}
function emit(table: string, eventType: string, newRow: Row | null, oldRow: Row | null) {
  dispatch(table, eventType, newRow, oldRow);
  // Cross-tab: other tabs pick this up via the 'storage' event.
  try {
    localStorage.setItem(EVENT_KEY, JSON.stringify({ table, eventType, new: newRow, old: oldRow, _t: Date.now() }));
  } catch { /* ignore */ }
}
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === EVENT_KEY && e.newValue) {
      try {
        const p = JSON.parse(e.newValue);
        dispatch(p.table, p.eventType, p.new, p.old);
      } catch { /* ignore */ }
    }
  });
}

// ------------------------------------------------------- embedded select ---
const singular = (t: string) => (t.endsWith("s") ? t.slice(0, -1) : t);

function projectRow(db: DB, tableName: string, row: Row, select: string): Row {
  const sel = (select || "*").trim();
  if (sel === "*") return { ...row };

  // Split on commas not inside parentheses.
  const parts: string[] = [];
  let depth = 0, cur = "";
  for (const ch of sel) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === "," && depth === 0) { parts.push(cur); cur = ""; } else cur += ch;
  }
  if (cur.trim()) parts.push(cur);

  const out: Row = {};
  for (let raw of parts) {
    raw = raw.trim();
    if (!raw) continue;
    const embed = raw.match(/^(?:(\w+):)?(\w+)\s*\((.*)\)$/s);
    if (embed) {
      const alias = embed[1];
      const relTable = embed[2];
      const innerCols = embed[3];
      const key = alias || relTable;
      const fkCol = (alias || singular(relTable)) + "_id";
      const fkVal = row[fkCol];
      const related = table(db, relTable).find((r) => r.id === fkVal) || null;
      out[key] = related ? projectRow(db, relTable, related, innerCols) : null;
    } else if (raw === "*") {
      Object.assign(out, row);
    } else {
      out[raw] = row[raw];
    }
  }
  return out;
}

// --------------------------------------------------------- query builder ---
type Filter = { col: string; op: string; val: any };

class QueryBuilder<T = any> implements PromiseLike<{ data: any; error: any; count: number | null }> {
  private filters: Filter[] = [];
  private orders: { col: string; ascending: boolean }[] = [];
  private limitN: number | null = null;
  private selectStr = "*";
  private countMode = false;
  private headMode = false;
  private singleMode: "single" | "maybe" | null = null;
  private op: "select" | "insert" | "update" | "delete" = "select";
  private payload: any = null;

  constructor(private tableName: string) {}

  select(cols = "*", opts?: { count?: string; head?: boolean }) {
    if (this.op === "select") this.op = "select";
    this.selectStr = cols || "*";
    if (opts?.count) this.countMode = true;
    if (opts?.head) this.headMode = true;
    return this;
  }
  insert(rows: any) { this.op = "insert"; this.payload = rows; return this; }
  update(patch: any) { this.op = "update"; this.payload = patch; return this; }
  delete() { this.op = "delete"; return this; }

  eq(col: string, val: any) { this.filters.push({ col, op: "eq", val }); return this; }
  neq(col: string, val: any) { this.filters.push({ col, op: "neq", val }); return this; }
  gt(col: string, val: any) { this.filters.push({ col, op: "gt", val }); return this; }
  gte(col: string, val: any) { this.filters.push({ col, op: "gte", val }); return this; }
  lt(col: string, val: any) { this.filters.push({ col, op: "lt", val }); return this; }
  lte(col: string, val: any) { this.filters.push({ col, op: "lte", val }); return this; }
  in(col: string, vals: any[]) { this.filters.push({ col, op: "in", val: vals }); return this; }
  is(col: string, val: any) { this.filters.push({ col, op: "is", val }); return this; }
  order(col: string, opts?: { ascending?: boolean }) {
    this.orders.push({ col, ascending: opts?.ascending !== false });
    return this;
  }
  limit(n: number) { this.limitN = n; return this; }
  single() { this.singleMode = "single"; return this; }
  maybeSingle() { this.singleMode = "maybe"; return this; }

  private match(row: Row, f: Filter): boolean {
    const a = row[f.col];
    switch (f.op) {
      case "eq": return a === f.val;
      case "neq": return a !== f.val;
      case "gt": return a > f.val;
      case "gte": return a >= f.val;
      case "lt": return a < f.val;
      case "lte": return a <= f.val;
      case "in": return Array.isArray(f.val) && f.val.includes(a);
      case "is": return a === f.val || (f.val === null && (a === null || a === undefined));
      default: return true;
    }
  }
  private applyFilters(rows: Row[]) { return rows.filter((r) => this.filters.every((f) => this.match(r, f))); }
  private applyOrder(rows: Row[]) {
    if (!this.orders.length) return rows;
    const sorted = [...rows];
    sorted.sort((a, b) => {
      for (const o of this.orders) {
        const x = a[o.col], y = b[o.col];
        if (x == null && y == null) continue;
        if (x == null) return o.ascending ? -1 : 1;
        if (y == null) return o.ascending ? 1 : -1;
        if (x < y) return o.ascending ? -1 : 1;
        if (x > y) return o.ascending ? 1 : -1;
      }
      return 0;
    });
    return sorted;
  }

  private run(): { data: any; error: any; count: number | null } {
    const db = loadDB();
    const rows = table(db, this.tableName);

    if (this.op === "insert") {
      const list = Array.isArray(this.payload) ? this.payload : [this.payload];
      const inserted = list.map((r) => {
        const rec: Row = { id: r.id ?? uuid(), created_at: nowIso(), updated_at: nowIso(), ...r };
        rows.push(rec);
        return rec;
      });
      saveDB(db);
      inserted.forEach((rec) => emit(this.tableName, "INSERT", rec, null));
      return this.shape(db, inserted);
    }

    if (this.op === "update") {
      const targets = this.applyFilters(rows);
      targets.forEach((row) => {
        const old = { ...row };
        Object.assign(row, this.payload, { updated_at: nowIso() });
        emit(this.tableName, "UPDATE", { ...row }, old);
      });
      saveDB(db);
      return this.shape(db, targets);
    }

    if (this.op === "delete") {
      const targets = this.applyFilters(rows);
      const ids = new Set(targets.map((r) => r.id));
      db[this.tableName] = rows.filter((r) => !ids.has(r.id));
      saveDB(db);
      targets.forEach((row) => emit(this.tableName, "DELETE", null, row));
      return this.shape(db, targets);
    }

    // select
    let result = this.applyFilters(rows);
    result = this.applyOrder(result);
    if (this.limitN != null) result = result.slice(0, this.limitN);
    const count = this.countMode ? result.length : null;
    if (this.headMode) return { data: null, error: null, count };
    return this.shape(db, result, count);
  }

  private shape(db: DB, rows: Row[], count: number | null = null) {
    let data: any = rows.map((r) => projectRow(db, this.tableName, r, this.selectStr));
    if (this.singleMode === "single") {
      if (data.length !== 1) {
        return { data: null, error: { message: "JSON object requested, multiple (or no) rows returned" }, count };
      }
      data = data[0];
    } else if (this.singleMode === "maybe") {
      data = data[0] ?? null;
    }
    return { data, error: null, count };
  }

  then<R1 = any, R2 = never>(
    onfulfilled?: ((v: { data: any; error: any; count: number | null }) => R1 | PromiseLike<R1>) | null,
    onrejected?: ((reason: any) => R2 | PromiseLike<R2>) | null
  ): PromiseLike<R1 | R2> {
    let res: { data: any; error: any; count: number | null };
    try {
      res = this.run();
    } catch (e: any) {
      res = { data: null, error: { message: e?.message || String(e) }, count: null };
    }
    return Promise.resolve(res).then(onfulfilled as any, onrejected as any);
  }
}

// ----------------------------------------------------------------- rpc -----
function rpcCheckAvailability(p: any): boolean {
  const db = loadDB();
  const reqs = table(db, "rental_requests");
  const from = p.p_date_from;
  const to = p.p_date_to || p.p_date_from;
  const tf = p.p_time_from, tt = p.p_time_to || p.p_time_from;
  const overlapDates = (aF: string, aT: string, bF: string, bT: string) => aF <= bT && bF <= aT;
  const overlapTimes = (aF: string, aT: string, bF: string, bT: string) => aF < bT && bF < aT;
  const clash = reqs.some((r) => {
    // Only an APPROVED (accepted) request blocks a date. Pending requests do
    // not block — several clients may apply for the same free date and the
    // organization decides later.
    if (r.status !== "approved") return false;
    if (p.p_exclude_id && r.id === p.p_exclude_id) return false;
    if (r.venue_id !== p.p_venue_id) return false;
    if (!overlapDates(r.event_date, r.event_date_to || r.event_date, from, to)) return false;
    if (r.rental_type === "daily" || !tf) return true;
    if (r.time_from && r.time_to) return overlapTimes(r.time_from, r.time_to, tf, tt);
    return true;
  });
  // organizer-closed (blocked) days also make a date unavailable
  const blocked = table(db, "blocked_dates").some(
    (b) => b.venue_id === p.p_venue_id && b.date >= from && b.date <= to
  );
  return !clash && !blocked;
}

function rpcUpdateByToken(p: any): { data: any; error: any } {
  const db = loadDB();
  const reqs = table(db, "rental_requests");
  const r = reqs.find((x) => x.access_token === p.p_token);
  if (!r) return { data: null, error: { message: "not found" } };
  const old = { ...r };

  if (p.p_mvd_permit_url != null) {
    r.mvd_permit_url = p.p_mvd_permit_url;
    if (r.status === "approved") r.status = "permit_uploaded";
  }
  if (p.p_contract_signature_client != null) {
    r.contract_signature_client = p.p_contract_signature_client;
    r.contract_signed_client = true;
    if (r.contract_signed_admin) r.status = "contract_signed";
  }
  if (p.p_new_event_date != null) {
    r.event_date = p.p_new_event_date;
    r.event_date_to = p.p_new_event_date_to ?? null;
    r.time_from = p.p_new_time_from ?? null;
    r.time_to = p.p_new_time_to ?? null;
    if (r.status === "date_conflict") r.status = "pending";
  }
  if (p.p_prepayment_marked === true && ["contract_signed", "approved", "permit_uploaded"].includes(r.status)) {
    r.status = "prepaid";
  }
  if (p.p_final_marked === true && r.status === "confirmed") {
    r.status = "final_paid";
  }
  r.updated_at = nowIso();
  saveDB(db);
  emit("rental_requests", "UPDATE", { ...r }, old);
  return { data: { ...r }, error: null };
}

async function rpc(name: string, params: any = {}) {
  switch (name) {
    case "check_venue_availability":
      return { data: rpcCheckAvailability(params), error: null };
    case "get_rental_request_by_token": {
      const db = loadDB();
      const row = table(db, "rental_requests").find((r) => r.access_token === params.p_token);
      return { data: row ? [row] : [], error: null };
    }
    case "update_rental_request_by_token":
      return rpcUpdateByToken(params);
    default:
      return { data: null, error: { message: `unknown rpc: ${name}` } };
  }
}

// ---------------------------------------------------------------- auth -----
type Session = { user: typeof ADMIN_USER; access_token: string } | null;
const authListeners: ((event: string, session: Session) => void)[] = [];

function getStoredSession(): Session {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  // Default: signed in as the demo admin so the panel works out of the box.
  const s: Session = { user: ADMIN_USER, access_token: "mock-token" };
  localStorage.setItem(SESSION_KEY, JSON.stringify(s));
  return s;
}
function setSession(s: Session) {
  if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
  else localStorage.removeItem(SESSION_KEY);
  authListeners.forEach((cb) => cb(s ? "SIGNED_IN" : "SIGNED_OUT", s));
}

const auth = {
  async getSession() {
    return { data: { session: getStoredSession() }, error: null };
  },
  onAuthStateChange(cb: (event: string, session: Session) => void) {
    authListeners.push(cb);
    Promise.resolve().then(() => cb("INITIAL_SESSION", getStoredSession()));
    return {
      data: {
        subscription: {
          unsubscribe: () => {
            const i = authListeners.indexOf(cb);
            if (i >= 0) authListeners.splice(i, 1);
          },
        },
      },
    };
  },
  async signInWithPassword(creds: { email: string; password: string }) {
    // Demo: any credentials sign you in as admin.
    const s: Session = { user: { ...ADMIN_USER, email: creds.email || ADMIN_USER.email }, access_token: "mock-token" };
    setSession(s);
    return { data: { session: s, user: s.user }, error: null };
  },
  async signOut() {
    setSession(null);
    return { error: null };
  },
  async setSession(_tokens: any) {
    return { data: { session: getStoredSession() }, error: null };
  },
};

// -------------------------------------------------------------- storage ----
function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
function loadStorage(): Record<string, string> {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); } catch { return {}; }
}
const storage = {
  from(bucket: string) {
    return {
      async upload(path: string, file: File, _opts?: any) {
        try {
          const map = loadStorage();
          map[`${bucket}/${path}`] = await fileToDataUrl(file);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
          return { data: { path }, error: null };
        } catch (e: any) {
          return { data: null, error: { message: e?.message || "upload failed" } };
        }
      },
      getPublicUrl(path: string) {
        const map = loadStorage();
        return { data: { publicUrl: map[`${bucket}/${path}`] || "#" } };
      },
    };
  },
};

// ---------------------------------------------------------- channels -------
function channel(_name: string) {
  const subs: Listener[] = [];
  const api: any = {
    on(_type: string, filter: { event: string; schema?: string; table: string }, cb: (p: any) => void) {
      subs.push({ table: filter.table, event: filter.event, cb });
      return api;
    },
    subscribe(cb?: (status: string) => void) {
      subs.forEach((s) => listeners.push(s));
      cb?.("SUBSCRIBED");
      return api;
    },
    _subs: subs,
  };
  return api;
}
function removeChannel(ch: any) {
  ch?._subs?.forEach((s: Listener) => {
    const i = listeners.indexOf(s);
    if (i >= 0) listeners.splice(i, 1);
  });
}

// ---------------------------------------------------------------- export ---
export const supabase = {
  from<T = any>(tableName: string) { return new QueryBuilder<T>(tableName); },
  rpc,
  auth,
  storage,
  channel,
  removeChannel,
};

// Ensure the database is seeded on first load.
if (typeof window !== "undefined") loadDB();
