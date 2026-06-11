import { createContext, useContext, useState, ReactNode } from "react";

type Lang = "uz" | "en";

const translations = {
  uz: {
    // Header
    "app.title": "VenueRent",
    "app.subtitle": "Kunlik ijara moduli",
    "nav.calendar": "Kalendar",
    "nav.compare": "Solishtirish",
    "nav.calculator": "Kalkulyator",

    // Hero
    "hero.title": "San'at saroylari va konsert zallarini kunlik ijaraga berish",
    "hero.subtitle": "Eng yaxshi zallarni qulay narxlarda kunlik ijaraga oling",

    // Stats
    "stats.totalVenues": "Jami zallar",
    "stats.todayBookings": "Bugungi bronlar",
    "stats.activeClients": "Faol mijozlar",
    "stats.monthlyRevenue": "Oylik daromad",

    // Filters
    "filter.all": "Barchasi",
    "filter.concertHall": "Konsert zali",
    "filter.artPalace": "San'at saroyi",
    "filter.exhibitionHall": "Ko'rgazma zali",
    "filter.conferenceHall": "Konferens zal",
    "filter.region": "Hudud",
    "filter.sort": "Saralash",
    "filter.searchPlaceholder": "Zal qidirish...",
    "filter.priceRange": "Narx oralig'i",
    "filter.sortDefault": "Standart",
    "filter.sortPriceAsc": "Narx: arzondan qimmatga",
    "filter.sortPriceDesc": "Narx: qimmatdan arzonga",
    "filter.sortRating": "Reyting bo'yicha",
    "filter.sortCapacity": "Sig'im bo'yicha",

    // Venue card
    "venue.seats": "o'rin",
    "venue.daily": "Kunlik",
    "venue.perDay": "/ kun",
    "venue.book": "Bron qilish",
    "venue.available": "Bo'sh",
    "venue.unavailable": "Band",
    "venue.detail": "Batafsil",

    // Listing
    "listing.total": "Jami",
    "listing.venues": "ta zal",
    "listing.page": "Sahifa",
    "listing.noResults": "Hech qanday zal topilmadi",

    // Booking modal
    "booking.title": "Bron qilish",
    "booking.name": "F.I.O",
    "booking.namePlaceholder": "Ismingiz",
    "booking.phone": "Telefon",
    "booking.dateFrom": "Sana (dan)",
    "booking.dateTo": "Sana (gacha)",
    "booking.eventType": "Tadbir turi",
    "booking.eventPlaceholder": "Konsert, ko'rgazma, konferensiya...",
    "booking.notes": "Qo'shimcha izoh",
    "booking.notesPlaceholder": "Maxsus talablar, jihozlar...",
    "booking.cancel": "Bekor qilish",
    "booking.submit": "Buyurtma berish",
    "booking.successTitle": "Buyurtma qabul qilindi!",
    "booking.successMsg": "Sizning buyurtmangiz ko'rib chiqilmoqda. Tez orada siz bilan bog'lanamiz.",
    "booking.successToast": "Buyurtma muvaffaqiyatli yuborildi!",
    "booking.close": "Yopish",
    "booking.services": "Qo'shimcha xizmatlar",
    "booking.perDay": "kun",
    "booking.rentalPrice": "Ijara narxi",
    "booking.days": "kun",
    "booking.total": "Jami summa",

    // Services
    "service.sound": "Ovoz operatori",
    "service.light": "Yorug'lik operatori",
    "service.cleaning": "Tozalash xizmati",
    "service.security": "Qo'riqlash xizmati",
    "service.decoration": "Bezatish xizmati",
    "service.photo": "Foto/Video xizmat",

    // Map
    "map.loading": "Xarita yuklanmoqda...",
    "map.bookBtn": "Band qilish",

    // Featured
    "featured.title": "Top reytingli zallar",
    "featured.subtitle": "Eng yuqori baholangan konsert zallari",
    "featured.viewAll": "Hammasini ko'rish",

    // Language
    "lang.uz": "O'zbekcha",
    "lang.en": "English",
  },
  en: {
    "app.title": "VenueRent",
    "app.subtitle": "Daily rental module",
    "nav.calendar": "Calendar",
    "nav.compare": "Compare",
    "nav.calculator": "Calculator",

    "hero.title": "Rent art palaces and concert halls on a daily basis",
    "hero.subtitle": "Rent the best venues at affordable prices",

    "stats.totalVenues": "Total venues",
    "stats.todayBookings": "Today's bookings",
    "stats.activeClients": "Active clients",
    "stats.monthlyRevenue": "Monthly revenue",

    "filter.all": "All",
    "filter.concertHall": "Concert hall",
    "filter.artPalace": "Art palace",
    "filter.exhibitionHall": "Exhibition hall",
    "filter.conferenceHall": "Conference hall",
    "filter.region": "Region",
    "filter.sort": "Sort",
    "filter.searchPlaceholder": "Search venues...",
    "filter.priceRange": "Price range",
    "filter.sortDefault": "Default",
    "filter.sortPriceAsc": "Price: low to high",
    "filter.sortPriceDesc": "Price: high to low",
    "filter.sortRating": "By rating",
    "filter.sortCapacity": "By capacity",

    "venue.seats": "seats",
    "venue.daily": "Daily",
    "venue.perDay": "/ day",
    "venue.book": "Book now",
    "venue.available": "Available",
    "venue.unavailable": "Booked",
    "venue.detail": "Details",

    "listing.total": "Total",
    "listing.venues": "venues",
    "listing.page": "Page",
    "listing.noResults": "No venues found",

    "booking.title": "Book venue",
    "booking.name": "Full name",
    "booking.namePlaceholder": "Your name",
    "booking.phone": "Phone",
    "booking.dateFrom": "Date (from)",
    "booking.dateTo": "Date (to)",
    "booking.eventType": "Event type",
    "booking.eventPlaceholder": "Concert, exhibition, conference...",
    "booking.notes": "Additional notes",
    "booking.notesPlaceholder": "Special requirements, equipment...",
    "booking.cancel": "Cancel",
    "booking.submit": "Submit booking",
    "booking.successTitle": "Booking confirmed!",
    "booking.successMsg": "Your booking is being reviewed. We will contact you shortly.",
    "booking.successToast": "Booking submitted successfully!",
    "booking.close": "Close",
    "booking.services": "Additional services",
    "booking.perDay": "day",
    "booking.rentalPrice": "Rental price",
    "booking.days": "days",
    "booking.total": "Total",

    "service.sound": "Sound operator",
    "service.light": "Lighting operator",
    "service.cleaning": "Cleaning service",
    "service.security": "Security service",
    "service.decoration": "Decoration service",
    "service.photo": "Photo/Video service",

    "map.loading": "Loading map...",
    "map.bookBtn": "Book",

    // Featured
    "featured.title": "Top-rated venues",
    "featured.subtitle": "Highest rated concert halls",
    "featured.viewAll": "View all",

    "lang.uz": "O'zbekcha",
    "lang.en": "English",
  },
} as const;

type TranslationKey = keyof typeof translations.uz;

interface I18nContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: TranslationKey) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export const I18nProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLang] = useState<Lang>(() => {
    const saved = localStorage.getItem("app-lang");
    return (saved === "en" ? "en" : "uz") as Lang;
  });

  const changeLang = (newLang: Lang) => {
    setLang(newLang);
    localStorage.setItem("app-lang", newLang);
  };

  const t = (key: TranslationKey): string => {
    return translations[lang][key] || key;
  };

  return (
    <I18nContext.Provider value={{ lang, setLang: changeLang, t }}>
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = () => {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
};
