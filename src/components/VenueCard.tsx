import { MapPin, Users, Star, Clock, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/contexts/I18nContext";

interface VenueCardProps {
  image: string;
  title: string;
  location: string;
  capacity: number;
  rating: number;
  pricePerDay: string;
  type: string;
  available: boolean;
  onBook: () => void;
  onDetail?: () => void;
}

const VenueCard = ({
  image,
  title,
  location,
  capacity,
  rating,
  pricePerDay,
  type,
  available,
  onBook,
  onDetail,
}: VenueCardProps) => {
  const { t } = useI18n();

  return (
    <div className="group bg-card rounded-xl overflow-hidden border border-border shadow-sm hover:shadow-xl hover:border-primary/30 transition-all duration-300 hover:-translate-y-1.5 cursor-pointer" onClick={onDetail}>
      <div className="relative h-52 overflow-hidden">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          loading="lazy"
          width={640}
          height={360}
        />
        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-300 flex items-center justify-center">
          <div className="opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
            <Button size="sm" variant="secondary" className="gap-1.5 shadow-lg">
              {t("venue.detail")} <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
        <div className="absolute top-3 left-3">
          <Badge className="bg-primary text-primary-foreground font-medium text-xs">
            {type}
          </Badge>
        </div>
        <div className="absolute top-3 right-3">
          <Badge
            className={
              available
                ? "bg-success text-success-foreground"
                : "bg-destructive text-destructive-foreground"
            }
          >
            {available ? t("venue.available") : t("venue.unavailable")}
          </Badge>
        </div>
      </div>

      <div className="p-5">
        <h3 className="font-heading text-lg font-semibold text-foreground mb-2 line-clamp-1 group-hover:text-primary transition-colors">
          {title}
        </h3>

        <div className="flex items-center gap-1.5 text-muted-foreground text-sm mb-3">
          <MapPin className="w-3.5 h-3.5" />
          <span>{location}</span>
        </div>

        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
          <div className="flex items-center gap-1">
            <Users className="w-3.5 h-3.5" />
            <span>{capacity} {t("venue.seats")}</span>
          </div>
          <div className="flex items-center gap-1">
            <Star className="w-3.5 h-3.5 text-venue-gold fill-venue-gold" />
            <span>{rating}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            <span>{t("venue.daily")}</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-border">
          <div>
            <span className="text-xl font-bold text-foreground">{pricePerDay}</span>
            <span className="text-sm text-muted-foreground"> {t("venue.perDay")}</span>
          </div>
          <Button
            onClick={(e) => { e.stopPropagation(); onBook(); }}
            disabled={!available}
            size="sm"
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {t("venue.book")}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default VenueCard;
