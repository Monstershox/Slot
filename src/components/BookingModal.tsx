import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Calendar,
  CheckCircle2,
  Sparkles,
  AlertTriangle,
  Copy,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import { additionalServices } from "@/data/services";
import { supabase } from "@/integrations/supabase/client";
import { addMyBooking } from "@/hooks/useMyBookings";
import { getBookingWindow, isWithinBookingWindow } from "@/lib/bookingWindow";

interface BookingModalProps {
  open: boolean;
  onClose: () => void;
  venue: {
    id?: string | number;
    title: string;
    pricePerDay: string;
    image: string;
  } | null;
}

type ApplicantType = "individual" | "legal";
type RentalType = "daily" | "hourly";

const BookingModal = ({ open, onClose, venue }: BookingModalProps) => {
  const [submitted, setSubmitted] = useState(false);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [step, setStep] = useState(1);

  // Step 1
  const [applicantType, setApplicantType] = useState<ApplicantType>("individual");

  // Step 2 — common
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  // individual
  const [passportSeries, setPassportSeries] = useState("");
  const [passportNumber, setPassportNumber] = useState("");
  const [pinfl, setPinfl] = useState("");
  // legal
  const [orgName, setOrgName] = useState("");
  const [orgAddress, setOrgAddress] = useState("");
  const [orgStrInn, setOrgStrInn] = useState("");
  const [orgAccount, setOrgAccount] = useState("");
  const [orgMfo, setOrgMfo] = useState("");
  const [orgOkonx, setOrgOkonx] = useState("");
  const [orgPhone, setOrgPhone] = useState("");
  const [orgDirector, setOrgDirector] = useState("");

  // Step 3
  const [eventType, setEventType] = useState("");
  const [guestCount, setGuestCount] = useState<number>(0);
  const [rentalType, setRentalType] = useState<RentalType>("daily");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [timeFrom, setTimeFrom] = useState("");
  const [timeTo, setTimeTo] = useState("");

  // Step 4
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [notes, setNotes] = useState("");

  const requiresMvd = guestCount > 100;
  const { min: minDate, max: maxDate } = getBookingWindow();

  if (!venue) return null;

  const toggleService = (id: string) =>
    setSelectedServices((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id],
    );

  const resetAll = () => {
    setStep(1);
    setSubmitted(false);
    setAccessToken(null);
    setApplicantType("individual");
    setName(""); setPhone("");
    setPassportSeries(""); setPassportNumber(""); setPinfl("");
    setOrgName(""); setOrgAddress(""); setOrgStrInn(""); setOrgAccount("");
    setOrgMfo(""); setOrgOkonx(""); setOrgPhone(""); setOrgDirector("");
    setEventType(""); setGuestCount(0); setRentalType("daily");
    setDateFrom(""); setDateTo(""); setTimeFrom(""); setTimeTo("");
    setSelectedServices([]); setNotes("");
  };

  const handleClose = () => {
    resetAll();
    onClose();
  };

  const canNext = () => {
    if (step === 1) return !!applicantType;
    if (step === 2) {
      if (!name.trim() || !phone.trim()) return false;
      if (!passportSeries.trim() || !passportNumber.trim() || !pinfl.trim()) return false;
      if (applicantType === "legal") {
        return !!(orgName && orgAddress && orgStrInn && orgAccount && orgMfo && orgPhone && orgDirector);
      }
      return true;
    }
    if (step === 3) {
      if (!eventType.trim() || guestCount < 1) return false;
      if (!dateFrom) return false;
      if (!isWithinBookingWindow(dateFrom)) return false;
      if (dateTo && !isWithinBookingWindow(dateTo)) return false;
      if (rentalType === "hourly" && (!timeFrom || !timeTo)) return false;
      return true;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (typeof venue?.id !== "string") {
      toast.error("Bu zal hali bazaga qo'shilmagan. Admin orqali qo'shing.");
      return;
    }

    // availability check
    const { data: available, error: availErr } = await supabase.rpc("check_venue_availability", {
      p_venue_id: venue.id,
      p_date_from: dateFrom,
      p_date_to: rentalType === "daily" ? (dateTo || dateFrom) : dateFrom,
      p_time_from: rentalType === "hourly" ? timeFrom : null,
      p_time_to: rentalType === "hourly" ? timeTo : null,
    });
    if (availErr) {
      toast.error(availErr.message);
      return;
    }
    if (available === false) {
      toast.error("Bu sana band. Iltimos boshqa sana tanlang.");
      return;
    }

    const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const serviceUuids = selectedServices.filter((s) => uuidRe.test(s));
    const newToken = crypto.randomUUID();

    const payload: any = {
      access_token: newToken,
      venue_id: venue.id,
      applicant_type: applicantType,
      requester_name: name,
      requester_phone: phone,
      passport_series: passportSeries,
      passport_number: passportNumber,
      pinfl,
      event_type: eventType,
      guest_count: guestCount,
      rental_type: rentalType,
      event_date: dateFrom,
      event_date_to: rentalType === "daily" ? (dateTo || null) : null,
      time_from: rentalType === "hourly" ? timeFrom : null,
      time_to: rentalType === "hourly" ? timeTo : null,
      selected_services: serviceUuids,
      message: notes || null,
      status: "pending",
    };
    if (applicantType === "legal") {
      Object.assign(payload, {
        org_name: orgName,
        org_address: orgAddress,
        org_str_inn: orgStrInn,
        org_account: orgAccount,
        org_mfo: orgMfo,
        org_okonx: orgOkonx,
        org_phone: orgPhone,
        org_director: orgDirector,
      });
    }

    const { error } = await supabase.from("rental_requests").insert(payload);

    if (error) {
      toast.error(error.message);
      return;
    }
    setAccessToken(newToken);
    setSubmitted(true);
    addMyBooking({
      token: newToken,
      venueTitle: venue.title,
      eventDate: dateFrom,
    });
    toast.success("So'rovingiz qabul qilindi!");
  };


  if (submitted) {
    const link = `${window.location.origin}/booking/${accessToken}`;
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-md">
          <div className="flex flex-col items-center py-8 text-center">
            <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mb-4">
              <CheckCircle2 className="w-8 h-8 text-success" />
            </div>
            <h3 className="font-heading text-xl font-semibold text-foreground mb-2">
              So'rov qabul qilindi!
            </h3>
            <p className="text-muted-foreground text-sm mb-4">
              Sizning so'rovingiz ko'rib chiqilmoqda. Holatni quyidagi havola orqali kuzating:
            </p>
            <div className="w-full flex items-center gap-2 mb-4">
              <Input readOnly value={link} className="text-xs" />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => {
                  navigator.clipboard.writeText(link);
                  toast.success("Havola nusxalandi");
                }}
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex gap-2 w-full">
              <Button variant="outline" onClick={handleClose} className="flex-1">
                Yopish
              </Button>
              <Button
                onClick={() => (window.location.href = `/booking/${accessToken}`)}
                className="flex-1 bg-primary text-primary-foreground"
              >
                Holatni ko'rish
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">Bron qilish</DialogTitle>
          <DialogDescription>
            {venue.title} · Qadam {step}/4
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          {step === 1 && (
            <div className="space-y-3">
              <Label>Ariza beruvchi turi</Label>
              <Select value={applicantType} onValueChange={(v) => setApplicantType(v as ApplicantType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="individual">Jismoniy shaxs</SelectItem>
                  <SelectItem value="legal">Yuridik shaxs</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {applicantType === "individual"
                  ? "Shaxsiy ma'lumotlar va pasport talab qilinadi."
                  : "Tashkilot rekvizitlari qo'shimcha so'raladi."}
              </p>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>F.I.O</Label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ismingiz" />
                </div>
                <div className="space-y-1.5">
                  <Label>Telefon</Label>
                  <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+998 90 123 45 67" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label>Pasport seriyasi</Label>
                  <Input value={passportSeries} onChange={(e) => setPassportSeries(e.target.value.toUpperCase())} placeholder="AA" maxLength={2} />
                </div>
                <div className="space-y-1.5">
                  <Label>Pasport raqami</Label>
                  <Input value={passportNumber} onChange={(e) => setPassportNumber(e.target.value)} placeholder="1234567" maxLength={7} />
                </div>
                <div className="space-y-1.5">
                  <Label>JSHSHIR (PINFL)</Label>
                  <Input value={pinfl} onChange={(e) => setPinfl(e.target.value)} placeholder="14 raqam" maxLength={14} />
                </div>
              </div>

              {applicantType === "legal" && (
                <>
                  <Separator />
                  <p className="text-sm font-medium">Tashkilot rekvizitlari</p>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label>Tashkilot nomi</Label>
                      <Input value={orgName} onChange={(e) => setOrgName(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Rahbar</Label>
                      <Input value={orgDirector} onChange={(e) => setOrgDirector(e.target.value)} />
                    </div>
                    <div className="space-y-1.5 col-span-2">
                      <Label>Manzil</Label>
                      <Input value={orgAddress} onChange={(e) => setOrgAddress(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>STR (INN)</Label>
                      <Input value={orgStrInn} onChange={(e) => setOrgStrInn(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Xisob raqam</Label>
                      <Input value={orgAccount} onChange={(e) => setOrgAccount(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>MFO</Label>
                      <Input value={orgMfo} onChange={(e) => setOrgMfo(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>OKONX</Label>
                      <Input value={orgOkonx} onChange={(e) => setOrgOkonx(e.target.value)} />
                    </div>
                    <div className="space-y-1.5 col-span-2">
                      <Label>Tashkilot telefoni</Label>
                      <Input value={orgPhone} onChange={(e) => setOrgPhone(e.target.value)} />
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label>Tadbir turi</Label>
                <Input value={eventType} onChange={(e) => setEventType(e.target.value)} placeholder="Konsert, marosim, konferensiya..." />
              </div>

              <div className="space-y-1.5">
                <Label>Maksimal odamlar soni</Label>
                <Input type="number" min={1} value={guestCount || ""} onChange={(e) => setGuestCount(parseInt(e.target.value) || 0)} />
              </div>

              {requiresMvd && (
                <Alert>
                  <AlertTriangle className="w-4 h-4" />
                  <AlertTitle>100 dan ortiq mehmon</AlertTitle>
                  <AlertDescription className="text-xs">
                    Yirik tadbir uchun xavfsizlik va tashkiliy choralarni oldindan rejalashtirishni tavsiya etamiz.
                  </AlertDescription>
                </Alert>
              )}

              <div className="space-y-1.5">
                <Label>Ijara turi</Label>
                <Select value={rentalType} onValueChange={(v) => setRentalType(v as RentalType)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Kunlik</SelectItem>
                    <SelectItem value="hourly">Soatlik</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {rentalType === "daily" ? (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" />Boshlanish sanasi</Label>
                    <Input type="date" min={minDate} max={maxDate} value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" />Tugash sanasi (ixtiyoriy)</Label>
                    <Input type="date" min={dateFrom || minDate} max={maxDate} value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
                  </div>
                  <p className="col-span-2 text-xs text-muted-foreground">
                    Bron uchun sanani 1 oydan keyin va shu yil oxirigacha tanlang.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <Label>Sana</Label>
                    <Input type="date" min={minDate} max={maxDate} value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Vaqt (dan)</Label>
                    <Input type="time" value={timeFrom} onChange={(e) => setTimeFrom(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Vaqt (gacha)</Label>
                    <Input type="time" value={timeTo} onChange={(e) => setTimeTo(e.target.value)} />
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div className="space-y-3">
                <Label className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Qo'shimcha xizmatlar
                </Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {additionalServices.map((service) => (
                    <label
                      key={service.id}
                      className={`flex items-center gap-3 rounded-lg border p-3 cursor-pointer transition-colors ${
                        selectedServices.includes(service.id)
                          ? "border-primary bg-primary/5"
                          : "border-border hover:bg-muted/50"
                      }`}
                    >
                      <Checkbox
                        checked={selectedServices.includes(service.id)}
                        onCheckedChange={() => toggleService(service.id)}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground capitalize">{service.id}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Qo'shimcha izoh</Label>
                <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Maxsus talablar, jihozlar..." />
              </div>

              <Alert>
                <CheckCircle2 className="w-4 h-4" />
                <AlertDescription className="text-xs">
                  So'rov yuborilgach, tashkilot uni ko'rib chiqadi va siz bilan bog'lanadi.
                  Narx va to'lov shartlari telefon orqali kelishiladi.
                </AlertDescription>
              </Alert>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            {step > 1 ? (
              <Button type="button" variant="outline" onClick={() => setStep(step - 1)} className="flex-1">
                <ChevronLeft className="w-4 h-4 mr-1" /> Orqaga
              </Button>
            ) : (
              <Button type="button" variant="outline" onClick={handleClose} className="flex-1">
                Bekor qilish
              </Button>
            )}
            {step < 4 ? (
              <Button
                type="button"
                onClick={() => canNext() ? setStep(step + 1) : toast.error("Barcha maydonlarni to'ldiring")}
                className="flex-1 bg-primary text-primary-foreground"
              >
                Keyingi <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            ) : (
              <Button
                type="button"
                onClick={handleSubmit}
                className="flex-1 bg-primary text-primary-foreground"
              >
                So'rov yuborish
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BookingModal;
