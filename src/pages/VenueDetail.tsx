import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft, MapPin, Users, Star, Clock, Phone, CheckCircle2,
  ChevronLeft, ChevronRight, Monitor, Mic, Lightbulb, Music, Sparkles, Box,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import BookingModal from "@/components/BookingModal";
import Footer from "@/components/Footer";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import ThemeToggle from "@/components/ThemeToggle";
import { venues } from "@/data/venues";
import { useI18n } from "@/contexts/I18nContext";

const categoryIcons: Record<string, React.ElementType> = {
  Ovoz: Mic,
  Yoritish: Lightbulb,
  Video: Monitor,
  Musiqa: Music,
  Effektlar: Sparkles,
  Sahna: Box,
  "Ko'rgazma": Box,
};

const VenueDetail = () => {
  const { t } = useI18n();
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeImage, setActiveImage] = useState(0);
  const [bookingOpen, setBookingOpen] = useState(false);

  const venue = venues.find((v) => v.id === Number(id));

  if (!venue) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="font-heading text-2xl font-semibold text-foreground mb-2">
            Zal topilmadi
          </h2>
          <Button onClick={() => navigate("/")} variant="outline">
            Bosh sahifaga qaytish
          </Button>
        </div>
      </div>
    );
  }

  const equipmentByCategory = venue.equipment.reduce(
    (acc, item) => {
      if (!acc[item.category]) acc[item.category] = [];
      acc[item.category].push(item);
      return acc;
    },
    {} as Record<string, typeof venue.equipment>
  );

  const prevImage = () =>
    setActiveImage((i) => (i === 0 ? venue.gallery.length - 1 : i - 1));
  const nextImage = () =>
    setActiveImage((i) => (i === venue.gallery.length - 1 ? 0 : i + 1));

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <Button variant="ghost" size="icon" onClick={() => navigate("/")} className="shrink-0">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="min-w-0">
              <h1 className="text-sm font-heading font-semibold text-foreground truncate">{venue.title}</h1>
              <p className="text-xs text-muted-foreground">{venue.type}</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <LanguageSwitcher />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-8">
        {/* Gallery + Info */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Gallery */}
          <div className="lg:col-span-3 space-y-3">
            <div className="relative rounded-xl overflow-hidden aspect-video bg-muted">
              <img
                src={venue.gallery[activeImage]}
                alt={`${venue.title} - ${activeImage + 1}`}
                className="w-full h-full object-cover"
                width={1280}
                height={720}
              />
              <button
                onClick={prevImage}
                aria-label="Previous image"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-card/80 backdrop-blur-sm flex items-center justify-center hover:bg-card transition-colors"
              >
                <ChevronLeft className="w-5 h-5 text-foreground" />
              </button>
              <button
                onClick={nextImage}
                aria-label="Next image"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-card/80 backdrop-blur-sm flex items-center justify-center hover:bg-card transition-colors"
              >
                <ChevronRight className="w-5 h-5 text-foreground" />
              </button>
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                {venue.gallery.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    className={`w-2 h-2 rounded-full transition-all ${
                      i === activeImage
                        ? "bg-primary-foreground w-5"
                        : "bg-primary-foreground/50"
                    }`}
                  />
                ))}
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {venue.gallery.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`rounded-lg overflow-hidden aspect-video border-2 transition-all ${
                    i === activeImage
                      ? "border-primary"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img}
                    alt=""
                    className="w-full h-full object-cover"
                    loading="lazy"
                    width={320}
                    height={180}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Info Sidebar */}
          <div className="lg:col-span-2 space-y-5">
            <div>
              <div className="flex items-start justify-between mb-2">
                <Badge
                  className={
                    venue.available
                      ? "bg-success text-success-foreground"
                      : "bg-destructive text-destructive-foreground"
                  }
                >
                  {venue.available ? t("venue.available") : t("venue.unavailable")}
                </Badge>
                <div className="flex items-center gap-1 text-sm">
                  <Star className="w-4 h-4 text-venue-gold fill-venue-gold" />
                  <span className="font-semibold text-foreground">{venue.rating}</span>
                </div>
              </div>
              <h2 className="font-heading text-2xl font-bold text-foreground mb-1">
                {venue.title}
              </h2>
              <p className="text-muted-foreground text-sm flex items-center gap-1.5">
                <MapPin className="w-4 h-4 shrink-0" />
                {venue.address}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-secondary rounded-lg p-3 text-center">
                <Users className="w-5 h-5 text-primary mx-auto mb-1" />
                <p className="text-lg font-bold text-foreground">{venue.capacity}</p>
                <p className="text-xs text-muted-foreground">O'rindiqlar</p>
              </div>
              <div className="bg-secondary rounded-lg p-3 text-center">
                <Clock className="w-5 h-5 text-primary mx-auto mb-1" />
                <p className="text-sm font-bold text-foreground">{venue.workingHours}</p>
                <p className="text-xs text-muted-foreground">Ish vaqti</p>
              </div>
            </div>

            <Separator />

            <div>
              <p className="text-2xl font-bold text-foreground">
                {venue.pricePerDay}
                <span className="text-sm font-normal text-muted-foreground"> {t("venue.perDay")}</span>
              </p>
            </div>

            <Button
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 h-12 text-base"
              disabled={!venue.available}
              onClick={() => setBookingOpen(true)}
            >
              {venue.available ? t("venue.book") : (t("venue.unavailable"))}
            </Button>

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Phone className="w-4 h-4" />
              <span>{venue.contactPhone}</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="about" className="w-full">
          <TabsList className="w-full justify-start bg-muted/50 rounded-lg p-1">
            <TabsTrigger value="about">Umumiy ma'lumot</TabsTrigger>
            <TabsTrigger value="equipment">Jihozlar</TabsTrigger>
            <TabsTrigger value="amenities">Qulayliklar</TabsTrigger>
            <TabsTrigger value="map">Xarita</TabsTrigger>
          </TabsList>

          <TabsContent value="about" className="mt-5">
            <div className="bg-card border border-border rounded-xl p-6">
              <h3 className="font-heading text-lg font-semibold text-foreground mb-3">
                Tavsif
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {venue.description}
              </p>
            </div>
          </TabsContent>

          <TabsContent value="equipment" className="mt-5">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(equipmentByCategory).map(([category, items]) => {
                const Icon = categoryIcons[category] || Box;
                return (
                  <div
                    key={category}
                    className="bg-card border border-border rounded-xl p-5"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Icon className="w-4 h-4 text-primary" />
                      </div>
                      <h4 className="font-semibold text-foreground">{category}</h4>
                    </div>
                    <ul className="space-y-2">
                      {items.map((item, i) => (
                        <li
                          key={i}
                          className="flex items-center justify-between text-sm"
                        >
                          <span className="text-muted-foreground">{item.name}</span>
                          <Badge variant="outline" className="text-xs">
                            {item.count} ta
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="amenities" className="mt-5">
            <div className="bg-card border border-border rounded-xl p-6">
              <h3 className="font-heading text-lg font-semibold text-foreground mb-4">
                Qulayliklar va xizmatlar
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {venue.amenities.map((amenity, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2.5 text-sm text-foreground"
                  >
                    <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                    {amenity}
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="map" className="mt-5">
            <div className="bg-card border border-border rounded-xl overflow-hidden">
              <div className="p-5 border-b border-border">
                <h3 className="font-heading text-lg font-semibold text-foreground">
                  Joylashuv
                </h3>
                <p className="text-sm text-muted-foreground mt-1">{venue.address}</p>
              </div>
              <div className="aspect-[16/7] bg-muted relative">
                <iframe
                  src={venue.mapUrl}
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title={`${venue.title} xaritasi`}
                />
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      <Footer />

      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        venue={venue}
      />
    </div>
  );
};

export default VenueDetail;
