import concertHall from "@/assets/venue-concert-hall.jpg";
import artPalace from "@/assets/venue-art-palace.jpg";
import performanceHall from "@/assets/venue-performance-hall.jpg";
import exhibitionHall from "@/assets/venue-exhibition-hall.jpg";
import backstage from "@/assets/venue-backstage.jpg";
import lounge from "@/assets/venue-lounge.jpg";
import foyer from "@/assets/venue-foyer.jpg";

export interface Venue {
  id: number;
  image: string;
  gallery: string[];
  title: string;
  location: string;
  address: string;
  capacity: number;
  rating: number;
  pricePerDay: string;
  type: string;
  available: boolean;
  description: string;
  equipment: { name: string; count: number; category: string }[];
  amenities: string[];
  workingHours: string;
  contactPhone: string;
  mapUrl: string;
  coordinates: { lat: number; lng: number };
}

const images = [concertHall, artPalace, performanceHall, exhibitionHall];
const galleryPool = [concertHall, artPalace, performanceHall, exhibitionHall, backstage, lounge, foyer];

interface VenueSource {
  title: string;
  location: string;
  type: string;
  featured: boolean;
}

const venueList: VenueSource[] = [
  // === FEATURED — birinchi sahifada ===
  { title: "Xalqlar do'stligi saroyi", location: "Toshkent", type: "San'at saroyi", featured: true },
  { title: "O'zbekiston Davlat filarmoniyasi", location: "Toshkent", type: "Konsert zali", featured: true },
  { title: "O'zbekkonsert davlat muassasasi", location: "Toshkent", type: "Konsert zali", featured: true },
  { title: "O'zbek milliy maqom san'ati markazi", location: "Toshkent", type: "San'at saroyi", featured: true },
  { title: "O'zbekiston Davlat simfonik orkestri", location: "Toshkent", type: "Konsert zali", featured: true },
  { title: "Xalqaro festivallar direksiyasi", location: "Toshkent", type: "San'at saroyi", featured: true },
  { title: "M.Turg'unboyeva nomidagi \"Bahor\" davlat raqs ansambli", location: "Toshkent", type: "San'at saroyi", featured: true },
  { title: "O'zbeknavo estrada birlashmasi, Toshkent shahar bo'limi", location: "Toshkent", type: "Konsert zali", featured: true },

  // === Toshkent viloyati ===
  { title: "O'zbekkonsert davlat muassasasi, Toshkent viloyat bo'limi", location: "Toshkent viloyati", type: "Konsert zali", featured: false },
  { title: "O'zbek milliy maqom san'ati markazi, Toshkent viloyati hududiy bo'limi", location: "Toshkent viloyati", type: "San'at saroyi", featured: false },
  { title: "O'zbekiston Respublikasi filarmoniyasi, Toshkent viloyati bo'linmasi", location: "Toshkent viloyati", type: "Konsert zali", featured: false },
  { title: "Yusufjon Qiziq Shakarjonov nomidagi Respublika askiya va qiziqchilik san'ati markazi", location: "Toshkent", type: "San'at saroyi", featured: false },
  { title: "Respublika baxshichilik san'ati markazi", location: "Toshkent", type: "San'at saroyi", featured: false },

  // === Samarqand ===
  { title: "O'zbek milliy maqom san'ati markazi, Samarqand viloyati hududiy bo'limi", location: "Samarqand", type: "San'at saroyi", featured: false },
  { title: "O'zbekiston Davlat filarmoniyasi, Samarqand viloyati bo'linmasi", location: "Samarqand", type: "Konsert zali", featured: false },
  { title: "O'zbekkonsert davlat muassasasi, Samarqand viloyat bo'limi", location: "Samarqand", type: "Konsert zali", featured: false },

  // === Xorazm ===
  { title: "O'zbek milliy maqom san'ati markazi, Xorazm viloyati hududiy bo'limi", location: "Xorazm, Urganch", type: "San'at saroyi", featured: false },
  { title: "O'zbekiston Davlat filarmoniyasi, Xorazm viloyat bo'linmasi", location: "Xorazm, Urganch", type: "Konsert zali", featured: false },
  { title: "O'zbekkonsert davlat muassasasi, Xorazm viloyat bo'limi", location: "Xorazm, Urganch", type: "Konsert zali", featured: false },

  // === Sirdaryo ===
  { title: "O'zbek milliy maqom san'ati markazi, Sirdaryo viloyati hududiy bo'limi", location: "Sirdaryo, Guliston", type: "San'at saroyi", featured: false },
  { title: "O'zbekiston Davlat filarmoniyasi, Sirdaryo viloyat bo'linmasi", location: "Sirdaryo, Guliston", type: "Konsert zali", featured: false },
  { title: "O'zbekkonsert davlat muassasasi, Sirdaryo viloyat bo'limi", location: "Sirdaryo, Guliston", type: "Konsert zali", featured: false },

  // === Qashqadaryo ===
  { title: "O'zbek milliy maqom san'ati markazi, Qashqadaryo viloyati hududiy bo'limi", location: "Qashqadaryo, Qarshi", type: "San'at saroyi", featured: false },
  { title: "O'zbekiston Davlat filarmoniyasi, Qashqadaryo viloyat bo'linmasi", location: "Qashqadaryo, Qarshi", type: "Konsert zali", featured: false },
  { title: "O'zbekkonsert davlat muassasasi, Qashqadaryo viloyat bo'limi", location: "Qashqadaryo, Qarshi", type: "Konsert zali", featured: false },

  // === Qoraqalpog'iston ===
  { title: "Qoraqalpog'iston ko'rkem-o'ner saroyi", location: "Qoraqalpog'iston, Nukus", type: "San'at saroyi", featured: false },
  { title: "O'zbek milliy maqom san'ati markazi, Qoraqalpog'iston Respublikasi hududiy bo'limi", location: "Qoraqalpog'iston, Nukus", type: "San'at saroyi", featured: false },
  { title: "O'zbekiston Davlat filarmoniyasi, Qoraqalpog'iston Respublikasi bo'limi", location: "Qoraqalpog'iston, Nukus", type: "Konsert zali", featured: false },
  { title: "O'zbekkonsert davlat muassasasi, Qoraqalpog'iston Respublikasi bo'limi", location: "Qoraqalpog'iston, Nukus", type: "Konsert zali", featured: false },
  { title: "Ayqulash — Qoraqalpoq davlat milliy folklor ansambli", location: "Qoraqalpog'iston, Nukus", type: "San'at saroyi", featured: false },

  // === Navoiy ===
  { title: "O'zbek milliy maqom san'ati markazi, Navoiy viloyati hududiy bo'limi", location: "Navoiy", type: "San'at saroyi", featured: false },
  { title: "O'zbekiston Davlat filarmoniyasi, Navoiy viloyat bo'linmasi", location: "Navoiy", type: "Konsert zali", featured: false },
  { title: "O'zbekkonsert davlat muassasasi, Navoiy viloyat bo'limi", location: "Navoiy", type: "Konsert zali", featured: false },

  // === Namangan ===
  { title: "O'zbek milliy maqom san'ati markazi, Namangan viloyati hududiy bo'limi", location: "Namangan", type: "San'at saroyi", featured: false },
  { title: "O'zbekiston Davlat filarmoniyasi, Namangan viloyat bo'linmasi", location: "Namangan", type: "Konsert zali", featured: false },
  { title: "O'zbekkonsert davlat muassasasi, Namangan viloyat bo'limi", location: "Namangan", type: "Konsert zali", featured: false },

  // === Jizzax ===
  { title: "O'zbek milliy maqom san'ati markazi, Jizzax viloyati hududiy bo'limi", location: "Jizzax", type: "San'at saroyi", featured: false },
  { title: "O'zbekiston Davlat filarmoniyasi, Jizzax viloyat bo'linmasi", location: "Jizzax", type: "Konsert zali", featured: false },
  { title: "O'zbekkonsert davlat muassasasi, Jizzax viloyat bo'limi", location: "Jizzax", type: "Konsert zali", featured: false },

  // === Buxoro ===
  { title: "O'zbek milliy maqom san'ati markazi, Buxoro viloyati hududiy bo'limi", location: "Buxoro", type: "San'at saroyi", featured: false },
  { title: "O'zbekiston Davlat filarmoniyasi, Buxoro viloyat bo'linmasi", location: "Buxoro", type: "Konsert zali", featured: false },

  // === Farg'ona ===
  { title: "O'zbekiston Davlat filarmoniyasi, Farg'ona viloyat bo'linmasi", location: "Farg'ona", type: "Konsert zali", featured: false },
  { title: "Islom Karimov nomidagi Farg'ona viloyati teatr va konsert saroyi", location: "Farg'ona", type: "San'at saroyi", featured: false },
  { title: "O'zbekkonsert davlat muassasasi, Farg'ona viloyat bo'limi", location: "Farg'ona", type: "Konsert zali", featured: false },

  // === Andijon ===
  { title: "O'zbek milliy maqom san'ati markazi, Andijon viloyati hududiy bo'limi", location: "Andijon", type: "San'at saroyi", featured: false },
  { title: "O'zbekiston Davlat filarmoniyasi, Andijon viloyat bo'linmasi", location: "Andijon", type: "Konsert zali", featured: false },
  { title: "O'zbekkonsert davlat muassasasi, Andijon viloyat bo'limi", location: "Andijon", type: "Konsert zali", featured: false },

  // === Surxondaryo ===
  { title: "Surxondaryo san'at saroyi", location: "Surxondaryo, Termiz", type: "San'at saroyi", featured: false },
  { title: "O'zbek milliy maqom san'ati markazi, Surxondaryo viloyati hududiy bo'limi", location: "Surxondaryo, Termiz", type: "San'at saroyi", featured: false },
  { title: "O'zbekiston Davlat filarmoniyasi, Surxondaryo viloyat bo'linmasi", location: "Surxondaryo, Termiz", type: "Konsert zali", featured: false },
  { title: "O'zbekkonsert davlat muassasasi, Surxondaryo viloyat bo'limi", location: "Surxondaryo, Termiz", type: "Konsert zali", featured: false },
];

// Real city coordinates for Uzbekistan regions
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

const descriptions: Record<string, string> = {
  "San'at saroyi": "O'zbekistonning nufuzli san'at markazlaridan biri. An'anaviy va zamonaviy san'at tadbirlarini o'tkazish uchun mo'ljallangan.",
  "Konsert zali": "Zamonaviy ovoz va yoritish texnologiyalari bilan jihozlangan konsert zali. Turli xildagi madaniy tadbirlar uchun ideal joy.",
  "Ko'rgazma zali": "Keng ochiq maydoni va moslashuvchan ichki joylashuvi tufayli ko'rgazmalar, yarmarkalar va prezentatsiyalar o'tkazish uchun qulay.",
  "Konferens zal": "Konferensiya, seminar va rasmiy uchrashuvlar uchun eng ilg'or texnologiyalar bilan jihozlangan zamonaviy zal.",
};

const allEquipment = [
  { name: "Professional mikrofon", category: "Ovoz" },
  { name: "Sahna yoritgichlari", category: "Yoritish" },
  { name: "Ovoz kuchaytirgich tizimi", category: "Ovoz" },
  { name: "LED ekran", category: "Video" },
  { name: "Proyektor", category: "Video" },
  { name: "Musiqa asboblari (royal)", category: "Musiqa" },
  { name: "Mikser pult", category: "Ovoz" },
  { name: "Simsiz mikrofon", category: "Ovoz" },
];

const allAmenities = [
  "Garderoboxona", "VIP xona", "Bufet", "Restoran",
  "Avtoturargoh", "Wi-Fi", "Konditsianer",
  "Nogironlar uchun kirish", "Orqa sahna xonalari", "Media xona",
  "Yuk tushirish zonasi", "Lift", "Mehmonxona",
];

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return s / 2147483647;
  };
}

function generateVenues(): Venue[] {
  // Sort: featured first (sorted by original order), then rest
  const sorted = [...venueList].sort((a, b) => {
    if (a.featured && !b.featured) return -1;
    if (!a.featured && b.featured) return 1;
    return 0;
  });

  return sorted.map((src, i) => {
    const rand = seededRandom(i * 137 + 42);
    const imgIdx = i % images.length;
    const capacity = src.featured
      ? Math.floor(rand() * 1500 + 800)
      : Math.floor(rand() * 1200 + 200);
    const rating = src.featured
      ? Math.round((4.3 + rand() * 0.7) * 10) / 10
      : Math.round((3.5 + rand() * 1.4) * 10) / 10;
    const price = src.featured
      ? Math.round((rand() * 9 + 1) * 1000) * 1000
      : Math.round((rand() * 9 + 1) * 1000) * 1000;
    const priceStr = price.toLocaleString("uz-UZ").replace(/,/g, " ") + " so'm";
    const available = rand() > 0.2;

    const shuffledEq = [...allEquipment].sort(() => rand() - 0.5);
    const eqCount = Math.floor(rand() * 4 + 3);
    const equipment = shuffledEq.slice(0, eqCount).map((e) => ({
      ...e,
      count: Math.floor(rand() * 30 + 1),
    }));

    const shuffledAm = [...allAmenities].sort(() => rand() - 0.5);
    const amCount = Math.floor(rand() * 5 + 4);
    const amenities = shuffledAm.slice(0, amCount);

    const gallery = [images[imgIdx]];
    for (let g = 0; g < 3; g++) {
      gallery.push(galleryPool[(imgIdx + g + 1) % galleryPool.length]);
    }

    return {
      id: i + 1,
      image: images[imgIdx],
      gallery,
      title: src.title,
      location: src.location,
      address: src.location + ", " + (Math.floor(rand() * 80 + 1)) + "-uy",
      capacity,
      rating,
      pricePerDay: priceStr,
      type: src.type,
      available,
      description: descriptions[src.type] || descriptions["San'at saroyi"],
      equipment,
      amenities,
      workingHours: `${8 + Math.floor(rand() * 2)}:00 — ${20 + Math.floor(rand() * 3)}:00`,
      contactPhone: `+998 ${70 + Math.floor(rand() * 9)}${Math.floor(rand() * 10)} ${Math.floor(100 + rand() * 900)} ${Math.floor(10 + rand() * 90)} ${Math.floor(10 + rand() * 90)}`,
      mapUrl: `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2996.5!2d${(regionCoordinates[src.location]?.lng || 69.279) + rand() * 0.02 - 0.01}!3d${(regionCoordinates[src.location]?.lat || 41.311) + rand() * 0.02 - 0.01}!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2z!5e0!3m2!1sen!2s!4v1`,
      coordinates: {
        lat: (regionCoordinates[src.location]?.lat || 41.311) + rand() * 0.02 - 0.01,
        lng: (regionCoordinates[src.location]?.lng || 69.279) + rand() * 0.02 - 0.01,
      },
    };
  });
}

export const venues: Venue[] = generateVenues();
