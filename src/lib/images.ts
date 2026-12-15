/**
 * Site images live as real files in public/images so they load on any host
 * (Lovable, Vercel, ...). Trip rows in the database point at the same paths.
 */
export const IMAGES = {
  hero: "/images/hero.jpg",
  varanasi: "/images/varanasi.jpg",
  khajuraho: "/images/khajuraho.jpg",
  rishikesh: "/images/rishikesh.jpg",
  manali: "/images/manali.jpg",
  goa: "/images/goa.jpg",
  logoIcon: "/images/riaora-icon.png",
  logo: "/images/riaora-logo.png",
  logoLight: "/images/riaora-logo-light.png",
} as const;
