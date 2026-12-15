import { createFileRoute } from "@tanstack/react-router";
import { Instagram, Mail, MapPin, MessageCircle } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { PageHero } from "@/components/site/PageHero";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { SITE, whatsappLink } from "@/lib/site";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Us — RIAORA Travels" },
      { name: "description", content: "Talk to the RIAORA team on WhatsApp, by email, or send us an enquiry." },
      { property: "og:title", content: "Contact Us — RIAORA Travels" },
      { property: "og:description", content: "Talk to the RIAORA team on WhatsApp, by email, or send us an enquiry." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Contact,
});

const FAQS = [
  { q: "Is an enquiry the same as a booking?", a: "No. After you enquire, our team calls you to confirm dates, price and availability before anything is booked." },
  { q: "Can I travel solo?", a: "Absolutely. Most of our group travellers join solo." },
  { q: "Do you plan private family trips?", a: "Yes — use Plan Your Trip and tell us what you have in mind." },
];

function Contact() {
  return (
    <>
      <PageHero eyebrow="Contact us" title="We'd love to hear from you" subtitle="Questions, ideas or a trip in mind — reach out any way you like." />
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="space-y-4">
          <a href={whatsappLink()} target="_blank" rel="noreferrer" className="flex items-center gap-4 rounded-2xl bg-primary p-5 text-primary-foreground"><MessageCircle className="size-6 shrink-0" /><div><p className="font-semibold">WhatsApp</p><p className="text-sm opacity-90">{SITE.phoneDisplay}</p></div></a>
          <a href={`mailto:${SITE.email}`} className="flex items-center gap-4 rounded-2xl bg-card p-5 shadow-card"><Mail className="size-6 shrink-0 text-primary" /><div><p className="font-semibold text-secondary">Email</p><p className="text-sm text-muted-foreground">{SITE.email}</p></div></a>
          <a href={SITE.instagram} target="_blank" rel="noreferrer" className="flex items-center gap-4 rounded-2xl bg-card p-5 shadow-card"><Instagram className="size-6 shrink-0 text-primary" /><div><p className="font-semibold text-secondary">Instagram</p><p className="text-sm text-muted-foreground">@reaoratrips</p></div></a>
          <div className="flex items-center gap-4 rounded-2xl bg-card p-5 shadow-card"><MapPin className="size-6 shrink-0 text-primary" /><div><p className="font-semibold text-secondary">Location</p><p className="text-sm text-muted-foreground">{SITE.location}</p></div></div>
          <div className="pt-4">
            <h2 className="text-xl font-bold text-secondary">Frequently asked</h2>
            <Accordion type="single" collapsible className="mt-2">
              {FAQS.map((f, i) => <AccordionItem key={i} value={`f${i}`}><AccordionTrigger>{f.q}</AccordionTrigger><AccordionContent>{f.a}</AccordionContent></AccordionItem>)}
            </Accordion>
          </div>
        </div>
        <div className="rounded-3xl bg-card p-6 shadow-card md:p-10">
          <h2 className="mb-6 text-2xl font-bold text-secondary">Send us a message</h2>
          <EnquiryForm kind="contact" submitLabel="Send message" />
        </div>
      </section>
    </>
  );
}
