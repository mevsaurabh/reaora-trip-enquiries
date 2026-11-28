import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { TripCard } from "@/components/site/TripCard";
import { PageHero } from "@/components/site/PageHero";
import { tripsQuery } from "@/lib/trip-queries";
import varanasi from "@/assets/varanasi.jpg.asset.json";

export const Route = createFileRoute("/trips/")({
  head: () => ({
    meta: [
      { title: "Explore Trips — REAORA Travels" },
      { name: "description", content: "Browse upcoming REAORA group trips: destinations, dates, duration and what's included." },
      { property: "og:title", content: "Explore Trips — REAORA Travels" },
      { property: "og:description", content: "Upcoming group trips across India." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(tripsQuery),
  component: TripsPage,
});

const selectCls = "h-10 rounded-full border border-input bg-card px-4 text-sm text-secondary";

function TripsPage() {
  const { data: trips } = useSuspenseQuery(tripsQuery);
  const [destination, setDestination] = useState("");
  const [type, setType] = useState("");
  const [from, setFrom] = useState("");
  const [duration, setDuration] = useState("");
  const [availability, setAvailability] = useState("");

  const uniq = (k: "destination" | "travel_type" | "departure_from") => Array.from(new Set(trips.map((t) => t[k]))).sort();
  const filtered = useMemo(
    () =>
      trips.filter((t) => {
        if (destination && t.destination !== destination) return false;
        if (type && t.travel_type !== type) return false;
        if (from && t.departure_from !== from) return false;
        if (duration === "short" && t.duration_days > 3) return false;
        if (duration === "medium" && (t.duration_days < 4 || t.duration_days > 6)) return false;
        if (duration === "long" && t.duration_days < 7) return false;
        if (availability === "available" && t.seats_left === 0) return false;
        return true;
      }),
    [trips, destination, type, from, duration, availability],
  );

  return (
    <>
      <PageHero eyebrow="Explore trips" title="Upcoming group journeys" subtitle="Pick a trip, enquire in a minute, and our team will take it from there." image={varanasi.url} />
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap gap-3">
          <select aria-label="Destination" className={selectCls} value={destination} onChange={(e) => setDestination(e.target.value)}>
            <option value="">All destinations</option>
            {uniq("destination").map((d) => <option key={d}>{d}</option>)}
          </select>
          <select aria-label="Travel type" className={selectCls} value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">All travel types</option>
            {uniq("travel_type").map((d) => <option key={d}>{d}</option>)}
          </select>
          <select aria-label="Departure" className={selectCls} value={from} onChange={(e) => setFrom(e.target.value)}>
            <option value="">Any departure</option>
            {uniq("departure_from").map((d) => <option key={d}>{d}</option>)}
          </select>
          <select aria-label="Duration" className={selectCls} value={duration} onChange={(e) => setDuration(e.target.value)}>
            <option value="">Any duration</option>
            <option value="short">Up to 3 days</option>
            <option value="medium">4–6 days</option>
            <option value="long">7+ days</option>
          </select>
          <select aria-label="Availability" className={selectCls} value={availability} onChange={(e) => setAvailability(e.target.value)}>
            <option value="">Any availability</option>
            <option value="available">Seats available</option>
          </select>
        </div>
        <p className="mt-6 text-sm text-muted-foreground">{filtered.length} trip{filtered.length === 1 ? "" : "s"}</p>
        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((t) => <TripCard key={t.id} trip={t} />)}
        </div>
        {filtered.length === 0 && <p className="py-16 text-center text-muted-foreground">No trips match these filters yet.</p>}
      </section>
    </>
  );
}
