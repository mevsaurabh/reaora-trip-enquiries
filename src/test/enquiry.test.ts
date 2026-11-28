import { describe, expect, it } from "vitest";
import { enquirySchema } from "@/lib/enquiry";

describe("enquiry validation", () => {
  it("accepts a trip enquiry with name, phone and travellers", () => {
    const r = enquirySchema.safeParse({ kind: "trip", name: "Aditi", phone: "+91 98765 43210", travellers: "3" });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.travellers).toBe(3);
  });
  it("rejects a missing phone number", () => {
    expect(enquirySchema.safeParse({ kind: "trip", name: "Aditi", phone: "" }).success).toBe(false);
  });
  it("rejects an invalid email", () => {
    expect(enquirySchema.safeParse({ kind: "contact", name: "Aditi", phone: "9876543210", email: "nope" }).success).toBe(false);
  });
});
