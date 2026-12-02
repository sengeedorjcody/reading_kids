import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import LogoItem from "@/lib/db/models/LogoItem";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const includeUnpublished = searchParams.get("all") === "1";
    const category = searchParams.get("category");

    const filter: Record<string, unknown> = {};
    if (!includeUnpublished) filter.isPublished = true;
    if (category && category !== "all") filter.category = category;

    const logos = await LogoItem.find(filter)
      .sort({ order: 1, createdAt: 1 })
      .lean();

    return NextResponse.json({ logos });
  } catch (err) {
    console.error("GET /api/logos error:", err);
    return NextResponse.json({ error: "Failed to fetch logos" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const logo = await LogoItem.create(body);
    return NextResponse.json({ logo }, { status: 201 });
  } catch (err) {
    console.error("POST /api/logos error:", err);
    return NextResponse.json({ error: "Failed to create logo" }, { status: 500 });
  }
}
