import { NextResponse } from "next/server";
import { searchTrains } from "@/lib/api/trains";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from") || "";
  const to = searchParams.get("to") || "";
  const date = searchParams.get("date") || new Date().toISOString().slice(0, 10);

  if (!from || !to) {
    return NextResponse.json({ error: "from and to parameters are required" }, { status: 400 });
  }

  const result = await searchTrains({ from, to, date });
  return NextResponse.json(result);
}
