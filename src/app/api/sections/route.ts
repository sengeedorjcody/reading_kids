import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db/mongoose";
import Section from "@/lib/db/models/Section";
import HomeLayout, { type IHomeItem } from "@/lib/db/models/HomeLayout";
import { resolveSectionsConfig, type RawSectionDoc } from "@/lib/sections/resolveSections";

export const dynamic = "force-dynamic";

export async function GET() {
  await connectDB();
  const docs = await Section.find().lean<RawSectionDoc[]>();
  return NextResponse.json(resolveSectionsConfig(docs));
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { href, isHidden, homeHidden, categoryId, categoryOrder, homeOrder } = body;
  if (!href || typeof href !== "string") {
    return NextResponse.json({ error: "href is required" }, { status: 400 });
  }

  const update: Record<string, unknown> = {};
  if (typeof isHidden === "boolean") update.isHidden = isHidden;
  if (typeof homeHidden === "boolean") update.homeHidden = homeHidden;
  if (typeof categoryId === "string") update.categoryId = categoryId;
  if (typeof categoryOrder === "number") update.categoryOrder = categoryOrder;
  if (typeof homeOrder === "number") update.homeOrder = homeOrder;

  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
  }

  await connectDB();
  await Section.findOneAndUpdate({ href }, { $set: update }, { upsert: true });
  return NextResponse.json({ ok: true });
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const updates: RawSectionDoc[] = Array.isArray(body.sections) ? body.sections : [];
  if (updates.length === 0) {
    return NextResponse.json({ error: "sections array is required" }, { status: 400 });
  }

  await connectDB();

  const ops = updates
    .filter((item) => item && typeof item.href === "string")
    .map((item) => {
      const $set: Record<string, unknown> = {};
      if (typeof item.isHidden === "boolean") $set.isHidden = item.isHidden;
      if (typeof item.homeHidden === "boolean") $set.homeHidden = item.homeHidden;
      if (typeof item.categoryId === "string") $set.categoryId = item.categoryId;
      if (typeof item.categoryOrder === "number") $set.categoryOrder = item.categoryOrder;
      if (typeof item.homeOrder === "number") $set.homeOrder = item.homeOrder;
      return {
        updateOne: {
          filter: { href: item.href },
          update: { $set },
          upsert: true,
        },
      };
    });

  if (ops.length > 0) {
    await Section.bulkWrite(ops);
  }

  // If homeOrder was explicitly updated, sync standalone app sequence in HomeLayout
  // (while preserving any folders the admin created on the Home screen).
  const hasHomeOrderUpdate = updates.some((u) => typeof u.homeOrder === "number");
  if (hasHomeOrderUpdate) {
    const allDocs = await Section.find().lean<RawSectionDoc[]>();
    const resolved = resolveSectionsConfig(allDocs);
    const existingLayout = await HomeLayout.findOne().lean<{ items?: IHomeItem[] } | null>();
    const existingItems = existingLayout?.items ?? [];

    const folders = existingItems.filter((i) => i.type === "folder");
    const folderHrefs = new Set(folders.flatMap((f) => f.appHrefs ?? []));

    const orderedApps: IHomeItem[] = resolved.homeOrder
      .filter((href) => !folderHrefs.has(href))
      .map((href) => ({ id: href, type: "app", href }));

    await HomeLayout.findOneAndUpdate(
      {},
      { items: [...orderedApps, ...folders] },
      { upsert: true }
    );
  }

  const finalDocs = await Section.find().lean<RawSectionDoc[]>();
  return NextResponse.json(resolveSectionsConfig(finalDocs));
}
