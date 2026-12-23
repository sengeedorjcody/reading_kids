import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db/mongoose";
import HomeLayout, { type IHomeItem } from "@/lib/db/models/HomeLayout";
import Section from "@/lib/db/models/Section";

export const dynamic = "force-dynamic";

export async function GET() {
  await connectDB();
  const layout = await HomeLayout.findOne().lean();
  return NextResponse.json({ items: layout?.items ?? [] });
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const items: IHomeItem[] = Array.isArray(body.items) ? body.items : [];

  await connectDB();
  const layout = await HomeLayout.findOneAndUpdate(
    {},
    { items },
    { upsert: true, new: true }
  );

  // Keep Section.homeOrder in sync with standalone app order from Home drag-and-drop
  const orderedHrefs: string[] = [];
  for (const item of items) {
    if (item.type === "app" && item.href) {
      orderedHrefs.push(item.href);
    } else if (item.type === "folder" && Array.isArray(item.appHrefs)) {
      orderedHrefs.push(...item.appHrefs);
    }
  }
  if (orderedHrefs.length > 0) {
    await Section.bulkWrite(
      orderedHrefs.map((href, idx) => ({
        updateOne: {
          filter: { href },
          update: { $set: { homeOrder: idx } },
          upsert: true,
        },
      }))
    );
  }

  return NextResponse.json({ items: layout.items });
}
