"use client";

import { useEffect, useState, useCallback } from "react";
import { SECTION_CATALOG_BY_HREF } from "@/constants/sections";
import { CATEGORIES } from "@/constants/categories";
import type { ResolvedSectionsPayload } from "@/lib/sections/resolveSections";

type ActiveTab = "categories" | "home";

interface DragPayload {
  source: "category" | "home";
  href: string;
  fromCategoryId?: string;
}

export default function AdminSectionsPage() {
  const [tab, setTab] = useState<ActiveTab>("categories");
  const [categoriesMap, setCategoriesMap] = useState<Record<string, string[]>>({});
  const [catHidden, setCatHidden] = useState<Set<string>>(new Set());
  const [homeOrder, setHomeOrder] = useState<string[]>([]);
  const [homeHidden, setHomeHidden] = useState<Set<string>>(new Set());

  const [loading, setLoading] = useState(true);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [homeSearch, setHomeSearch] = useState("");

  // Drag & drop state
  const [dragging, setDragging] = useState<DragPayload | null>(null);
  const [dropTarget, setDropTarget] = useState<{
    categoryId?: string;
    overHref?: string;
    position?: "before" | "after";
  } | null>(null);

  const applyPayload = useCallback((data: ResolvedSectionsPayload) => {
    setCategoriesMap(data.categories ?? {});
    setCatHidden(new Set(data.hidden ?? []));
    setHomeOrder(data.homeOrder ?? []);
    setHomeHidden(new Set(data.homeHidden ?? []));
  }, []);

  useEffect(() => {
    fetch("/api/sections")
      .then((r) => r.json())
      .then((data: ResolvedSectionsPayload) => applyPayload(data))
      .finally(() => setLoading(false));
  }, [applyPayload]);

  const persistUpdates = useCallback(
    async (
      updates: Array<{
        href: string;
        categoryId?: string;
        categoryOrder?: number;
        isHidden?: boolean;
        homeHidden?: boolean;
        homeOrder?: number;
      }>
    ) => {
      setSaveState("saving");
      try {
        const res = await fetch("/api/sections", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sections: updates }),
        });
        if (!res.ok) throw new Error("Save failed");
        setSaveState("saved");
        setTimeout(() => {
          setSaveState((cur) => (cur === "saved" ? "idle" : cur));
        }, 1800);
      } catch {
        setSaveState("error");
      }
    },
    []
  );

  // ── Category visibility toggle ──
  const toggleCategoryHidden = (href: string) => {
    const nextHidden = !catHidden.has(href);
    setCatHidden((prev) => {
      const next = new Set(prev);
      if (nextHidden) next.add(href);
      else next.delete(href);
      return next;
    });
    persistUpdates([{ href, isHidden: nextHidden }]);
  };

  // ── Home visibility toggle ──
  const toggleHomeHidden = (href: string) => {
    const nextHidden = !homeHidden.has(href);
    setHomeHidden((prev) => {
      const next = new Set(prev);
      if (nextHidden) next.add(href);
      else next.delete(href);
      return next;
    });
    persistUpdates([{ href, homeHidden: nextHidden }]);
  };

  // ── Move section within or across 4 categories ──
  const moveInCategories = (
    href: string,
    fromCatId: string,
    toCatId: string,
    targetIndex?: number
  ) => {
    setCategoriesMap((prev) => {
      const next: Record<string, string[]> = {};
      for (const k of Object.keys(prev)) next[k] = [...prev[k]];

      const fromList = next[fromCatId] ?? [];
      const fromIdx = fromList.indexOf(href);
      if (fromIdx === -1) return prev;
      fromList.splice(fromIdx, 1);

      const toList = next[toCatId] ?? [];
      let insertAt = targetIndex !== undefined ? targetIndex : toList.length;
      if (fromCatId === toCatId && fromIdx < insertAt) {
        insertAt = Math.max(0, insertAt - 1);
      }
      insertAt = Math.max(0, Math.min(insertAt, toList.length));
      toList.splice(insertAt, 0, href);
      next[fromCatId] = fromList;
      next[toCatId] = toList;

      // Build bulk updates for affected categories
      const affectedCats = fromCatId === toCatId ? [toCatId] : [fromCatId, toCatId];
      const updates: Array<{ href: string; categoryId: string; categoryOrder: number }> = [];
      for (const cid of affectedCats) {
        (next[cid] ?? []).forEach((h, idx) => {
          updates.push({ href: h, categoryId: cid, categoryOrder: idx });
        });
      }
      persistUpdates(updates);

      return next;
    });
  };

  // ── Move section within Home sequence ──
  const moveInHome = (href: string, targetIndex: number) => {
    setHomeOrder((prev) => {
      const fromIdx = prev.indexOf(href);
      if (fromIdx === -1) return prev;
      const next = [...prev];
      next.splice(fromIdx, 1);
      let insertAt = targetIndex;
      if (fromIdx < insertAt) insertAt = Math.max(0, insertAt - 1);
      insertAt = Math.max(0, Math.min(insertAt, next.length));
      next.splice(insertAt, 0, href);

      persistUpdates(next.map((h, idx) => ({ href: h, homeOrder: idx })));
      return next;
    });
  };

  // Helper: find which category currently owns an href
  const categoryOfHref = (href: string) => {
    for (const cat of CATEGORIES) {
      if ((categoriesMap[cat.id] ?? []).includes(href)) return cat;
    }
    return CATEGORIES[0];
  };

  // Drag handlers for 4 Categories
  const handleCatDragStart = (e: React.DragEvent, href: string, fromCategoryId: string) => {
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", href);
    setDragging({ source: "category", href, fromCategoryId });
  };

  const handleCatCardDragOver = (
    e: React.DragEvent,
    categoryId: string,
    overHref: string
  ) => {
    if (!dragging || dragging.source !== "category") return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const position = e.clientY - rect.top < rect.height / 2 ? "before" : "after";
    setDropTarget({ categoryId, overHref, position });
  };

  const handleCatColumnDragOver = (e: React.DragEvent, categoryId: string) => {
    if (!dragging || dragging.source !== "category") return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDropTarget((cur) =>
      cur?.categoryId === categoryId && cur.overHref ? cur : { categoryId }
    );
  };

  const handleCatDrop = (
    e: React.DragEvent,
    toCatId: string,
    overHref?: string
  ) => {
    e.preventDefault();
    if (!dragging || dragging.source !== "category" || !dragging.fromCategoryId) return;

    const list = categoriesMap[toCatId] ?? [];
    let targetIndex = list.length;
    if (overHref) {
      const overIdx = list.indexOf(overHref);
      if (overIdx !== -1) {
        targetIndex = dropTarget?.position === "after" ? overIdx + 1 : overIdx;
      }
    }

    moveInCategories(dragging.href, dragging.fromCategoryId, toCatId, targetIndex);
    setDragging(null);
    setDropTarget(null);
  };

  // Drag handlers for Home tab
  const handleHomeDragStart = (e: React.DragEvent, href: string) => {
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", href);
    setDragging({ source: "home", href });
  };

  const handleHomeCardDragOver = (e: React.DragEvent, overHref: string) => {
    if (!dragging || dragging.source !== "home") return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const position = e.clientY - rect.top < rect.height / 2 ? "before" : "after";
    setDropTarget({ overHref, position });
  };

  const handleHomeDrop = (e: React.DragEvent, overHref: string) => {
    e.preventDefault();
    if (!dragging || dragging.source !== "home") return;
    const overIdx = homeOrder.indexOf(overHref);
    if (overIdx !== -1) {
      const targetIndex = dropTarget?.position === "after" ? overIdx + 1 : overIdx;
      moveInHome(dragging.href, targetIndex);
    }
    setDragging(null);
    setDropTarget(null);
  };

  const clearDrag = () => {
    setDragging(null);
    setDropTarget(null);
  };

  const filteredHomeOrder = homeSearch.trim()
    ? homeOrder.filter((href) => {
        const meta = SECTION_CATALOG_BY_HREF.get(href);
        if (!meta) return false;
        const q = homeSearch.trim().toLowerCase();
        return (
          meta.label.toLowerCase().includes(q) ||
          meta.href.toLowerCase().includes(q) ||
          (meta.keywords ?? []).some((k) => k.toLowerCase().includes(q))
        );
      })
    : homeOrder;

  const homeVisibleCount = homeOrder.filter((h) => !homeHidden.has(h)).length;

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-800">🗂️ Sections</h1>
          <p className="text-sm text-gray-500 font-medium mt-1">
            4 үндсэн ангилал хооронд чирж шилжүүлэх, дараалал болон харагдах эсэхийг тохируулах · Home дэлгэцийн харагдалт ба дараалал удирдах
          </p>
        </div>

        {/* Save status indicator */}
        <div className="flex items-center gap-2 self-start sm:self-center">
          {saveState === "saving" && (
            <span className="px-3 py-1.5 rounded-full bg-amber-100 text-amber-700 text-xs font-black">
              Saving…
            </span>
          )}
          {saveState === "saved" && (
            <span className="px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-black">
              ✓ Saved
            </span>
          )}
          {saveState === "error" && (
            <span className="px-3 py-1.5 rounded-full bg-rose-100 text-rose-700 text-xs font-black">
              ✕ Save failed
            </span>
          )}
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="inline-flex p-1.5 rounded-2xl bg-gray-200/80 gap-1">
        <button
          type="button"
          onClick={() => setTab("categories")}
          className={`px-5 py-2.5 rounded-xl text-sm font-black transition-all flex items-center gap-2 ${
            tab === "categories"
              ? "bg-white text-gray-900 shadow-sm"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          <span>🗂️</span>
          <span>4 Categories</span>
        </button>
        <button
          type="button"
          onClick={() => setTab("home")}
          className={`px-5 py-2.5 rounded-xl text-sm font-black transition-all flex items-center gap-2 ${
            tab === "home"
              ? "bg-white text-gray-900 shadow-sm"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          <span>🏠</span>
          <span>Home Screen</span>
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-pink-100 text-pink-700 font-bold">
            {homeVisibleCount}/{homeOrder.length}
          </span>
        </button>
      </div>

      {loading ? (
        <p className="text-gray-400 font-medium py-8">Loading…</p>
      ) : tab === "categories" ? (
        /* ══════════════════════════════════════════════════
           TAB 1: 4 CATEGORIES DRAG & DROP BOARD
           ══════════════════════════════════════════════════ */
        <div className="space-y-3">
          <p className="text-xs font-bold text-gray-500">
            💡 Картыг чирж (drag &amp; drop) ангилал хооронд шилжүүлэх эсвэл дотор нь дарааллыг өөрчилнө үү.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
            {CATEGORIES.map((cat) => {
              const hrefs = categoriesMap[cat.id] ?? [];
              const visibleInCat = hrefs.filter((h) => !catHidden.has(h)).length;
              const isColTarget =
                dragging?.source === "category" &&
                dropTarget?.categoryId === cat.id &&
                !dropTarget.overHref;

              return (
                <div
                  key={cat.id}
                  onDragOver={(e) => handleCatColumnDragOver(e, cat.id)}
                  onDrop={(e) => handleCatDrop(e, cat.id)}
                  className={`rounded-3xl bg-white border-2 transition-all overflow-hidden flex flex-col ${
                    isColTarget
                      ? "border-pink-400 ring-4 ring-pink-200/60"
                      : "border-gray-100 shadow-sm"
                  }`}
                >
                  {/* Column Header */}
                  <div
                    className={`px-4 py-3.5 bg-gradient-to-r ${cat.bg} text-white flex items-center justify-between`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{cat.icon}</span>
                      <h2 className="font-black text-base">{cat.label}</h2>
                    </div>
                    <span className="text-xs font-black bg-black/20 px-2.5 py-1 rounded-full">
                      {visibleInCat}/{hrefs.length}
                    </span>
                  </div>

                  {/* Section Cards */}
                  <div className="p-2.5 space-y-1.5 min-h-[140px]">
                    {hrefs.length === 0 && (
                      <div className="py-10 text-center text-xs font-bold text-gray-400 border-2 border-dashed border-gray-200 rounded-2xl">
                        Энд чирж оруулна уу
                      </div>
                    )}

                    {hrefs.map((href, idx) => {
                      const meta = SECTION_CATALOG_BY_HREF.get(href);
                      if (!meta) return null;
                      const isHidden = catHidden.has(href);
                      const isBeingDragged =
                        dragging?.source === "category" && dragging.href === href;
                      const isOverBefore =
                        dropTarget?.categoryId === cat.id &&
                        dropTarget.overHref === href &&
                        dropTarget.position === "before";
                      const isOverAfter =
                        dropTarget?.categoryId === cat.id &&
                        dropTarget.overHref === href &&
                        dropTarget.position === "after";

                      return (
                        <div
                          key={href}
                          draggable
                          onDragStart={(e) => handleCatDragStart(e, href, cat.id)}
                          onDragOver={(e) => {
                            e.stopPropagation();
                            handleCatCardDragOver(e, cat.id, href);
                          }}
                          onDrop={(e) => {
                            e.stopPropagation();
                            handleCatDrop(e, cat.id, href);
                          }}
                          onDragEnd={clearDrag}
                          className={`relative flex items-center gap-2 p-2 rounded-2xl border transition-all cursor-grab active:cursor-grabbing ${
                            isBeingDragged
                              ? "opacity-35 scale-95 border-pink-300 bg-pink-50/40"
                              : isHidden
                                ? "bg-gray-50/80 border-gray-100"
                                : "bg-white border-gray-100 hover:border-gray-300 hover:shadow-sm"
                          } ${isOverBefore ? "ring-2 ring-pink-500 border-t-4 border-t-pink-500" : ""} ${
                            isOverAfter ? "ring-2 ring-pink-500 border-b-4 border-b-pink-500" : ""
                          }`}
                        >
                          {/* Grip + Seq */}
                          <div className="flex flex-col items-center text-gray-300 select-none w-5 shrink-0">
                            <span className="text-[10px] font-black text-gray-400 leading-none">
                              {idx + 1}
                            </span>
                            <span className="text-xs leading-none mt-0.5">⋮⋮</span>
                          </div>

                          {/* Icon */}
                          <div
                            className={`w-9 h-9 rounded-xl bg-gradient-to-br ${meta.bg} flex items-center justify-center text-base shrink-0 ${
                              isHidden ? "opacity-40 grayscale" : ""
                            }`}
                          >
                            {meta.iconSrc ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={meta.iconSrc} alt={meta.label} className="w-5 h-5" draggable={false} />
                            ) : (
                              <span>{meta.icon}</span>
                            )}
                          </div>

                          {/* Label */}
                          <div className="flex-1 min-w-0">
                            <p
                              className={`text-xs font-extrabold truncate ${
                                isHidden ? "text-gray-400 line-through" : "text-gray-800"
                              }`}
                            >
                              {meta.label}
                            </p>
                            <p className="text-[10px] text-gray-400 truncate">{meta.href}</p>
                          </div>

                          {/* Quick up/down */}
                          <div className="flex flex-col gap-0.5 shrink-0">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveInCategories(href, cat.id, cat.id, idx - 1)}
                              className="w-5 h-4 rounded bg-gray-100 hover:bg-gray-200 text-gray-600 text-[9px] font-black flex items-center justify-center disabled:opacity-25"
                              title="Move up"
                            >
                              ▲
                            </button>
                            <button
                              type="button"
                              disabled={idx === hrefs.length - 1}
                              onClick={() => moveInCategories(href, cat.id, cat.id, idx + 2)}
                              className="w-5 h-4 rounded bg-gray-100 hover:bg-gray-200 text-gray-600 text-[9px] font-black flex items-center justify-center disabled:opacity-25"
                              title="Move down"
                            >
                              ▼
                            </button>
                          </div>

                          {/* Visible / Hide button */}
                          <button
                            type="button"
                            onClick={() => toggleCategoryHidden(href)}
                            title={isHidden ? "Show in category" : "Hide from category"}
                            className={`px-2 py-1.5 rounded-xl text-[10px] font-black shrink-0 transition-all active:scale-95 ${
                              isHidden
                                ? "bg-gray-200 text-gray-500 hover:bg-gray-300"
                                : "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                            }`}
                          >
                            {isHidden ? "Hide" : "Show"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* ══════════════════════════════════════════════════
           TAB 2: HOME SCREEN VISIBILITY & SEQUENCE
           ══════════════════════════════════════════════════ */
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs font-bold text-gray-500">
              💡 Home дэлгэц дээр аль section харагдах болон ямар дарааллаар гарахыг чирж (drag &amp; drop) тохируулна уу.
            </p>
            <input
              type="search"
              value={homeSearch}
              onChange={(e) => setHomeSearch(e.target.value)}
              placeholder="Section хайх..."
              className="px-4 py-2 rounded-2xl bg-white border border-gray-200 text-sm font-bold text-gray-800 outline-none focus:border-pink-400 w-full sm:w-64"
            />
          </div>

          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm divide-y divide-gray-100 overflow-hidden">
            {filteredHomeOrder.map((href) => {
              const meta = SECTION_CATALOG_BY_HREF.get(href);
              if (!meta) return null;
              const actualIdx = homeOrder.indexOf(href);
              const isHidden = homeHidden.has(href);
              const cat = categoryOfHref(href);
              const isBeingDragged = dragging?.source === "home" && dragging.href === href;
              const isOverBefore =
                dropTarget?.overHref === href && dropTarget.position === "before";
              const isOverAfter =
                dropTarget?.overHref === href && dropTarget.position === "after";
              const canDrag = !homeSearch.trim();

              return (
                <div
                  key={href}
                  draggable={canDrag}
                  onDragStart={(e) => canDrag && handleHomeDragStart(e, href)}
                  onDragOver={(e) => canDrag && handleHomeCardDragOver(e, href)}
                  onDrop={(e) => canDrag && handleHomeDrop(e, href)}
                  onDragEnd={clearDrag}
                  className={`flex items-center gap-3 sm:gap-4 px-4 sm:px-6 py-3 transition-all ${
                    canDrag ? "cursor-grab active:cursor-grabbing" : ""
                  } ${isBeingDragged ? "opacity-35 bg-pink-50" : "hover:bg-gray-50/70"} ${
                    isOverBefore ? "border-t-4 border-t-pink-500" : ""
                  } ${isOverAfter ? "border-b-4 border-b-pink-500" : ""}`}
                >
                  {/* Grip + Sequence */}
                  <div className="flex items-center gap-2 w-12 shrink-0 select-none">
                    <span className="text-gray-300 text-sm">{canDrag ? "⋮⋮" : ""}</span>
                    <span className="text-xs font-black text-gray-400">#{actualIdx + 1}</span>
                  </div>

                  {/* Icon */}
                  <div
                    className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${meta.bg} flex items-center justify-center text-xl shrink-0 ${
                      isHidden ? "opacity-40 grayscale" : ""
                    }`}
                  >
                    {meta.iconSrc ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={meta.iconSrc} alt={meta.label} className="w-6 h-6" draggable={false} />
                    ) : (
                      <span>{meta.icon}</span>
                    )}
                  </div>

                  {/* Label + Category badge */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p
                        className={`font-bold text-sm sm:text-base ${
                          isHidden ? "text-gray-400 line-through" : "text-gray-800"
                        }`}
                      >
                        {meta.label}
                      </p>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">
                        {cat.icon} {cat.label}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 truncate">{meta.href}</p>
                  </div>

                  {/* Quick sequence buttons */}
                  {canDrag && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={actualIdx === 0}
                        onClick={() => moveInHome(href, actualIdx - 1)}
                        className="w-8 h-8 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-black flex items-center justify-center disabled:opacity-25 active:scale-95"
                        title="Move up"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        disabled={actualIdx === homeOrder.length - 1}
                        onClick={() => moveInHome(href, actualIdx + 2)}
                        className="w-8 h-8 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-black flex items-center justify-center disabled:opacity-25 active:scale-95"
                        title="Move down"
                      >
                        ↓
                      </button>
                    </div>
                  )}

                  {/* Home Visible / Hide button */}
                  <button
                    type="button"
                    onClick={() => toggleHomeHidden(href)}
                    className={`px-4 py-2 rounded-2xl text-xs font-black transition-all active:scale-95 shrink-0 ${
                      isHidden
                        ? "bg-gray-100 text-gray-500 hover:bg-gray-200"
                        : "bg-green-100 text-green-700 hover:bg-green-200"
                    }`}
                  >
                    {isHidden ? "Hidden — show" : "Visible — hide"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
