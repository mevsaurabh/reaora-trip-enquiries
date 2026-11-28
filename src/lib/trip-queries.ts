import { queryOptions } from "@tanstack/react-query";
import { getTrip, listTestimonials, listTrips } from "./trips.functions";

export const tripsQuery = queryOptions({ queryKey: ["trips"], queryFn: () => listTrips() });
export const tripQuery = (slug: string) =>
  queryOptions({ queryKey: ["trip", slug], queryFn: () => getTrip({ data: { slug } }) });
export const testimonialsQuery = queryOptions({
  queryKey: ["testimonials"],
  queryFn: () => listTestimonials(),
});
