import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/site/PageHero";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import manali from "@/assets/manali.jpg.asset.json";

export const Route = createFileRoute("/plan")({
  head: () => ({
    meta: [
      { title: "Plan Your Trip — REAORA Travels" },
      { name: "description", content: "Tell us your destination, dates, group size and budget. We'll prepare a customised quotation." },
      { property: "og:title", content: "Plan Your Trip — REAORA Travels" },
      { property: "og:description", content: "Tell us your destination, dates, group size and budget. We'll prepare a customised quotation." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Plan,
});

function Plan() {
  return (
    <>
      <PageHero eyebrow="Customised trips" title="Plan your trip with us" subtitle="Share a few details and our team will send you a customised plan and quotation." image={manali.url} />
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="rounded-3xl bg-card p-6 shadow-card md:p-10">
          <EnquiryForm kind="custom" showTravelFields submitLabel="Request my custom plan" />
        </div>
      </section>
    </>
  );
}
