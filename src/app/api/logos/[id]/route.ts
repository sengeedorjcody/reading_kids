import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongoose";
import LogoItem from "@/lib/db/models/LogoItem";

function buildQuery(id: string) {
  return mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { slug: id };
}

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    const logo = await LogoItem.findOne(buildQuery(params.id)).lean();
    if (!logo) {
      return NextResponse.json({ error: "Logo not found" }, { status: 404 });
    }
    return NextResponse.json({ logo });
  } catch (err) {
    console.error("GET /api/logos/[id] error:", err);
    return NextResponse.json({ error: "Failed to fetch logo" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    const body = await req.json();
    const logo = await LogoItem.findOneAndUpdate(buildQuery(params.id), body, {
      new: true,
      runValidators: true,
    }).lean();
    if (!logo) {
      return NextResponse.json({ error: "Logo not found" }, { status: 404 });
    }
    return NextResponse.json({ logo });
  } catch (err) {
    console.error("PATCH /api/logos/[id] error:", err);
    return NextResponse.json({ error: "Failed to update logo" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    const logo = await LogoItem.findOneAndDelete(buildQuery(params.id)).lean();
    if (!logo) {
      return NextResponse.json({ error: "Logo not found" }, { status: 404 });
    }
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("DELETE /api/logos/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete logo" }, { status: 500 });
  }
}
