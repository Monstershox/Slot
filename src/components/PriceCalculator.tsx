import { useState, useMemo } from "react";
import { Calculator, Plus, Minus, Percent, Sparkles, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { venues } from "@/data/venues";
import { useI18n } from "@/contexts/I18nContext";
import { additionalServices, formatSum, parsePrice } from "@/data/services";

const discountTiers = [
  { minDays: 1, maxDays: 2, percent: 0, label: "Chegirmasiz" },
  { minDays: 3, maxDays: 6, percent: 5, label: "3-6 kun — 5%" },
  { minDays: 7, maxDays: 13, percent: 10, label: "7-13 kun — 10%" },
  { minDays: 14, maxDays: 29, percent: 15, label: "14-29 kun — 15%" },
  { minDays: 30, maxDays: Infinity, percent: 20, label: "30+ kun — 20%" },
];

const PriceCalculator = () => {
  const { t } = useI18n();
  const [selectedVenueId, setSelectedVenueId] = useState<string>("");
  const [days, setDays] = useState(1);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [manualDiscount, setManualDiscount] = useState(0);

  const venue = venues.find((v) => v.id === Number(selectedVenueId));
  const basePrice = venue ? parsePrice(venue.pricePerDay) : 0;

  const autoDiscount = useMemo(() => {
    const tier = discountTiers.find(
      (t) => days >= t.minDays && days <= t.maxDays
    );
    return tier?.percent ?? 0;
  }, [days]);

  const totalDiscount = Math.min(autoDiscount + manualDiscount, 50);

  const servicesTotal = useMemo(
    () =>
      additionalServices
        .filter((s) => selectedServices.includes(s.id))
        .reduce((sum, s) => sum + s.price * days, 0),
    [selectedServices, days]
  );

  const rentalSubtotal = basePrice * days;
  const discountAmount = Math.round(rentalSubtotal * (totalDiscount / 100));
  const grandTotal = rentalSubtotal - discountAmount + servicesTotal;

  const toggleService = (id: string) =>
    setSelectedServices((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
      {/* Header */}
      <div className="px-6 py-5 border-b border-border bg-gradient-to-r from-primary/5 to-accent/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Calculator className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-heading text-lg font-semibold text-foreground">
              Narx kalkulyatori
            </h3>
            <p className="text-xs text-muted-foreground">Umumiy narxni hisoblang</p>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Venue select */}
        <div className="space-y-2.5">
          <Label className="text-sm font-medium flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
            Zalni tanlang
          </Label>
          <Select value={selectedVenueId} onValueChange={setSelectedVenueId}>
            <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-border/60 hover:border-primary/40 transition-colors text-base">
              <SelectValue placeholder="Zal tanlash..." />
            </SelectTrigger>
            <SelectContent>
              {venues.map((v) => (
                <SelectItem key={v.id} value={String(v.id)} className="py-3">
                  <span className="font-medium">{v.title}</span>
                  <span className="text-muted-foreground ml-2">— {v.pricePerDay}/kun</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {venue && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary/5 border border-primary/10">
              <span className="text-xs text-primary font-medium">
                Kunlik narx: {venue.pricePerDay}
              </span>
            </div>
          )}
        </div>

        {/* Days & Discount — same row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Days */}
          <div className="space-y-2.5">
            <Label className="text-sm font-medium">Kunlar soni</Label>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-12 w-12 shrink-0 rounded-xl border-border/60 hover:bg-primary/5 hover:border-primary/40 hover:text-primary transition-all"
                onClick={() => setDays((d) => Math.max(1, d - 1))}
              >
                <Minus className="w-4 h-4" />
              </Button>
              <div className="relative flex-1">
                <Input
                  type="number"
                  min={1}
                  max={365}
                  value={days}
                  onChange={(e) =>
                    setDays(Math.max(1, Math.min(365, Number(e.target.value) || 1)))
                  }
                  className="text-center font-bold text-2xl h-12 rounded-xl bg-muted/30 border-border/60 focus:border-primary/40"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground font-medium">
                  kun
                </span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-12 w-12 shrink-0 rounded-xl border-border/60 hover:bg-primary/5 hover:border-primary/40 hover:text-primary transition-all"
                onClick={() => setDays((d) => Math.min(365, d + 1))}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {autoDiscount > 0 && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-success/10 border border-success/20">
                <Percent className="w-3.5 h-3.5 text-success" />
                <span className="text-xs text-success font-medium">
                  Avtomatik: {autoDiscount}% ({days} kun)
                </span>
              </div>
            )}
          </div>

          {/* Manual discount */}
          <div className="space-y-2.5">
            <Label className="text-sm font-medium flex items-center gap-1.5">
              <Percent className="w-3.5 h-3.5 text-muted-foreground" />
              Qo'shimcha chegirma
            </Label>
            <div className="relative">
              <Input
                type="number"
                min={0}
                max={50}
                value={manualDiscount}
                onChange={(e) =>
                  setManualDiscount(
                    Math.max(0, Math.min(50, Number(e.target.value) || 0))
                  )
                }
                placeholder="0"
                className="h-12 rounded-xl bg-muted/30 border-border/60 pr-10 text-lg font-semibold"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground font-medium">
                %
              </span>
            </div>
          </div>
        </div>

        {/* Quick day buttons */}
        <div className="flex flex-wrap gap-2">
          {[1, 3, 7, 14, 30].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDays(d)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                days === d
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {d} kun
            </button>
          ))}
        </div>

        <Separator className="my-2" />

        {/* Services */}
        <div className="space-y-3">
          <Label className="text-sm font-medium flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-accent" />
            Qo'shimcha xizmatlar
          </Label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {additionalServices.map((service) => {
              const isSelected = selectedServices.includes(service.id);
              return (
                <label
                  key={service.id}
                  className={`group flex items-center gap-3 rounded-xl border p-4 cursor-pointer transition-all duration-200 ${
                    isSelected
                      ? "border-primary/40 bg-primary/5 shadow-sm ring-1 ring-primary/20"
                      : "border-border/60 hover:border-primary/20 hover:bg-muted/30"
                  }`}
                >
                  <Checkbox
                    checked={isSelected}
                    onCheckedChange={() => toggleService(service.id)}
                    className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                  />
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium transition-colors ${isSelected ? 'text-foreground' : 'text-foreground/80'}`}>
                      {t(service.labelKey as any)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {formatSum(service.price)}/kun
                    </p>
                  </div>
                  {isSelected && days > 0 && (
                    <span className="text-xs font-semibold text-primary whitespace-nowrap">
                      {formatSum(service.price * days)}
                    </span>
                  )}
                </label>
              );
            })}
          </div>
        </div>

        <Separator className="my-2" />

        {/* Summary */}
        <div className="rounded-xl bg-muted/30 border border-border/60 p-5 space-y-3">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Ijara narxi ({days} kun)</span>
            <span className="font-medium">{venue ? formatSum(rentalSubtotal) : "—"}</span>
          </div>
          {totalDiscount > 0 && (
            <div className="flex justify-between text-sm text-success">
              <span>Chegirma ({totalDiscount}%)</span>
              <span className="font-medium">−{venue ? formatSum(discountAmount) : "—"}</span>
            </div>
          )}
          {servicesTotal > 0 && (
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Qo'shimcha xizmatlar ({days} kun)</span>
              <span className="font-medium">+{formatSum(servicesTotal)}</span>
            </div>
          )}
          <Separator />
          <div className="flex justify-between items-center pt-1">
            <span className="text-base font-semibold text-foreground">
              Jami summa
            </span>
            <span className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              {venue ? formatSum(grandTotal) : "—"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PriceCalculator;
