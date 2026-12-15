import { z } from "zod";

export const enquirySchema = z.object({
  kind: z.enum(["trip", "custom", "service", "contact"]),
  trip_id: z.string().uuid().optional(),
  name: z.string().trim().min(2, "Please enter your name").max(100),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s-]{7,16}$/, "Please enter a valid phone number"),
  email: z.union([z.literal(""), z.string().trim().email("Please enter a valid email").max(200)]).optional(),
  travellers: z.coerce.number().int().min(1).max(100).default(1),
  destination: z.string().trim().max(200).optional(),
  travel_dates: z.string().trim().max(200).optional(),
  budget: z.string().trim().max(100).optional(),
  message: z.string().trim().max(2000).optional(),
  // Hidden field a person never sees or fills in; automated spam fills it.
  website: z.string().max(200).optional(),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;

const KIND_LABEL: Record<EnquiryInput["kind"], string> = {
  trip: "trip enquiry",
  custom: "custom trip request",
  service: "service enquiry",
  contact: "contact message",
};

/** An enquiry with the hidden field filled in came from a bot: it is stored but the owner is not emailed. */
export function isSpamEnquiry(data: Pick<EnquiryInput, "website">) {
  return !!data.website?.trim();
}

/** The alert sent to the owner for one enquiry. The subject never contains visitor text. */
export function buildOwnerEmail(data: EnquiryInput, tripTitle?: string | null) {
  const lines = [
    tripTitle ? `Trip: ${tripTitle}` : null,
    `Name: ${data.name}`,
    `Phone: ${data.phone}`,
    data.email ? `Email: ${data.email}` : null,
    `Travellers: ${data.travellers}`,
    data.destination ? `Destination: ${data.destination}` : null,
    data.travel_dates ? `Travel dates: ${data.travel_dates}` : null,
    data.budget ? `Budget: ${data.budget}` : null,
    data.message ? `\n${data.message}` : null,
  ].filter((l): l is string => l !== null);
  return {
    subject: `New ${KIND_LABEL[data.kind]} on RIAORA Travels`,
    text: `${lines.join("\n")}\n\nOpen the admin page on your website to see and update this enquiry.`,
    ...(data.email ? { replyTo: data.email } : {}),
  };
}
