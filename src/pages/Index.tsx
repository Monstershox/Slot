import { useState, useMemo, useEffect, lazy, Suspense } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Building2, Bell, User, CalendarDays, GitCompareArrows, Calculator, ChevronLeft, ChevronRight, LayoutGrid, Map, Menu, X, Star, Crown, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import VenueCard from "@/components/VenueCard";
import VenueFilters from "@/components/VenueFilters";
import StatsBar from "@/components/StatsBar";
import BookingModal from "@/components/BookingModal";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import ThemeToggle from "@/components/ThemeToggle";
import Footer from "@/components/Footer";
import { Venue } from "@/data/venues";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/contexts/I18nContext";
import { useMyBookings } from "@/hooks/useMyBookings";

const VenueMap = lazy(() => import("@/components/VenueMap"));

import concertHall from "@/assets/venue-concert-hall.jpg";
import artPalace from "@/assets/venue-art-palace.jpg";
import performanceHall from "@/assets/venue-performance-hall.jpg";
import exhibitionHall from "@/assets/venue-exhibition-hall.jpg";

const ITEMS_PER_PAGE = 8;

const parsePrice = (s: string) => Number(s.replace(/[^\d]/g, ""));

const fallbackImages = [concertHall, artPalace, performanceHall, exhibitionHall];

function NotificationsBell({ mobile = false }: { mobile?: boolean }) {
  const navigate = useNavigate();
  const { actionCount, refs } = useMyBookings();
  const total = refs.length;
  if (total === 0) return null;
  return (
    <Button
      variant="ghost"
      size="icon"
      className={`relative ${mobile ? "" : "hidden md:flex"}`}
      onClick={() => navigate("/my-bookings")}
      title="Mening so'rovlarim"
      aria-label="Mening so'rovlarim (notifications)"
    >
      <Bell className="w-5 h-5 text-muted-foreground" />
      {actionCount > 0 ? (
        <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center">
          {actionCount}
        </span>
      ) : (
        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full" />
      )}
    </Button>
  );
}

const regionCoordinates: Record<string, { lat: number; lng: number }> = {
  "Toshkent": { lat: 41.311, lng: 69.279 },
  "Toshkent viloyati": { lat: 41.35, lng: 69.63 },
  "Samarqand": { lat: 39.654, lng: 66.960 },
  "Xorazm, Urganch": { lat: 41.551, lng: 60.632 },
  "Sirdaryo, Guliston": { lat: 40.489, lng: 68.784 },
  "Qashqadaryo, Qarshi": { lat: 38.860, lng: 65.800 },
  "Qoraqalpog'iston, Nukus": { lat: 42.461, lng: 59.603 },
  "Navoiy": { lat: 40.103, lng: 65.379 },
  "Namangan": { lat: 41.000, lng: 71.672 },
  "Jizzax": { lat: 40.119, lng: 67.842 },
  "Buxoro": { lat: 39.774, lng: 64.422 },
  "Farg'ona": { lat: 40.384, lng: 71.789 },
  "Andijon": { lat: 40.783, lng: 72.344 },
  "Surxondaryo, Termiz": { lat: 37.224, lng: 67.278 },
};

function dbRowToVenue(row: any, idx: number): Venue {
  const img = row.image_url || fallbackImages[idx % fallbackImages.length];
  const coord = regionCoordinates[row.location] || { lat: 41.311, lng: 69.279 };
  return {
    id: row.id,
    image: img,
    gallery: [img, fallbackImages[(idx + 1) % fallbackImages.length], fallbackImages[(idx + 2) % fallbackImages.length]],
    title: row.title,
    location: row.location,
    address: row.address || row.location,
    capacity: row.capacity || 0,
    rating: Number(row.rating) || 0,
    pricePerDay: (Number(row.price_per_day) || 0).toLocaleString("uz-UZ").replace(/,/g, " ") + " so'm",
    type: row.type,
    available: !!row.available,
    description: row.description || "",
    equipment: [],
    amenities: row.amenities || [],
    workingHours: row.working_hours || "",
    contactPhone: row.contact_phone || "",
    mapUrl: "",
    coordinates: coord,
  } as unknown as Venue;
}

const Index = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useI18n();
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loadingVenues, setLoadingVenues] = useState(true);
  const [activeFilter, setActiveFilter] = useState("Barchasi");
  const [searchQuery, setSearchQuery] = useState("");
  const [bookingVenue, setBookingVenue] = useState<Venue | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [region, setRegion] = useState("Barchasi");
  const [sortOrder, setSortOrder] = useState("default");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10_000_000]);
  const [viewMode, setViewMode] = useState<"grid" | "map">("grid");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    (async () => {
      setLoadingVenues(true);
      const { data } = await supabase
        .from("venues")
        .select("*")
        .order("rating", { ascending: false });
      const mapped = (data || []).map((r, i) => dbRowToVenue(r, i));
      setVenues(mapped);
      const max = Math.max(10_000_000, ...mapped.map(v => parsePrice(v.pricePerDay)));
      setPriceRange([0, max]);
      setLoadingVenues(false);
    })();
  }, []);

  const maxPrice = useMemo(
    () => Math.max(10_000_000, ...venues.map(v => parsePrice(v.pricePerDay))),
    [venues]
  );

  const filteredVenues = useMemo(() => {
    let result = venues.filter((venue) => {
      const matchesType = activeFilter === "Barchasi" || venue.type === activeFilter;
      const matchesSearch =
        venue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        venue.location.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRegion = region === "Barchasi" || venue.location === region;
      const price = parsePrice(venue.pricePerDay);
      const matchesPrice = price >= priceRange[0] && price <= priceRange[1];
      return matchesType && matchesSearch && matchesRegion && matchesPrice;
    });

    if (sortOrder === "price-asc") {
      result = [...result].sort((a, b) => parsePrice(a.pricePerDay) - parsePrice(b.pricePerDay));
    } else if (sortOrder === "price-desc") {
      result = [...result].sort((a, b) => parsePrice(b.pricePerDay) - parsePrice(a.pricePerDay));
    } else if (sortOrder === "rating-desc") {
      result = [...result].sort((a, b) => b.rating - a.rating);
    } else if (sortOrder === "capacity-desc") {
      result = [...result].sort((a, b) => b.capacity - a.capacity);
    }

    return result;
  }, [activeFilter, searchQuery, region, sortOrder, priceRange]);

  const totalPages = Math.ceil(filteredVenues.length / ITEMS_PER_PAGE);
  const paginatedVenues = filteredVenues.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const resetPage = () => setCurrentPage(1);
  const handleFilterChange = (f: string) => { setActiveFilter(f); resetPage(); };
  const handleSearchChange = (q: string) => { setSearchQuery(q); resetPage(); };
  const handleRegionChange = (r: string) => { setRegion(r); resetPage(); };
  const handleSortChange = (s: string) => { setSortOrder(s); resetPage(); };
  const handlePriceChange = (p: [number, number]) => { setPriceRange(p); resetPage(); };

  const pageNumbers = useMemo(() => {
    const pages: (number | "...")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push("...");
      for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
        pages.push(i);
      }
      if (currentPage < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  }, [currentPage, totalPages]);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
              <Building2 className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-heading font-bold text-foreground leading-tight">
                {t("app.title")} — {t("hero.title")}
              </h1>
              <p className="text-xs text-muted-foreground">{t("app.subtitle")}</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {/* Desktop nav */}
            <div className="hidden md:flex items-center gap-1">
              <Button variant={location.pathname === "/compare" ? "secondary" : "ghost"} size="sm" onClick={() => navigate("/compare")} className={`gap-1.5 ${location.pathname === "/compare" ? "text-primary font-semibold" : "text-muted-foreground"}`}>
                <GitCompareArrows className="w-4 h-4" /> {t("nav.compare")}
              </Button>
              <Button variant={location.pathname === "/calculator" ? "secondary" : "ghost"} size="sm" onClick={() => navigate("/calculator")} className={`gap-1.5 ${location.pathname === "/calculator" ? "text-primary font-semibold" : "text-muted-foreground"}`}>
                <Calculator className="w-4 h-4" /> {t("nav.calculator")}
              </Button>
              <Button variant={location.pathname === "/admin" ? "secondary" : "ghost"} size="sm" onClick={() => navigate("/admin")} className={`gap-1.5 ${location.pathname === "/admin" ? "text-primary font-semibold" : "text-muted-foreground"}`}>
                <Building2 className="w-4 h-4" /> Admin
              </Button>
            </div>
            <ThemeToggle />
            <LanguageSwitcher />
            <NotificationsBell />
            <Button variant="ghost" size="icon" className="hidden md:flex" aria-label="User account">
              <User className="w-5 h-5 text-muted-foreground" />
            </Button>
            {/* Mobile hamburger */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border bg-card/95 backdrop-blur-md px-4 py-3 space-y-1 animate-in slide-in-from-top-2">
            <Button variant="ghost" size="sm" className="w-full justify-start gap-2 text-muted-foreground" onClick={() => { navigate("/compare"); setMobileMenuOpen(false); }}>
              <GitCompareArrows className="w-4 h-4" /> {t("nav.compare")}
            </Button>
            <Button variant="ghost" size="sm" className="w-full justify-start gap-2 text-muted-foreground" onClick={() => { navigate("/calculator"); setMobileMenuOpen(false); }}>
              <Calculator className="w-4 h-4" /> {t("nav.calculator")}
            </Button>
            <Button variant="ghost" size="sm" className="w-full justify-start gap-2 text-muted-foreground" onClick={() => { navigate("/admin"); setMobileMenuOpen(false); }}>
              <Building2 className="w-4 h-4" /> Admin
            </Button>
            <div className="flex items-center gap-2 pt-2 border-t border-border">
              <NotificationsBell mobile />
              <Button variant="ghost" size="icon" aria-label="User account">
                <User className="w-5 h-5 text-muted-foreground" />
              </Button>
            </div>
          </div>
        )}
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="relative rounded-2xl overflow-hidden h-56 sm:h-64 group">
          <img src={concertHall} alt="Concert hall" className="w-full h-full object-cover brightness-110 group-hover:scale-105 transition-transform duration-700" width={1280} height={720} />
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/50 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          <div className="absolute inset-0 flex items-center px-8 sm:px-12">
            <div>
              <h2 className="font-heading text-2xl sm:text-4xl font-bold text-white mb-3 drop-shadow-lg">
                {t("hero.title")}
              </h2>
              <p className="text-white/90 text-sm sm:text-base max-w-lg drop-shadow-md">
                {t("hero.subtitle")}
              </p>
            </div>
          </div>
        </div>

        <StatsBar />

        {/* Featured / Top-rated venues */}
        {(() => {
          const topVenues = venues
            .filter(v => v.available)
            .sort((a, b) => b.rating - a.rating)
            .slice(0, 4);
          return (
            <section className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Crown className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-heading text-lg font-bold text-foreground">{t("featured.title")}</h3>
                    <p className="text-xs text-muted-foreground">{t("featured.subtitle")}</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" className="gap-1 text-primary hover:text-primary/80" onClick={() => { setSortOrder("rating-desc"); setCurrentPage(1); }}>
                  {t("featured.viewAll")} <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {topVenues.map((venue) => (
                  <div key={venue.id} className="relative">
                    <div className="absolute -top-2 -left-2 z-10 w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-lg">
                      <Star className="w-4 h-4 text-primary-foreground fill-primary-foreground" />
                    </div>
                    <VenueCard
                      {...venue}
                      onBook={() => setBookingVenue(venue)}
                      onDetail={() => navigate(`/venue/${venue.id}`)}
                    />
                  </div>
                ))}
              </div>
            </section>
          );
        })()}

        <section className="space-y-5">
          <VenueFilters
            activeFilter={activeFilter}
            onFilterChange={handleFilterChange}
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
            region={region}
            onRegionChange={handleRegionChange}
            sortOrder={sortOrder}
            onSortOrderChange={handleSortChange}
            priceRange={priceRange}
            onPriceRangeChange={handlePriceChange}
            maxPrice={maxPrice}
          />

          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>{t("listing.total")}: {filteredVenues.length} {t("listing.venues")}</span>
            <div className="flex items-center gap-2">
              <span>{t("listing.page")} {currentPage} / {totalPages || 1}</span>
              <div className="flex border border-border rounded-lg overflow-hidden ml-2">
                <Button
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  size="icon"
                  className="h-8 w-8 rounded-none"
                  onClick={() => setViewMode("grid")}
                >
                  <LayoutGrid className="w-4 h-4" />
                </Button>
                <Button
                  variant={viewMode === "map" ? "default" : "ghost"}
                  size="icon"
                  className="h-8 w-8 rounded-none"
                  onClick={() => setViewMode("map")}
                >
                  <Map className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {loadingVenues ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          ) : viewMode === "map" ? (
            <Suspense fallback={<div className="h-[500px] flex items-center justify-center text-muted-foreground">{t("map.loading")}</div>}>
              <VenueMap
                venues={filteredVenues}
                onBook={(v) => setBookingVenue(v)}
                onDetail={(v) => navigate(`/venue/${v.id}`)}
              />
            </Suspense>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {paginatedVenues.map((venue) => (
                  <VenueCard
                    key={venue.id}
                    {...venue}
                    onBook={() => setBookingVenue(venue)}
                    onDetail={() => navigate(`/venue/${venue.id}`)}
                  />
                ))}
              </div>

              {filteredVenues.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  <Building2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>{t("listing.noResults")}</p>
                </div>
              )}
            </>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-1 pt-4">
              <Button variant="outline" size="icon" className="h-9 w-9" disabled={currentPage === 1} onClick={() => setCurrentPage((p) => p - 1)}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              {pageNumbers.map((page, idx) =>
                page === "..." ? (
                  <span key={`dots-${idx}`} className="px-2 text-muted-foreground text-sm">...</span>
                ) : (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "outline"}
                    size="icon"
                    className={`h-9 w-9 ${currentPage === page ? "bg-primary text-primary-foreground" : ""}`}
                    onClick={() => setCurrentPage(page as number)}
                  >
                    {page}
                  </Button>
                )
              )}
              <Button variant="outline" size="icon" className="h-9 w-9" disabled={currentPage === totalPages} onClick={() => setCurrentPage((p) => p + 1)}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </section>
      </main>

      <Footer />

      <BookingModal
        open={!!bookingVenue}
        onClose={() => setBookingVenue(null)}
        venue={bookingVenue}
      />
    </div>
  );
};

export default Index;
