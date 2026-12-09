"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSpeech } from "@/hooks/useSpeech";
import { useLangPrefs } from "@/hooks/useLangPrefs";
import {
  EXAMINER_PHRASES,
  PRACTICAL_SECTIONS,
  type PracticalSeverity,
} from "@/data/driving/practical";

const CHECKED_KEY = "drivingPracticalChecked.v1";

function loadChecked(): string[] {
  try {
    const raw = localStorage.getItem(CHECKED_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function saveChecked(ids: string[]) {
  try {
    localStorage.setItem(CHECKED_KEY, JSON.stringify(ids));
  } catch {
    /* ignore */
  }
}

const SEVERITY_BADGE: Record<PracticalSeverity, { label: string; cls: string }> = {
  critical: { label: "🚨 Маш чухал", cls: "bg-rose-500/20 text-rose-200 ring-1 ring-rose-400/40" },
  important: { label: "⚠️ Анхаар", cls: "bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/40" },
  tip: { label: "💡 Зөвлөмж", cls: "bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/40" },
};

export default function PracticalGuidePage() {
  const { showJa, setShowJa, showRomaji, setShowRomaji } = useLangPrefs();
  const { speak } = useSpeech();
  const [activeTab, setActiveTab] = useState<string>("all");
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  useEffect(() => {
    setCheckedIds(loadChecked());
  }, []);

  const totalTips = PRACTICAL_SECTIONS.reduce((sum, s) => sum + s.tips.length, 0);
  const checkedSet = new Set(checkedIds);

  function toggleTip(id: string) {
    const next = checkedSet.has(id)
      ? checkedIds.filter((x) => x !== id)
      : [...checkedIds, id];
    setCheckedIds(next);
    saveChecked(next);
  }

  function resetChecked() {
    setCheckedIds([]);
    saveChecked([]);
  }

  const visibleSections =
    activeTab === "all"
      ? PRACTICAL_SECTIONS
      : activeTab === "phrases"
        ? []
        : PRACTICAL_SECTIONS.filter((s) => s.id === activeTab);

  const showPhrases = activeTab === "all" || activeTab === "phrases";

  return (
    <div className="min-h-screen px-4 py-6 pb-16 max-w-xl mx-auto text-white">
      <div className="flex items-center justify-between">
        <Link href="/driving-test" className="text-white/60 text-sm font-bold">
          ← Буцах
        </Link>
        <div className="flex gap-1">
          <button
            onClick={() => setShowJa((v) => !v)}
            className={`text-xs font-black px-2.5 py-1 rounded-full ${
              showJa ? "bg-white text-slate-800" : "bg-white/10 text-white/70"
            }`}
          >
            JP
          </button>
          <button
            onClick={() => setShowRomaji((v) => !v)}
            className={`text-xs font-black px-2.5 py-1 rounded-full ${
              showRomaji ? "bg-white text-slate-800" : "bg-white/10 text-white/70"
            }`}
          >
            Romaji
          </button>
        </div>
      </div>

      <h1 className="text-2xl font-black mt-3">🚘 Дром · Практик шалгалт</h1>
      <p className="font-mn text-white/60 text-sm font-bold mb-4">
        技能確認 (машин барих шалгалт) — анхаарах зүйлс, толгой эргүүлж шалгах дүрэм ба шалгагчийн командууд
      </p>

      {/* Progress / Checklist banner */}
      <div className="rounded-2xl bg-white/10 p-4 mb-4 flex items-center justify-between gap-3">
        <div className="flex-1">
          <div className="font-mn text-xs font-black text-white/70 mb-1">
            Дадлага хийж цээжилсэн: {checkedIds.length} / {totalTips}
          </div>
          <div className="h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 to-teal-400 transition-all"
              style={{ width: `${totalTips ? (checkedIds.length / totalTips) * 100 : 0}%` }}
            />
          </div>
        </div>
        {checkedIds.length > 0 && (
          <button
            onClick={resetChecked}
            className="font-mn text-xs font-bold px-3 py-1.5 rounded-xl bg-white/10 text-white/70 active:scale-95"
          >
            Цэвэрлэх
          </button>
        )}
      </div>

      {/* Category filter pills */}
      <div className="flex gap-1.5 overflow-x-auto pb-2 mb-4 no-scrollbar">
        <button
          onClick={() => setActiveTab("all")}
          className={`shrink-0 text-xs font-black px-3 py-1.5 rounded-full transition-colors ${
            activeTab === "all" ? "bg-white text-slate-900" : "bg-white/10 text-white/70"
          }`}
        >
          Бүгд
        </button>
        {PRACTICAL_SECTIONS.map((s) => (
          <button
            key={s.id}
            onClick={() => setActiveTab(s.id)}
            className={`shrink-0 text-xs font-black px-3 py-1.5 rounded-full transition-colors ${
              activeTab === s.id ? "bg-white text-slate-900" : "bg-white/10 text-white/70"
            }`}
          >
            {s.icon} {s.titleMn.split(" ")[0]}
          </button>
        ))}
        <button
          onClick={() => setActiveTab("phrases")}
          className={`shrink-0 text-xs font-black px-3 py-1.5 rounded-full transition-colors ${
            activeTab === "phrases" ? "bg-white text-slate-900" : "bg-white/10 text-white/70"
          }`}
        >
          🗣 Шалгагчийн үгс
        </button>
      </div>

      {/* Sections */}
      <div className="grid gap-5">
        {visibleSections.map((section) => (
          <section key={section.id}>
            <div className="mb-2.5">
              <h2 className="font-mn text-base font-black flex items-center gap-2">
                <span>{section.icon}</span>
                <span>{section.titleMn}</span>
              </h2>
              {showJa && <p className="text-xs text-white/50 font-bold ml-7">{section.ja}</p>}
              {showRomaji && <p className="text-xs text-sky-300/80 ml-7">{section.romaji}</p>}
            </div>

            <div className="grid gap-3">
              {section.tips.map((tip) => {
                const done = checkedSet.has(tip.id);
                const badge = SEVERITY_BADGE[tip.severity];
                return (
                  <div
                    key={tip.id}
                    className={`rounded-2xl p-4 transition-all ${
                      done ? "bg-emerald-500/15 ring-1 ring-emerald-400/40" : "bg-white/10"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <span className={`text-[11px] font-black px-2.5 py-0.5 rounded-full ${badge.cls}`}>
                        {badge.label}
                      </span>
                      <button
                        onClick={() => toggleTip(tip.id)}
                        className={`text-xs font-black px-2.5 py-1 rounded-full active:scale-95 transition-all ${
                          done
                            ? "bg-emerald-400 text-slate-900"
                            : "bg-white/10 text-white/60"
                        }`}
                      >
                        {done ? "✓ Цээжилсэн" : "○ Тэмдэглэх"}
                      </button>
                    </div>

                    <h3 className="font-mn font-black text-[15px] leading-snug mb-1.5">
                      {tip.titleMn}
                    </h3>

                    {showJa && (
                      <p className="text-xs font-bold text-amber-200/90 leading-relaxed">
                        {tip.ja}
                      </p>
                    )}
                    {showRomaji && (
                      <p className="text-xs text-sky-300/90 leading-relaxed mt-0.5">
                        {tip.romaji}
                      </p>
                    )}

                    <p className="font-mn text-sm text-white/85 leading-relaxed mt-2">
                      {tip.detailMn}
                    </p>

                    {tip.stepsMn && tip.stepsMn.length > 0 && (
                      <ol className="mt-3 grid gap-1.5 pl-1">
                        {tip.stepsMn.map((step, i) => (
                          <li
                            key={i}
                            className="font-mn text-xs text-white/80 leading-relaxed flex gap-2"
                          >
                            <span className="shrink-0 w-5 h-5 rounded-full bg-white/15 text-white font-black text-[11px] flex items-center justify-center mt-0.5">
                              {i + 1}
                            </span>
                            <span className="flex-1">{step}</span>
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}

        {/* Examiner Japanese Commands */}
        {showPhrases && (
          <section>
            <div className="mb-2.5">
              <h2 className="font-mn text-base font-black flex items-center gap-2">
                <span>🗣</span>
                <span>Шалгагчийн хэлдэг үндсэн командууд</span>
              </h2>
              <p className="font-mn text-xs text-white/50 font-bold ml-7">
                🔊 дээр дарж дуудлагыг нь сонсож дасгал хийнэ үү
              </p>
            </div>

            <div className="grid gap-2">
              {EXAMINER_PHRASES.map((p, i) => (
                <div
                  key={i}
                  className="rounded-2xl bg-white/10 p-3.5 flex items-center gap-3"
                >
                  <div className="flex-1">
                    <p className="font-bold text-sm">{p.ja}</p>
                    <p className="text-xs text-sky-300 mt-0.5">{p.romaji}</p>
                    <p className="font-mn text-xs text-white/75 font-bold mt-1">{p.mn}</p>
                  </div>
                  <button
                    onClick={() => speak(p.ja)}
                    aria-label="Сонсох"
                    className="w-10 h-10 shrink-0 rounded-full bg-white/15 active:scale-90 transition-transform flex items-center justify-center"
                  >
                    🔊
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
