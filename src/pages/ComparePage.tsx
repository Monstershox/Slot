import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  X,
  MapPin,
  Users,
  Star,
  Clock,
  Phone,
  CheckCircle2,
  XCircle,
  Mic,
  Lightbulb,
  Monitor,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { venues, type Venue } from "@/data/venues";
import ThemeToggle from "@/components/ThemeToggle";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import Footer from "@/components/Footer";
import { useI18n } from "@/contexts/I18nContext";

const compareFields: {
  label: string;
  key?: keyof Venue;
  render?: (v: Venue) => React.ReactNode;
}[] = [
  {
    label: "Turi",
    render: (v) => (
      <Badge variant="outline" className="text-xs">
        {v.type}
      </Badge>
    ),
  },
  {
    label: "Holati",
    render: (v) => (
      <Badge
        className={
          v.available
            ? "bg-success text-success-foreground"
            : "bg-destructive text-destructive-foreground"
        }
      >
        {v.available ? "Bo'sh" : "Band"}
      </Badge>
    ),
  },
  {
    label: "Narxi (kunlik)",
    render: (v) => (
      <span className="font-bold text-foreground">{v.pricePerDay}</span>
    ),
  },
  {
    label: "Sig'imi",
    render: (v) => (
      <span className="flex items-center gap-1.5">
        <Users className="w-3.5 h-3.5 text-primary" />
        {v.capacity} o'rin
      </span>
    ),
  },
  {
    label: "Reyting",
    render: (v) => (
      <span className="flex items-center gap-1">
        <Star className="w-3.5 h-3.5 text-venue-gold fill-venue-gold" />
        {v.rating}
      </span>
    ),
  },
  {
    label: "Manzil",
    render: (v) => (
      <span className="flex items-center gap-1.5 text-xs">
        <MapPin className="w-3.5 h-3.5 shrink-0" />
        {v.address}
      </span>
    ),
  },
  {
    label: "Ish vaqti",
    render: (v) => (
      <span className="flex items-center gap-1.5">
        <Clock className="w-3.5 h-3.5 text-primary" />
        {v.workingHours}
      </span>
    ),
  },
  {
    label: "Telefon",
    render: (v) => (
      <span className="flex items-center gap-1.5">
        <Phone className="w-3.5 h-3.5" />
        {v.contactPhone}
      </span>
    ),
  },
];

const equipmentCategories = ["Ovoz", "Yoritish", "Video"];
const categoryIcons: Record<string, React.ElementType> = {
  Ovoz: Mic,
  Yoritish: Lightbulb,
  Video: Monitor,
};

const ComparePage = () => {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const addVenue = (id: string) => {
    const numId = Number(id);
    if (!selectedIds.includes(numId) && selectedIds.length < 3) {
      setSelectedIds((prev) => [...prev, numId]);
    }
  };

  const removeVenue = (id: number) =>
    setSelectedIds((prev) => prev.filter((v) => v !== id));

  const selectedVenues = selectedIds
    .map((id) => venues.find((v) => v.id === id)!)
    .filter(Boolean);

  const availableVenues = venues.filter(
    (v) => !selectedIds.includes(v.id)
  );

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="font-heading font-semibold text-foreground">
              {t("nav.compare")}
            </h1>
          </div>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <LanguageSwitcher />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Venue selector */}
        {selectedIds.length < 3 && (
          <div className="flex items-center gap-3">
            <Select onValueChange={addVenue}>
              <SelectTrigger className="w-full sm:w-80">
                <SelectValue placeholder="Zal qo'shish..." />
              </SelectTrigger>
              <SelectContent>
                {availableVenues.map((v) => (
                  <SelectItem key={v.id} value={String(v.id)}>
                    {v.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span className="text-xs text-muted-foreground shrink-0">
              {selectedIds.length}/3 tanlangan
            </span>
          </div>
        )}

        {selectedVenues.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <Plus className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-lg font-medium">Solishtirish uchun zal tanlang</p>
            <p className="text-sm mt-1">2 yoki 3 tagacha zalni tanlash mumkin</p>
          </div>
        ) : (
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            {/* Header row with images */}
            <div className="grid" style={{ gridTemplateColumns: `200px repeat(${selectedVenues.length}, 1fr)` }}>
              <div className="p-4 border-r border-b border-border" />
              {selectedVenues.map((v) => (
                <div key={v.id} className="border-r border-b border-border last:border-r-0">
                  <div className="relative h-40">
                    <img
                      src={v.image}
                      alt={v.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      width={640}
                      height={360}
                    />
                    <button
                      onClick={() => removeVenue(v.id)}
                      className="absolute top-2 right-2 w-7 h-7 rounded-full bg-card/80 backdrop-blur-sm flex items-center justify-center hover:bg-destructive hover:text-destructive-foreground transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="p-3">
                    <h3 className="font-heading font-semibold text-sm text-foreground line-clamp-2">
                      {v.title}
                    </h3>
                  </div>
                </div>
              ))}
            </div>

            {/* Compare rows */}
            {compareFields.map((field, idx) => (
              <div
                key={field.label}
                className={`grid ${idx % 2 === 0 ? "bg-muted/30" : ""}`}
                style={{ gridTemplateColumns: `200px repeat(${selectedVenues.length}, 1fr)` }}
              >
                <div className="p-3 border-r border-border flex items-center">
                  <span className="text-sm font-medium text-muted-foreground">
                    {field.label}
                  </span>
                </div>
                {selectedVenues.map((v) => (
                  <div
                    key={v.id}
                    className="p-3 border-r border-border last:border-r-0 flex items-center text-sm text-foreground"
                  >
                    {field.render?.(v) ?? String(field.key ? v[field.key] : "")}
                  </div>
                ))}
              </div>
            ))}

            {/* Equipment comparison */}
            <div className="border-t border-border">
              <div
                className="grid bg-muted/50"
                style={{ gridTemplateColumns: `200px repeat(${selectedVenues.length}, 1fr)` }}
              >
                <div className="p-3 border-r border-border">
                  <span className="text-sm font-semibold text-foreground">
                    Jihozlar
                  </span>
                </div>
                {selectedVenues.map((v) => (
                  <div key={v.id} className="p-3 border-r border-border last:border-r-0" />
                ))}
              </div>
              {equipmentCategories.map((cat, idx) => {
                const Icon = categoryIcons[cat] || Mic;
                return (
                  <div
                    key={cat}
                    className={`grid ${idx % 2 === 0 ? "bg-muted/30" : ""}`}
                    style={{ gridTemplateColumns: `200px repeat(${selectedVenues.length}, 1fr)` }}
                  >
                    <div className="p-3 border-r border-border flex items-center gap-1.5">
                      <Icon className="w-3.5 h-3.5 text-primary" />
                      <span className="text-sm text-muted-foreground">{cat}</span>
                    </div>
                    {selectedVenues.map((v) => {
                      const items = v.equipment.filter((e) => e.category === cat);
                      return (
                        <div
                          key={v.id}
                          className="p-3 border-r border-border last:border-r-0 text-xs text-foreground"
                        >
                          {items.length > 0 ? (
                            <ul className="space-y-1">
                              {items.map((item, i) => (
                                <li key={i} className="flex items-center justify-between">
                                  <span className="text-muted-foreground">{item.name}</span>
                                  <Badge variant="outline" className="text-[10px] ml-1">
                                    {item.count}
                                  </Badge>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>

            {/* Amenities comparison */}
            <div className="border-t border-border">
              <div
                className="grid bg-muted/50"
                style={{ gridTemplateColumns: `200px repeat(${selectedVenues.length}, 1fr)` }}
              >
                <div className="p-3 border-r border-border">
                  <span className="text-sm font-semibold text-foreground">
                    Qulayliklar
                  </span>
                </div>
                {selectedVenues.map((v) => (
                  <div key={v.id} className="p-3 border-r border-border last:border-r-0" />
                ))}
              </div>
              {(() => {
                const allAmenities = [
                  ...new Set(selectedVenues.flatMap((v) => v.amenities)),
                ];
                return allAmenities.map((amenity, idx) => (
                  <div
                    key={amenity}
                    className={`grid ${idx % 2 === 0 ? "bg-muted/30" : ""}`}
                    style={{ gridTemplateColumns: `200px repeat(${selectedVenues.length}, 1fr)` }}
                  >
                    <div className="p-3 border-r border-border">
                      <span className="text-xs text-muted-foreground">
                        {amenity}
                      </span>
                    </div>
                    {selectedVenues.map((v) => (
                      <div
                        key={v.id}
                        className="p-3 border-r border-border last:border-r-0 flex items-center justify-center"
                      >
                        {v.amenities.includes(amenity) ? (
                          <CheckCircle2 className="w-4 h-4 text-success" />
                        ) : (
                          <XCircle className="w-4 h-4 text-muted-foreground/30" />
                        )}
                      </div>
                    ))}
                  </div>
                ));
              })()}
            </div>

            {/* Action row */}
            <div
              className="grid border-t border-border"
              style={{ gridTemplateColumns: `200px repeat(${selectedVenues.length}, 1fr)` }}
            >
              <div className="p-4 border-r border-border" />
              {selectedVenues.map((v) => (
                <div
                  key={v.id}
                  className="p-4 border-r border-border last:border-r-0 flex items-center justify-center"
                >
                  <Button
                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                    onClick={() => navigate(`/venue/${v.id}`)}
                  >
                    Batafsil ko'rish
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default ComparePage;
