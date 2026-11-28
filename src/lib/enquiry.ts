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
});

export type EnquiryInput = z.infer<typeof enquirySchema>;
