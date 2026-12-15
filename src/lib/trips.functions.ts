import { createServerFn } from "@tanstack/react-start";
import { notFound } from "@tanstack/react-router";
import { z } from "zod";
import { publicClient } from "./public.server";
import { enquirySchema } from "./enquiry";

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
    const { error } = await supabaseAdmin.from("enquiries").insert({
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
    return { ok: true as const };
  });
