import { Building2, CalendarCheck, Users } from "lucide-react";
import { useI18n } from "@/contexts/I18nContext";

const StatsBar = () => {
  const { t } = useI18n();

  const stats = [
    { label: t("stats.totalVenues"), value: "24", icon: Building2 },
    { label: t("stats.todayBookings"), value: "8", icon: CalendarCheck },
    { label: t("stats.activeClients"), value: "156", icon: Users },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 overflow-x-auto">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="bg-card border border-border rounded-xl p-5 flex items-center gap-4 hover:shadow-md transition-shadow min-w-[200px]"
        >
          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <stat.icon className="w-6 h-6 text-primary" />
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            <p className="text-sm text-muted-foreground">{stat.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsBar;
