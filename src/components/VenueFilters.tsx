import { Search, ArrowUpDown, MapPin } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { venues } from "@/data/venues";
import { useMemo } from "react";
import { useI18n } from "@/contexts/I18nContext";

interface VenueFiltersProps {
  activeFilter: string;
  onFilterChange: (filter: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  region: string;
  onRegionChange: (region: string) => void;
  sortOrder: string;
  onSortOrderChange: (sort: string) => void;
  priceRange: [number, number];
  onPriceRangeChange: (range: [number, number]) => void;
  maxPrice: number;
}

const formatSum = (n: number) =>
  n.toLocaleString("uz-UZ").replace(/,/g, " ");

const VenueFilters = ({
  activeFilter,
  onFilterChange,
  searchQuery,
  onSearchChange,
  region,
  onRegionChange,
  sortOrder,
  onSortOrderChange,
  priceRange,
  onPriceRangeChange,
  maxPrice,
}: VenueFiltersProps) => {
  const { t } = useI18n();

  const typeFilters = [
    { value: "Barchasi", label: t("filter.all") },
    { value: "Konsert zali", label: t("filter.concertHall") },
    { value: "San'at saroyi", label: t("filter.artPalace") },
    { value: "Ko'rgazma zali", label: t("filter.exhibitionHall") },
    { value: "Konferens zal", label: t("filter.conferenceHall") },
  ];

  const regions = useMemo(() => {
    const locs = [...new Set(venues.map((v) => v.location))].sort();
    return [{ value: "Barchasi", label: t("filter.all") }, ...locs.map((l) => ({ value: l, label: l }))];
  }, [t]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex items-center gap-2 flex-wrap">
          {typeFilters.map((filter) => (
            <Badge
              key={filter.value}
              variant={activeFilter === filter.value ? "default" : "outline"}
              className={`cursor-pointer px-3 py-1.5 text-sm transition-colors ${
                activeFilter === filter.value
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-secondary"
              }`}
              onClick={() => onFilterChange(filter.value)}
            >
              {filter.label}
            </Badge>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder={t("filter.searchPlaceholder")}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-end">
        <div className="w-full sm:w-56 space-y-1.5">
          <Label className="text-xs text-muted-foreground flex items-center gap-1">
            <MapPin className="w-3 h-3" /> {t("filter.region")}
          </Label>
          <Select value={region} onValueChange={onRegionChange}>
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {regions.map((r) => (
                <SelectItem key={r.value} value={r.value}>
                  {r.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="w-full sm:w-52 space-y-1.5">
          <Label className="text-xs text-muted-foreground flex items-center gap-1">
            <ArrowUpDown className="w-3 h-3" /> {t("filter.sort")}
          </Label>
          <Select value={sortOrder} onValueChange={onSortOrderChange}>
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="default">{t("filter.sortDefault")}</SelectItem>
              <SelectItem value="price-asc">{t("filter.sortPriceAsc")}</SelectItem>
              <SelectItem value="price-desc">{t("filter.sortPriceDesc")}</SelectItem>
              <SelectItem value="rating-desc">{t("filter.sortRating")}</SelectItem>
              <SelectItem value="capacity-desc">{t("filter.sortCapacity")}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="w-full sm:flex-1 space-y-2">
          <Label className="text-xs text-muted-foreground">
            {t("filter.priceRange")}
          </Label>
          <div className="px-1 pt-1">
            <Slider
              min={0}
              max={maxPrice}
              step={100000}
              value={priceRange}
              onValueChange={(val) => onPriceRangeChange(val as [number, number])}
              className="w-full"
            />
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="bg-muted px-2 py-1 rounded-md font-medium text-foreground">
              {formatSum(priceRange[0])} so'm
            </span>
            <span className="text-muted-foreground">—</span>
            <span className="bg-muted px-2 py-1 rounded-md font-medium text-foreground">
              {formatSum(priceRange[1])} so'm
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VenueFilters;
