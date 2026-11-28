import { Link } from "@tanstack/react-router";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import { formatDates, formatPrice } from "@/lib/site";

export type TripSummary = {
  slug: string;
  title: string;
  destination: string;
  departure_from: string;
  summary: string;
  start_date: string | null;
  end_date: string | null;
  duration_days: number;
  duration_nights: number;
  price: number | null;
  seats_left: number | null;
  travel_type: string;
  cover_image: string;
};

export function TripCard({ trip }: { trip: TripSummary }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl bg-card shadow-card">
      <div className="relative aspect-[4/3] overflow-hidden">
        <img src={trip.cover_image} alt={trip.title} loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
        <span className="absolute left-4 top-4 rounded-full bg-background/90 px-3 py-1 text-xs font-semibold text-secondary">{trip.travel_type}</span>
        {trip.seats_left != null && (
          <span className="absolute right-4 top-4 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
            {trip.seats_left > 0 ? `${trip.seats_left} seats left` : "Sold out"}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-xl font-semibold text-secondary">{trip.title}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{trip.summary}</p>
        <ul className="mt-4 space-y-1.5 text-sm text-muted-foreground">
          <li className="flex items-center gap-2"><MapPin className="size-4 text-primary" />From {trip.departure_from}</li>
          <li className="flex items-center gap-2"><Clock className="size-4 text-primary" />{trip.duration_days}D / {trip.duration_nights}N</li>
          <li className="flex items-center gap-2"><CalendarDays className="size-4 text-primary" />{formatDates(trip.start_date, trip.end_date)}</li>
        </ul>
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <span className="font-display text-base font-semibold text-secondary">{trip.price == null ? "Coming soon" : formatPrice(trip.price)}</span>
          <Link to="/trips/$slug" params={{ slug: trip.slug }} className="rounded-full bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground transition-colors hover:bg-primary">
            View details
          </Link>
        </div>
      </div>
    </article>
  );
}
