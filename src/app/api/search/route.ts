import { NextResponse } from "next/server";
import { searchBusinesses } from "@/lib/search";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

  const result = await searchBusinesses({
    q: searchParams.get("q") || undefined,
    category: searchParams.get("category") || undefined,
    businessType: searchParams.get("businessType") || undefined,
    city: searchParams.get("city") || undefined,
    locality: searchParams.get("locality") || undefined,
    pinCode: searchParams.get("pinCode") || undefined,
    minRating: searchParams.get("minRating")
      ? Number(searchParams.get("minRating"))
      : undefined,
    verified: searchParams.get("verified") === "true",
    openNow: searchParams.get("openNow") === "true",
    maxFee: searchParams.get("maxFee")
      ? Number(searchParams.get("maxFee"))
      : undefined,
    lat: searchParams.get("lat") ? Number(searchParams.get("lat")) : undefined,
    lng: searchParams.get("lng") ? Number(searchParams.get("lng")) : undefined,
    maxDistanceKm: searchParams.get("maxDistanceKm")
      ? Number(searchParams.get("maxDistanceKm"))
      : undefined,
    sort: (searchParams.get("sort") as
      | "relevance"
      | "rating"
      | "fee_asc"
      | "distance"
      | "recent") || "relevance",
    page: searchParams.get("page") ? Number(searchParams.get("page")) : 1,
    limit: searchParams.get("limit") ? Number(searchParams.get("limit")) : 10,
  });

  return NextResponse.json(result);
}
