import { BedDouble, Car, Map, Sparkles } from "lucide-react";

export const SERVICES = [
  { id: "tour-packages", icon: Map, title: "Tour Packages", text: "Thoughtfully planned group and family packages across India — travel, stays, sightseeing and a coordinator, all sorted." },
  { id: "hotel-booking", icon: BedDouble, title: "Hotel Booking", text: "Clean, safe and well-located hotels for every budget, from heritage stays to beach resorts." },
  { id: "car-rental", icon: Car, title: "Car Rental & Taxi", text: "Comfortable cars, tempo travellers and buses with experienced drivers for local and outstation trips." },
  { id: "customized-trips", icon: Sparkles, title: "Customized Trips", text: "Tell us where, when and your budget — we design a trip around you, your family or your friends." },
] as const;
