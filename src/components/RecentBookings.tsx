import { Badge } from "@/components/ui/badge";
import { CalendarDays, Clock } from "lucide-react";

const bookings = [
  { id: 1, venue: "Alisher Navoiy nomidagi san'at saroyi", client: "Karimov A.", date: "2026-04-15", status: "Tasdiqlangan", statusColor: "bg-success text-success-foreground" },
  { id: 2, venue: "Turkiston konsert zali", client: "Rahimova D.", date: "2026-04-16", status: "Kutilmoqda", statusColor: "bg-warning text-warning-foreground" },
  { id: 3, venue: "Istiqbol ko'rgazma markazi", client: "Sultonov B.", date: "2026-04-17", status: "Tasdiqlangan", statusColor: "bg-success text-success-foreground" },
  { id: 4, venue: "Xalqlar do'stligi saroyi", client: "Mirzayeva N.", date: "2026-04-18", status: "Bekor qilingan", statusColor: "bg-destructive text-destructive-foreground" },
];

const RecentBookings = () => {
  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      <div className="p-5 border-b border-border">
        <h3 className="font-heading text-lg font-semibold text-foreground flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-primary" />
          So'nggi buyurtmalar
        </h3>
      </div>
      <div className="divide-y divide-border">
        {bookings.map((booking) => (
          <div key={booking.id} className="p-4 flex items-center justify-between hover:bg-muted/50 transition-colors">
            <div className="flex-1 min-w-0">
              <p className="font-medium text-foreground text-sm truncate">{booking.venue}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{booking.client}</p>
            </div>
            <div className="flex items-center gap-3 shrink-0 ml-4">
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {booking.date}
              </span>
              <Badge className={`${booking.statusColor} text-xs`}>
                {booking.status}
              </Badge>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentBookings;
