import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db/mongoose";
import Reel from "@/lib/db/models/Reel";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  return Boolean(session?.user && (session.user as { isAdmin?: boolean }).isAdmin);
}

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  await connectDB();
  const reel = await Reel.findById(params.id).lean();
  if (!reel) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(JSON.parse(JSON.stringify(reel)));
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await connectDB();
  const body = await req.json();
  const reel = await Reel.findByIdAndUpdate(params.id, body, { new: true }).lean();
  if (!reel) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(JSON.parse(JSON.stringify(reel)));
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await connectDB();
  await Reel.findByIdAndDelete(params.id);
  return NextResponse.json({ ok: true });
}
