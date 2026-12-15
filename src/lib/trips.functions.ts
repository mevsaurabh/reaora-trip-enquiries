import { createServerFn } from "@tanstack/react-start";
import { notFound } from "@tanstack/react-router";
import { z } from "zod";
import { publicClient } from "./public.server";
import { buildOwnerEmail, enquirySchema, isSpamEnquiry } from "./enquiry";

export const listTrips = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient()
    .from("trips")
    .select(
      "id,slug,title,destination,departure_from,summary,start_date,end_date,duration_days,duration_nights,price,seats_left,travel_type,cover_image,featured",
    )
    .eq("status", "published")
    .order("featured", { ascending: false })
    .order("created_at", { ascending: true });
  if (error) {
    console.error("listTrips", error.message);
    throw new Error("Could not load trips");
  }
  return data;
});

export const getTrip = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ slug: z.string().min(1).max(200) }).parse(d))
  .handler(async ({ data }) => {
    const { data: trip, error } = await publicClient()
      .from("trips")
      .select("*")
      .eq("slug", data.slug)
      .eq("status", "published")
      .maybeSingle();
    if (error) throw new Error("Could not load trip");
    if (!trip) throw notFound();
    return trip;
  });

export const listTestimonials = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient()
    .from("testimonials")
    .select("id,customer_name,city,review,rating")
    .order("created_at", { ascending: true });
  if (error) return [];
  return data;
});

export const submitEnquiry = createServerFn({ method: "POST" })
  .inputValidator((d) => enquirySchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { getRequestHeader } = await import("@tanstack/react-start/server");
    // Link the enquiry to the signed-in traveller, verified from their token (never from client input).
    let userId: string | null = null;
    const auth = getRequestHeader("authorization");
    if (auth?.startsWith("Bearer ")) {
      const { data: u } = await supabaseAdmin.auth.getUser(auth.slice(7));
      userId = u.user?.id ?? null;
    }
    const id = crypto.randomUUID();
    const { error } = await supabaseAdmin.from("enquiries").insert({
      id,
      user_id: userId,
      kind: data.kind,
      trip_id: data.trip_id ?? null,
      name: data.name,
      phone: data.phone,
      email: data.email || null,
      travellers: data.travellers,
      destination: data.destination || null,
      travel_dates: data.travel_dates || null,
      budget: data.budget || null,
      message: data.message || null,
    });
    if (error) {
      console.error("enquiry insert failed", error.message);
      return { ok: false as const };
    }
    // The enquiry is saved; the owner alert never decides the visitor's answer.
    if (isSpamEnquiry(data)) return { ok: true as const };
    let tripTitle: string | null = null;
    if (data.trip_id) {
      const { data: trip } = await supabaseAdmin.from("trips").select("title").eq("id", data.trip_id).maybeSingle();
      tripTitle = trip?.title ?? null;
    }
    const { notifyOwner } = await import("@lovable.dev/email-js");
    const result = await notifyOwner(buildOwnerEmail(data, tripTitle), {
      apiKey: process.env["LOVABLE_API_KEY"],
      idempotencyKey: `enquiry-${id}`,
    });
    console.log("owner notification", JSON.stringify(result));
    return { ok: true as const };
  });
