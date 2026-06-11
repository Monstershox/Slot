// Seed data for the local mock backend.
// Generates the same dataset the original Supabase project served, but entirely
// client-side so the mockup runs with zero backend (start.bat → npm run dev).

import { venues as frontendVenues } from "@/data/venues";
import { parsePrice } from "@/data/services";

export type Row = Record<string, any>;
export type DB = Record<string, Row[]>;

// Stable admin identity for the demo (auth + user_roles).
export const ADMIN_USER = {
  id: "00000000-0000-4000-8000-000000000001",
  email: "admin@venuerent.uz",
  user_metadata: { name: "Administrator" },
  app_metadata: {},
  aud: "authenticated",
  role: "authenticated",
  created_at: "2026-01-01T00:00:00.000Z",
};

const uuid = () =>
  (globalThis.crypto?.randomUUID?.() ??
    "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    }));

const now = () => new Date().toISOString();

// Info reference entities follow the ERP-madaniyat common shape:
// order_code (Tartib raqami), code (Kod), full_name (To'liq nomi),
// short_name (Qisqa nomi), active (Holat).
const VENUE_TYPE_SEED = [
  { full: "Konsert zali", short: "Konsert", active: true },
  { full: "San'at saroyi", short: "San'at", active: true },
  { full: "Ko'rgazma zali", short: "Ko'rgazma", active: true },
  { full: "Konferens zal", short: "Konferens", active: false },
];

// A handful of provider organizations with bank requisites (used on the
// booking-status / contract screens).
const ORG_SEED = [
  { name: "O'zbekkonsert davlat muassasasi", bank: "Aloqabank", mfo: "00401", inn: "201234567" },
  { name: "O'zbekiston Davlat filarmoniyasi", bank: "Ipoteka bank", mfo: "00873", inn: "203456789" },
  { name: "O'zbek milliy maqom san'ati markazi", bank: "Agrobank", mfo: "00425", inn: "204567890" },
  { name: "Xalqaro festivallar direksiyasi", bank: "Hamkorbank", mfo: "01076", inn: "205678901" },
  { name: "Respublika baxshichilik san'ati markazi", bank: "Kapitalbank", mfo: "01088", inn: "206789012" },
];

// Service categories + items shown on the admin reference pages.
// Both follow the common info-reference shape (order_code, code, full_name,
// short_name, active); items additionally belong to a category.
const SERVICE_SEED = [
  { full: "Ovoz tizimi", short: "Ovoz", items: ["Professional mikrofon", "Ovoz kuchaytirgich", "Mikser pult", "Simsiz mikrofon"] },
  { full: "Yoritish", short: "Yoritish", items: ["Sahna yoritgichlari", "LED proyektor", "Follow-spot"] },
  { full: "Video", short: "Video", items: ["LED ekran", "Proyektor", "Translyatsiya kamerasi"] },
  { full: "Tozalash", short: "Tozalash", items: ["Tadbir oldi tozalash", "Tadbirdan keyin tozalash"] },
  { full: "Xavfsizlik", short: "Xavf.", items: ["Qo'riqlash xizmati", "Metall detektor"] },
  { full: "Bezak", short: "Bezak", items: ["Sahna bezagi", "Gul kompozitsiyalari"] },
];

export function buildSeed(): DB {
  const account = (mfo: string) => "2021" + mfo + "8600" + Math.floor(100000 + Math.random() * 900000);

  const organizations = ORG_SEED.map((o, i) => ({
    id: uuid(),
    name: o.name,
    address: "Toshkent sh.",
    director_name: "—",
    phone: "+998 71 200 00 00",
    payment_bank: o.bank,
    payment_mfo: o.mfo,
    payment_inn: o.inn,
    payment_account: account(o.mfo),
    active: i !== ORG_SEED.length - 1, // last one inactive to show the Nofaol filter
    created_at: now(),
  }));

  const venue_types = VENUE_TYPE_SEED.map((v, i) => ({
    id: uuid(),
    order_code: String(i + 1),
    code: String(i + 1),
    full_name: v.full,
    short_name: v.short,
    active: v.active,
    created_at: now(),
  }));

  const venues = frontendVenues.map((v, i) => ({
    id: uuid(),
    order_code: String(i + 1),
    code: String(1000 + i + 1),
    short_name: v.title.split(" ").slice(0, 2).join(" "),
    title: v.title,
    location: v.location,
    address: v.address,
    capacity: v.capacity,
    rating: v.rating,
    price_per_day: parsePrice(v.pricePerDay),
    type: v.type,
    available: v.available,
    description: v.description,
    amenities: v.amenities,
    working_hours: v.workingHours,
    contact_phone: v.contactPhone,
    image_url: v.image,
    organization_id: organizations[i % organizations.length].id,
    created_at: now(),
    updated_at: now(),
  }));

  const services: Row[] = [];
  const service_items: Row[] = [];
  SERVICE_SEED.forEach((s, ci) => {
    const cat = {
      id: uuid(), order_code: String(ci + 1), code: String(ci + 1),
      full_name: s.full, short_name: s.short, active: true,
      created_at: now(), updated_at: now(),
    };
    services.push(cat);
    s.items.forEach((name, idx) =>
      service_items.push({
        id: uuid(), category_id: cat.id,
        order_code: String(idx + 1), code: String((ci + 1) * 10 + idx + 1),
        full_name: name, short_name: name.split(" ")[0],
        active: true, sort_order: idx, created_at: now(),
      })
    );
  });

  return {
    organizations,
    venue_types,
    venues,
    services,
    service_items,
    venue_services: [],
    user_roles: [{ id: uuid(), user_id: ADMIN_USER.id, role: "admin" }],
    organization_members: [],
    rental_requests: [],
    contracts: [],
    blocked_dates: [], // organizer-closed days: { id, venue_id, date, created_at }
  };
}
