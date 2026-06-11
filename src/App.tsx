import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { I18nProvider } from "@/contexts/I18nContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import Index from "./pages/Index.tsx";
import VenueDetail from "./pages/VenueDetail.tsx";
import CalendarPage from "./pages/CalendarPage.tsx";
import ComparePage from "./pages/ComparePage.tsx";
import CalculatorPage from "./pages/CalculatorPage.tsx";
import AdminLayout from "./pages/admin/AdminLayout.tsx";
import DashboardPage from "./pages/admin/DashboardPage.tsx";
import VenueTypesPage from "./pages/admin/VenueTypesPage.tsx";
import ServiceTypesPage from "./pages/admin/ServiceTypesPage.tsx";
import ListedVenuesPage from "./pages/admin/ListedVenuesPage.tsx";
import UsersPage from "./pages/admin/UsersPage.tsx";
import ProviderVenuesPage from "./pages/admin/ProviderVenuesPage.tsx";
import ProviderRequestsPage from "./pages/admin/ProviderRequestsPage.tsx";
import ServiceItemsPage from "./pages/admin/ServiceItemsPage.tsx";
import OrganizationsPage from "./pages/admin/OrganizationsPage.tsx";
import BookingStatusPage from "./pages/BookingStatusPage.tsx";
import MyBookingsPage from "./pages/MyBookingsPage.tsx";
import AdminLogin from "./pages/AdminLogin.tsx";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <ThemeProvider>
        <I18nProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/venue/:id" element={<VenueDetail />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/calculator" element={<CalculatorPage />} />
            <Route path="/booking/:token" element={<BookingStatusPage />} />
            <Route path="/my-bookings" element={<MyBookingsPage />} />
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="venue-types" element={<VenueTypesPage />} />
              <Route path="service-types" element={<ServiceTypesPage />} />
              
              <Route path="listed-venues" element={<ListedVenuesPage />} />
              <Route path="users" element={<UsersPage />} />
              <Route path="provider-venues" element={<ProviderVenuesPage />} />
              <Route path="provider-requests" element={<ProviderRequestsPage />} />
              <Route path="service-items" element={<ServiceItemsPage />} />
              <Route path="organizations" element={<OrganizationsPage />} />
              <Route path="calendar" element={<CalendarPage />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
        </I18nProvider>
      </ThemeProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
