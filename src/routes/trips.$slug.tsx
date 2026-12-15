import { createFileRoute, Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { BedDouble, Bus, CalendarDays, Check, Clock, MapPin, Users, X } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { tripQuery } from "@/lib/trip-queries";
import { formatDates, formatPrice, whatsappLink, type Faq, type ItineraryDay } from "@/lib/site";

export const Route = createFileRoute("/trips/$slug")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(tripQuery(params.slug)),
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Trip — RIAORA Travels" }, { name: "robots", content: "noindex" }] };
    const title = `${loaderData.title} — RIAORA Travels`;
    return {
      meta: [
        { title },
        { name: "description", content: loaderData.summary },
        { property: "og:title", content: title },
        { property: "og:description", content: loaderData.summary },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: TripPage,
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-3xl font-bold text-secondary">Trip not found</h1>
      <p className="mt-2 text-muted-foreground">This trip may have ended or moved.</p>
      <Button asChild className="mt-6 rounded-full"><Link to="/trips">See all trips</Link></Button>
    </div>
  ),
  errorComponent: TripError,
});

function TripError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-2xl font-bold text-secondary">This trip didn't load</h1>
      <Button className="mt-6 rounded-full" onClick={() => { router.invalidate(); reset(); }}>Try again</Button>
    </div>
  );
}

function TripPage() {
  const { slug } = Route.useParams();
  const { data: trip } = useSuspenseQuery(tripQuery(slug));
  const itinerary = (Array.isArray(trip.itinerary) ? trip.itinerary : []) as unknown as ItineraryDay[];
  const faqs = (Array.isArray(trip.faqs) ? trip.faqs : []) as unknown as Faq[];

  const facts = [
    { icon: MapPin, label: "Departure", value: trip.departure_from },
    { icon: CalendarDays, label: "Dates", value: formatDates(trip.start_date, trip.end_date) },
    { icon: Clock, label: "Duration", value: `${trip.duration_days} days / ${trip.duration_nights} nights` },
    { icon: Users, label: "Group size", value: trip.min_group || trip.max_group ? `${trip.min_group ?? 1}–${trip.max_group ?? "any"} travellers` : "Flexible" },
  ];

  return (
    <>
      <section className="relative isolate overflow-hidden bg-navy text-navy-foreground">
        <img src={trip.cover_image} alt={trip.title} fetchPriority="high" className="absolute inset-0 z-0 size-full object-cover" />
        <div className="pointer-events-none absolute inset-0 z-10 bg-hero-overlay" />
        <div className="relative z-20 mx-auto max-w-7xl px-4 pb-14 pt-40 sm:px-6">
          <Link to="/trips" className="text-sm text-navy-foreground/80 hover:text-primary">← All trips</Link>
          <p className="mt-4 text-sm font-semibold uppercase tracking-[0.2em] text-primary">{trip.travel_type} trip</p>
          <h1 className="mt-2 text-4xl font-bold md:text-6xl">{trip.title}</h1>
          <p className="mt-4 max-w-2xl text-lg text-navy-foreground/85">{trip.summary}</p>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-12">
          <div className="grid gap-4 sm:grid-cols-2">
            {facts.map((f) => (
              <div key={f.label} className="flex items-center gap-4 rounded-2xl bg-card p-4 shadow-card">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary"><f.icon className="size-5" /></span>
                <div className="min-w-0"><p className="text-xs uppercase tracking-wider text-muted-foreground">{f.label}</p><p className="font-semibold text-secondary">{f.value}</p></div>
              </div>
            ))}
          </div>

          <section>
            <h2 className="text-2xl font-bold text-secondary">Overview</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">{trip.description}</p>
            {trip.highlights.length > 0 && (
              <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                {trip.highlights.map((h) => <li key={h} className="flex gap-2 text-secondary"><Check className="mt-0.5 size-4 shrink-0 text-primary" />{h}</li>)}
              </ul>
            )}
          </section>

          {itinerary.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold text-secondary">Itinerary</h2>
              <ol className="mt-5 space-y-4 border-l-2 border-primary/30 pl-6">
                {itinerary.map((d) => (
                  <li key={d.day} className="relative">
                    <span className="absolute -left-[34px] flex size-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">{d.day}</span>
                    <h3 className="font-semibold text-secondary">Day {d.day}: {d.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{d.description}</p>
                  </li>
                ))}
              </ol>
            </section>
          )}

          <section className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-border p-5"><BedDouble className="size-5 text-primary" /><h3 className="mt-2 font-semibold text-secondary">Accommodation</h3><p className="mt-1 text-sm text-muted-foreground">{trip.accommodation || "Shared on enquiry"}</p></div>
            <div className="rounded-2xl border border-border p-5"><Bus className="size-5 text-primary" /><h3 className="mt-2 font-semibold text-secondary">Transportation</h3><p className="mt-1 text-sm text-muted-foreground">{trip.transportation || "Shared on enquiry"}</p></div>
          </section>

          <section className="grid gap-6 sm:grid-cols-2">
            <div>
              <h2 className="text-xl font-bold text-secondary">What's included</h2>
              <ul className="mt-3 space-y-2">{trip.inclusions.map((x) => <li key={x} className="flex gap-2 text-sm"><Check className="mt-0.5 size-4 shrink-0 text-primary" />{x}</li>)}</ul>
            </div>
            <div>
              <h2 className="text-xl font-bold text-secondary">Not included</h2>
              <ul className="mt-3 space-y-2">{trip.exclusions.map((x) => <li key={x} className="flex gap-2 text-sm text-muted-foreground"><X className="mt-0.5 size-4 shrink-0" />{x}</li>)}</ul>
            </div>
          </section>

          {faqs.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold text-secondary">FAQs</h2>
              <Accordion type="single" collapsible className="mt-3">
                {faqs.map((f, i) => (
                  <AccordionItem key={i} value={`f${i}`}><AccordionTrigger>{f.q}</AccordionTrigger><AccordionContent>{f.a}</AccordionContent></AccordionItem>
                ))}
              </Accordion>
            </section>
          )}

          <section id="enquire" className="scroll-mt-24 rounded-3xl bg-muted p-6 md:p-8">
            <h2 className="text-2xl font-bold text-secondary">Enquire about this trip</h2>
            <p className="mt-1 text-sm text-muted-foreground">An enquiry is not a booking — our team will call you to confirm dates, price and availability.</p>
            <div className="mt-6"><EnquiryForm kind="trip" tripId={trip.id} tripTitle={trip.title} /></div>
          </section>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-3xl bg-card p-6 shadow-card">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Package price</p>
            <p className="mt-1 font-display text-2xl font-bold text-secondary">{formatPrice(trip.price)}</p>
            {trip.price != null && <p className="text-xs text-muted-foreground">per person</p>}
            {trip.seats_left != null && <p className="mt-3 text-sm font-semibold text-primary">{trip.seats_left > 0 ? `${trip.seats_left} seats left` : "Sold out"}</p>}
            <Button asChild size="lg" className="mt-6 w-full rounded-full"><a href="#enquire">Enquire about this trip →</a></Button>
            <Button asChild size="lg" variant="outline" className="mt-3 w-full rounded-full"><a href={whatsappLink(`Hi! I'm interested in the ${trip.title} trip.`)} target="_blank" rel="noreferrer">Ask on WhatsApp</a></Button>
          </div>
        </aside>
      </div>

      <div className="sticky bottom-0 z-30 flex items-center justify-between gap-3 border-t border-border bg-background/95 px-4 py-3 backdrop-blur lg:hidden">
        <span className="min-w-0 truncate font-display font-semibold text-secondary">{formatPrice(trip.price)}</span>
        <Button asChild className="shrink-0 rounded-full"><a href="#enquire">Enquire</a></Button>
      </div>
    </>
  );
}
