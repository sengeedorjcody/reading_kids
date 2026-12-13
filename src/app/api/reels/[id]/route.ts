import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import Reel from "@/lib/db/models/Reel";

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  await connectDB();
  const reel = await Reel.findById(params.id).lean();
  if (!reel) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(JSON.parse(JSON.stringify(reel)));
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  await connectDB();
  const body = await req.json();
  const reel = await Reel.findByIdAndUpdate(params.id, body, { new: true }).lean();
  if (!reel) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(JSON.parse(JSON.stringify(reel)));
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  await connectDB();
  await Reel.findByIdAndDelete(params.id);
  return NextResponse.json({ ok: true });
}
