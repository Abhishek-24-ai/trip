import { NextResponse } from "next/server";
import { fetchCurrentWeather } from "@/lib/api/weather";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const lat = parseFloat(searchParams.get("lat") || "");
  const lng = parseFloat(searchParams.get("lng") || "");
  const name = searchParams.get("name") || "Destination";

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return NextResponse.json({ error: "Valid lat and lng are required" }, { status: 400 });
  }

  const weather = await fetchCurrentWeather(lat, lng, name);
  if (!weather) {
    return NextResponse.json({ weather: null, message: "Weather service temporarily unavailable." });
  }
  return NextResponse.json({ weather });
}
