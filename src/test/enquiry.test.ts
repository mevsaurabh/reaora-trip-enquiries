import { describe, expect, it } from "vitest";
import { buildOwnerEmail, enquirySchema, isSpamEnquiry } from "@/lib/enquiry";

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

describe("owner alert for an enquiry", () => {
  const enquiry = enquirySchema.parse({ kind: "trip", name: "Aditi", phone: "+91 98765 43210", email: "aditi@example.com", travellers: 3 });
  it("tells the owner who enquired, about which trip, and replies go to the visitor", () => {
    const mail = buildOwnerEmail(enquiry, "Rewa to Varanasi");
    expect(mail.subject).toBe("New trip enquiry on RIAORA Travels");
    expect(mail.text).toContain("Trip: Rewa to Varanasi");
    expect(mail.text).toContain("Phone: +91 98765 43210");
    expect(mail.replyTo).toBe("aditi@example.com");
  });
  it("does not email the owner for an automated spam submission", () => {
    expect(isSpamEnquiry({ ...enquiry, website: "http://spam.example" })).toBe(true);
    expect(isSpamEnquiry(enquiry)).toBe(false);
  });
});
