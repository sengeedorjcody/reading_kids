import { SECTION_CATALOG } from "@/constants/sections";
import { CATEGORIES } from "@/constants/categories";

export interface RawSectionDoc {
  href: string;
  isHidden?: boolean;
  homeHidden?: boolean;
  categoryId?: string;
  categoryOrder?: number;
  homeOrder?: number;
}

export interface ResolvedSection {
  href: string;
  categoryId: string;
  categoryOrder: number;
  isHidden: boolean;
  homeHidden: boolean;
  homeOrder: number;
}

export interface ResolvedSectionsPayload {
  hidden: string[];
  homeHidden: string[];
  categories: Record<string, string[]>;
  homeOrder: string[];
  sections: ResolvedSection[];
}

const VALID_CATEGORY_IDS = new Set(CATEGORIES.map((c) => c.id));

// Build default category & order lookup from static CATEGORIES catalog.
// If a section appears in multiple static categories, its primary category is the first match.
const DEFAULT_CATEGORY_BY_HREF = new Map<string, { categoryId: string; order: number }>();
for (const cat of CATEGORIES) {
  cat.hrefs.forEach((href, idx) => {
    if (!DEFAULT_CATEGORY_BY_HREF.has(href)) {
      DEFAULT_CATEGORY_BY_HREF.set(href, { categoryId: cat.id, order: idx });
    }
  });
}

export function resolveSectionsConfig(docs: RawSectionDoc[]): ResolvedSectionsPayload {
  const byHref = new Map<string, RawSectionDoc>();
  for (const d of docs) {
    if (d?.href) byHref.set(d.href, d);
  }

  const resolved: ResolvedSection[] = SECTION_CATALOG.map((meta, catalogIdx) => {
    const doc = byHref.get(meta.href);
    const fallback = DEFAULT_CATEGORY_BY_HREF.get(meta.href) ?? {
      categoryId: CATEGORIES[0].id,
      order: 1000 + catalogIdx,
    };

    const categoryId =
      doc?.categoryId && VALID_CATEGORY_IDS.has(doc.categoryId)
        ? doc.categoryId
        : fallback.categoryId;

    const categoryOrder =
      typeof doc?.categoryOrder === "number" ? doc.categoryOrder : fallback.order;

    const isHidden = Boolean(doc?.isHidden);
    const homeHidden =
      typeof doc?.homeHidden === "boolean" ? doc.homeHidden : isHidden;

    const homeOrder =
      typeof doc?.homeOrder === "number" ? doc.homeOrder : catalogIdx;

    return {
      href: meta.href,
      categoryId,
      categoryOrder,
      isHidden,
      homeHidden,
      homeOrder,
    };
  });

  // Group and sort each of the 4 categories
  const categories: Record<string, string[]> = {};
  for (const cat of CATEGORIES) {
    const inCat = resolved
      .filter((s) => s.categoryId === cat.id)
      .sort((a, b) => a.categoryOrder - b.categoryOrder);
    categories[cat.id] = inCat.map((s) => s.href);
  }

  // Sort Home sequence
  const homeOrder = [...resolved]
    .sort((a, b) => a.homeOrder - b.homeOrder)
    .map((s) => s.href);

  const hidden = resolved.filter((s) => s.isHidden).map((s) => s.href);
  const homeHidden = resolved.filter((s) => s.homeHidden).map((s) => s.href);

  return {
    hidden,
    homeHidden,
    categories,
    homeOrder,
    sections: resolved,
  };
}
