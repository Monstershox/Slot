export interface AdditionalService {
  id: string;
  labelKey: string;
  price: number;
}

export const additionalServices: AdditionalService[] = [
  { id: "sound", labelKey: "service.sound", price: 2000000 },
  { id: "light", labelKey: "service.light", price: 1500000 },
  { id: "cleaning", labelKey: "service.cleaning", price: 800000 },
  { id: "security", labelKey: "service.security", price: 1200000 },
  { id: "decoration", labelKey: "service.decoration", price: 3000000 },
  { id: "photo", labelKey: "service.photo", price: 2500000 },
];

export const formatSum = (n: number) =>
  n.toLocaleString("uz-UZ").replace(/,/g, " ") + " so'm";

export const parsePrice = (s: string) =>
  Number(s.replace(/[^\d]/g, ""));
