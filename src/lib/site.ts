// Business contact details shown across the site. Replace with the real values.
export const SITE = {
  name: "RIAORA Travels",
  tagline: "Travel Together. Smile Forever.",
  philosophy: "Rediscover Yourself Through Every Journey.",
  whatsapp: "919644811202", // digits only, with country code
  phoneDisplay: "+91 96448 11202",
  email: "hello@riaoratravels.com",
  location: "Rewa, Madhya Pradesh, India",
  instagram: "https://www.instagram.com/reaoratrips/",
  facebook: "https://facebook.com/",
};

export function whatsappLink(text?: string) {
  const base = `https://wa.me/${SITE.whatsapp}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export type ItineraryDay = { day: number; title: string; description: string };
export type Faq = { q: string; a: string };

export function formatPrice(price: number | null) {
  if (price == null) return "Price to be announced";
  return `₹${Number(price).toLocaleString("en-IN")}`;
}

export function formatDates(start: string | null, end: string | null) {
  if (!start) return "Dates to be announced";
  const f = (d: string) =>
    new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  return end ? `${f(start)} – ${f(end)}` : f(start);
}
