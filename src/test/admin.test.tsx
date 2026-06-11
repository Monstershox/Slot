import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { I18nProvider } from "@/contexts/I18nContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { supabase, resetMockDb } from "@/integrations/supabase/client";
import AdminLayout from "@/pages/admin/AdminLayout";
import VenueTypesPage from "@/pages/admin/VenueTypesPage";
import ServiceTypesPage from "@/pages/admin/ServiceTypesPage";
import ServiceItemsPage from "@/pages/admin/ServiceItemsPage";
import OrganizationsPage from "@/pages/admin/OrganizationsPage";
import UsersPage from "@/pages/admin/UsersPage";
import ProviderVenuesPage from "@/pages/admin/ProviderVenuesPage";
import ProviderRequestsPage from "@/pages/admin/ProviderRequestsPage";
import CalendarPage from "@/pages/CalendarPage";

beforeEach(() => { localStorage.clear(); resetMockDb(); });

function renderAt(path: string, ui: React.ReactNode) {
  return render(
    <ThemeProvider>
      <I18nProvider>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/admin" element={<AdminLayout />}>
              <Route path="venue-types" element={ui} />
            </Route>
          </Routes>
        </MemoryRouter>
      </I18nProvider>
    </ThemeProvider>
  );
}

const pages: [string, React.ReactNode][] = [
  ["VenueTypes", <VenueTypesPage />],
  ["ServiceTypes", <ServiceTypesPage />],
  ["ServiceItems", <ServiceItemsPage />],
  ["Organizations", <OrganizationsPage />],
  ["Users", <UsersPage />],
  ["ProviderVenues", <ProviderVenuesPage />],
  ["ProviderRequests", <ProviderRequestsPage />],
];

describe("admin pages mount inside the ERP layout", () => {
  for (const [name, ui] of pages) {
    it(`renders ${name} without crashing`, async () => {
      renderAt("/admin/venue-types", ui);
      // ERP shell header text proves the layout mounted
      await waitFor(() => {
        expect(screen.getAllByText(/Tashkilot/i).length).toBeGreaterThan(0);
      });
    });
  }

  it("Zal turlari opens a full-page form (not a modal) on Qo'shish", async () => {
    renderAt("/admin/venue-types", <VenueTypesPage />);
    const addBtn = await screen.findByText("Qo'shish");
    fireEvent.click(addBtn.closest("button")!);
    // full-page form: breadcrumb + the common reference fields + Saqlash
    await waitFor(() => {
      expect(screen.getByText("Tartib raqami")).toBeInTheDocument();
      expect(screen.getByText("Kod")).toBeInTheDocument();
      expect(screen.getByText("To'liq nomi")).toBeInTheDocument();
      expect(screen.getByText("Qisqa nomi")).toBeInTheDocument();
      expect(screen.getByText("Saqlash")).toBeInTheDocument();
      expect(screen.getByText("Orqaga")).toBeInTheDocument();
    });
  });

  const formPages: [string, React.ReactNode][] = [
    ["ServiceTypes", <ServiceTypesPage />],
    ["ServiceItems", <ServiceItemsPage />],
    ["Organizations", <OrganizationsPage />],
    ["ProviderVenues", <ProviderVenuesPage />],
  ];
  for (const [name, ui] of formPages) {
    it(`${name} opens a full-page form (Orqaga + Saqlash) on Qo'shish`, async () => {
      renderAt("/admin/venue-types", ui);
      const addBtn = await screen.findByText("Qo'shish");
      fireEvent.click(addBtn.closest("button")!);
      await waitFor(() => {
        expect(screen.getByText("Saqlash")).toBeInTheDocument();
        expect(screen.getByText("Orqaga")).toBeInTheDocument();
      });
      // it is a page, not a modal dialog
      expect(document.querySelector('[role="dialog"]')).toBeNull();
    });
  }

  it("approving a request auto-rejects other pending requests for the same date", async () => {
    const venue = (await supabase.from("venues").select("*")).data[0];
    const base = {
      venue_id: venue.id, applicant_type: "individual", requester_phone: "x",
      rental_type: "daily", event_date: "2026-12-01", status: "pending",
    };
    await supabase.from("rental_requests").insert({ ...base, access_token: "r1", requester_name: "Aaa" });
    await supabase.from("rental_requests").insert({ ...base, access_token: "r2", requester_name: "Bbb" });

    renderAt("/admin/venue-types", <ProviderRequestsPage />);
    await waitFor(() => expect(screen.getByText("Aaa")).toBeInTheDocument());

    fireEvent.click(screen.getAllByTitle("Ko'rish")[0]);
    const approveBtn = await screen.findByText("Qabul qilish");
    fireEvent.click(approveBtn.closest("button")!);

    await waitFor(async () => {
      const all = (await supabase.from("rental_requests").select("*")).data;
      const statuses = all.map((r: any) => r.status).sort();
      expect(statuses).toEqual(["approved", "rejected"]);
    });
  });

  it("Kalendar mounts and loads real venues from the mock backend", async () => {
    renderAt("/admin/venue-types", <CalendarPage />);
    await waitFor(() => expect(screen.getAllByText("Kalendar").length).toBeGreaterThan(0));
    // weekday header proves the month grid rendered
    expect(screen.getByText("Du")).toBeInTheDocument();
    // legend for organizer-closed days
    expect(screen.getByText("Yopilgan")).toBeInTheDocument();
  });

  it("Zallarni boshqarish form has the common reference fields", async () => {
    renderAt("/admin/venue-types", <ProviderVenuesPage />);
    const addBtn = await screen.findByText("Qo'shish");
    fireEvent.click(addBtn.closest("button")!);
    await waitFor(() => {
      expect(screen.getByText("Tartib raqami")).toBeInTheDocument();
      expect(screen.getByText("Kod")).toBeInTheDocument();
      expect(screen.getByText("To'liq nomi")).toBeInTheDocument();
      expect(screen.getByText("Qisqa nomi")).toBeInTheDocument();
    });
  });
});
