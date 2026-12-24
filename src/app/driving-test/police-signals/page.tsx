"use client";

import Link from "next/link";

function SignalDiagram({ mode }: { mode: "arms-horiz" | "arms-up" | "baton-horiz" | "baton-up" }) {
  const isGreen = mode === "arms-horiz" || mode === "baton-horiz";
  const sideColor = isGreen ? "#22C55E" : "#FACC15";
  const sideLabel = isGreen ? "🟢 НОГООН" : "🟡 ШАР";

  return (
    <svg viewBox="0 0 340 210" className="w-full max-w-sm mx-auto rounded-2xl bg-[#0F172A] border border-white/10">
      {/* Intersection roads */}
      <rect x="120" y="0" width="100" height="210" fill="#334155" />
      <rect x="0" y="55" width="340" height="100" fill="#334155" />
      {/* Dashed centerlines */}
      <line x1="170" y1="0" x2="170" y2="50" stroke="#94A3B8" strokeWidth="2" strokeDasharray="6 6" />
      <line x1="170" y1="160" x2="170" y2="210" stroke="#94A3B8" strokeWidth="2" strokeDasharray="6 6" />
      <line x1="0" y1="105" x2="112" y2="105" stroke="#94A3B8" strokeWidth="2" strokeDasharray="6 6" />
      <line x1="228" y1="105" x2="340" y2="105" stroke="#94A3B8" strokeWidth="2" strokeDasharray="6 6" />

      {/* Top & Bottom RED arrows (Front & Back of Officer = ALWAYS RED) */}
      <path d="M170 10 L170 40 M162 32 L170 42 L178 32" fill="none" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M170 200 L170 170 M162 178 L170 168 L178 178" fill="none" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="194" y="10" width="70" height="22" rx="6" fill="#EF4444" />
      <text x="229" y="25" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="900">🔴 УЛААН</text>
      <rect x="194" y="178" width="70" height="22" rx="6" fill="#EF4444" />
      <text x="229" y="193" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="900">🔴 УЛААН</text>

      {/* Left & Right GREEN/YELLOW arrows (Parallel to arms/front plane) */}
      <path d="M14 105 L96 105 M84 96 L98 105 L84 114" fill="none" stroke={sideColor} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M326 105 L244 105 M256 96 L242 105 L256 114" fill="none" stroke={sideColor} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="14" y="64" width="78" height="22" rx="6" fill={isGreen ? "#16A34A" : "#CA8A04"} />
      <text x="53" y="79" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="900">{sideLabel}</text>
      <rect x="248" y="64" width="78" height="22" rx="6" fill={isGreen ? "#16A34A" : "#CA8A04"} />
      <text x="287" y="79" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="900">{sideLabel}</text>

      {/* Police Officer in center (facing downward / front towards bottom) */}
      <g transform="translate(170, 105)">
        <circle cx="0" cy="0" r="36" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
        {/* Cap */}
        <path d="M-9 -20 Q0 -28 9 -20 Z" fill="#1D4ED8" />
        <rect x="-10" y="-21" width="20" height="3" rx="1.5" fill="#0F172A" />
        {/* Head */}
        <circle cx="0" cy="-12" r="7" fill="#FDE68A" />
        {/* Body */}
        <rect x="-10" y="-4" width="20" height="26" rx="4" fill="#1D4ED8" />
        <line x1="0" y1="-3" x2="0" y2="10" stroke="#FFFFFF" strokeWidth="2" />

        {mode === "arms-horiz" && (
          <>
            <rect x="-32" y="-3" width="64" height="7" rx="3.5" fill="#1D4ED8" />
            <circle cx="-33" cy="0.5" r="3.5" fill="#FDE68A" />
            <circle cx="33" cy="0.5" r="3.5" fill="#FDE68A" />
          </>
        )}

        {mode === "arms-up" && (
          <>
            <rect x="-17" y="-29" width="7" height="28" rx="3.5" fill="#1D4ED8" />
            <rect x="10" y="-29" width="7" height="28" rx="3.5" fill="#1D4ED8" />
            <circle cx="-13.5" cy="-30" r="3.5" fill="#FDE68A" />
            <circle cx="13.5" cy="-30" r="3.5" fill="#FDE68A" />
          </>
        )}

        {mode === "baton-horiz" && (
          <>
            <line x1="-9" y1="0" x2="-22" y2="14" stroke="#1D4ED8" strokeWidth="6" strokeLinecap="round" />
            <line x1="-22" y1="14" x2="-31" y2="24" stroke="#EF4444" strokeWidth="5" strokeLinecap="round" />
            <path d="M-24 28 Q0 36 26 24" fill="none" stroke="#F87171" strokeWidth="2" strokeDasharray="4 3" />
          </>
        )}

        {mode === "baton-up" && (
          <>
            <line x1="11" y1="-1" x2="17" y2="-18" stroke="#1D4ED8" strokeWidth="6" strokeLinecap="round" />
            <line x1="17" y1="-18" x2="17" y2="-33" stroke="#EF4444" strokeWidth="5" strokeLinecap="round" />
            <circle cx="17" cy="-33" r="6" fill="none" stroke="#FCA5A5" strokeWidth="1.5" strokeDasharray="3 2" />
          </>
        )}
      </g>
    </svg>
  );
}

const SIGNALS: Array<{
  mode: "arms-horiz" | "arms-up" | "baton-horiz" | "baton-up";
  badge: string;
  titleMn: string;
  titleJa: string;
  parallel: string;
  facing: string;
  tip: string;
}> = [
  {
    mode: "arms-horiz",
    badge: "Өдөр · Гар дохио 1",
    titleMn: "Гараа хажуу тийш хэвтээ алдлах",
    titleJa: "腕を横に水平に上げる",
    parallel: "🟢 Ногоон гэрэл — цагдаагийн биеийн урд талтай зэрэгцээ (зүүн↔баруун гарын дагуу) явах хөдөлгөөн нэвтэрч болно.",
    facing: "🔴 Улаан гэрэл — цагдаагийн урд (нүүр) ба ар (нуруу) талаас өөдөөс нь ирэх хөдөлгөөн ЗААВАЛ зогсоно.",
    tip: "Гараа алдалсан шугам яг зам нээж буй сум шиг, харин цээж ба нуруу нь хаалт (хана) шиг гэж төсөөлөөрэй.",
  },
  {
    mode: "arms-up",
    badge: "Өдөр · Гар дохио 2",
    titleMn: "Гараа эгц дээш өргөх",
    titleJa: "腕を垂直に上げる",
    parallel: "🟡 Шар гэрэл — зэрэгцээ (зүүн↔баруун) явж байсан хөдөлгөөн зогсох ёстой (аюулгүй зогсож амжихгүй бол нэвтэрнэ).",
    facing: "🔴 Улаан гэрэл — цагдаагийн урд болон ар талаас ирж буй хөдөлгөөн хэвээрээ УЛААН (зогсоно).",
    tip: "Шалгалтын түгээмэл занга: «Босоо өргөсөн үед өөдөөс ирэх машин шар дохио» гэвэл БУРУУ (×)! Өөдөөс ирэх нь үргэлж УЛААН.",
  },
  {
    mode: "baton-horiz",
    badge: "Шөнө · Гэрэлт дохиур 1",
    titleMn: "Гэрэлт дохиурыг хажуу тийш (хэвтээ) даллах",
    titleJa: "灯火を横に振る",
    parallel: "🟢 Ногоон гэрэл — дохиур даллаж буй чиглэлтэй зэрэгцээ (зүүн↔баруун) явах хөдөлгөөн нэвтэрч болно.",
    facing: "🔴 Улаан гэрэл — цагдаагийн урд болон ар талаас өөдөөс нь ирэх хөдөлгөөн ЗААВАЛ зогсоно.",
    tip: "Хэвтээ даллах = Гараа хэвтээ алдлахтай яг ижил утгатай.",
  },
  {
    mode: "baton-up",
    badge: "Шөнө · Гэрэлт дохиур 2",
    titleMn: "Гэрэлт дохиурыг толгой дээрээ эгц өргөх",
    titleJa: "灯火を頭上に上げる",
    parallel: "🟡 Шар гэрэл — зэрэгцээ (зүүн↔баруун) чиглэлийн хөдөлгөөнд шар гэрэлтэй адил утгатай.",
    facing: "🔴 Улаан гэрэл — цагдаагийн урд болон ар талаас ирж буй хөдөлгөөнд хэвээрээ УЛААН.",
    tip: "Дээш өргөх = Гараа эгц дээш өргөхтэй яг ижил утгатай.",
  },
];

export default function PoliceSignalsGuidePage() {
  return (
    <div className="min-h-screen px-4 py-6 max-w-2xl mx-auto text-white pb-16">
      <Link href="/driving-test" className="font-mn text-white/60 text-sm font-bold hover:text-white">
        ← Жолооны тест рүү буцах
      </Link>

      <h1 className="font-mn text-2xl sm:text-3xl font-black mt-3">
        👮 Цагдаагийн гар ба гэрэлт дохио
      </h1>
      <p className="text-white/60 text-sm font-bold mb-5">
        警察官・交通巡視員の手信号と灯火信号 — Шалгалтад хамгийн их гардаг дүрэм
      </p>

      {/* 2 Golden Rules Banner */}
      <div className="rounded-3xl p-5 mb-5 bg-gradient-to-br from-sky-500/20 to-indigo-500/20 border border-sky-400/30">
        <div className="font-mn font-black text-base text-sky-300 mb-2">
          ⚡ 10 секундэд цээжлэх 2 Алтан дүрэм
        </div>
        <ul className="font-mn text-sm space-y-2 text-white/90">
          <li>
            <strong>1. Цагдаагийн урд (нүүр) ба ар (нуруу) талаас ирэх хөдөлгөөн:</strong> гар нь хэвтээ ч бай, дээш өргөсөн ч бай <strong>ҮРГЭЛЖ 🔴 УЛААН</strong> (зогсоно).
          </li>
          <li>
            <strong>2. Цагдаагийн биетэй зэрэгцээ (хажуу тийш зүүн↔баруун) явах хөдөлгөөн:</strong>
            <br />• Гар / дохиур <strong>хэвтээ</strong> бол → <strong>🟢 НОГООН</strong>
            <br />• Гар / дохиур <strong>эгц дээш</strong> бол → <strong>🟡 ШАР</strong>
          </li>
        </ul>
      </div>

      {/* Summary Matrix Table */}
      <div className="rounded-3xl bg-white/5 border border-white/10 overflow-hidden mb-6">
        <div className="font-mn px-4 py-3 bg-white/10 font-black text-sm">
          📊 Товч хүснэгт
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm font-mn">
            <thead>
              <tr className="border-b border-white/10 text-white/60 text-left">
                <th className="p-3">Цагдаагийн дохио</th>
                <th className="p-3">Зэрэгцээ (зүүн↔баруун)</th>
                <th className="p-3">Урд / ар талаас ирэх</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              <tr>
                <td className="p-3 font-bold">Гараа хэвтээ алдлах / дохиур хэвтээ даллах</td>
                <td className="p-3 font-black text-emerald-400">🟢 Ногоон</td>
                <td className="p-3 font-black text-rose-400">🔴 Улаан</td>
              </tr>
              <tr>
                <td className="p-3 font-bold">Гараа эгц дээш өргөх / дохиур дээш өргөх</td>
                <td className="p-3 font-black text-amber-300">🟡 Шар</td>
                <td className="p-3 font-black text-rose-400">🔴 Улаан</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 4 Detailed Visual Cards */}
      <div className="space-y-4 mb-6">
        {SIGNALS.map((s) => (
          <div key={s.mode} className="rounded-3xl p-5 bg-white/10 border border-white/10">
            <div className="text-xs font-extrabold uppercase tracking-wider text-sky-300 mb-1">
              {s.badge}
            </div>
            <h2 className="font-mn text-lg font-black">{s.titleMn}</h2>
            <div className="text-xs text-white/60 font-bold mb-3">{s.titleJa}</div>

            <div className="mb-3">
              <SignalDiagram mode={s.mode} />
            </div>

            <div className="font-mn text-sm space-y-1.5 text-white/90">
              <p>{s.parallel}</p>
              <p>{s.facing}</p>
            </div>
            <div className="font-mn mt-3 pt-2.5 border-t border-white/10 text-xs text-amber-200/90">
              💡 {s.tip}
            </div>
          </div>
        ))}
      </div>

      {/* Exam Traps & Japanese Terminology */}
      <div className="rounded-3xl p-5 bg-rose-500/15 border border-rose-400/30 mb-5">
        <h2 className="font-mn font-black text-base text-rose-300 mb-3">
          ⚠️ Шалгалтад хамгийн их унадаг 5 занга
        </h2>
        <ul className="font-mn text-sm space-y-2.5 text-white/90">
          <li>
            <strong>1. Гэрлэн дохио ба цагдаагийн дохио зөрвөл:</strong> Гэрлэн дохио ногоон байсан ч цагдаа зогс гэвэл <strong>ЗААВАЛ цагдаагийн дохиог дагана</strong> (цагдаа илүү тэргүүлэх хүчтэй).
          </li>
          <li>
            <strong>2. Замын хөдөлгөөний зохицуулагч (交通巡視員) vs Хамгаалагч (ガードマン):</strong>
            <br />• <strong>交通巡視員</strong> (цагдаагийн харьяа зохицуулагч)-ийн дохиог <strong>заавал дагана</strong>.
            <br />• Барилгын <strong>ガードマン</strong> (хувийн хамгаалагч) хуулийн дохио биш — гэрлэн дохио улаан байхад «яв» гэж дохисон ч <strong>улаан гэрэл давж болохгүй</strong>!
          </li>
          <li>
            <strong>3. Зогсох байрлал:</strong> Уулзварт цагдаа зогсож байвал цагдаагаас 1м зайд биш, <strong>уулзварын яг өмнө (зогсох шугам дээр)</strong> зогсоно. Харин уулзвар биш, гарцгүй газар бол <strong>цагдаагаас 1 метрийн наана</strong> зогсоно (2 метр биш!).
          </li>
          <li>
            <strong>4. Улаан дохиотой үед эргэж болохгүй:</strong> Цагдаагийн өөдөөс ирж буй улаан дохионы үед шулуун төдийгүй <strong>баруун, зүүн эргэх ч хориотой</strong>.
          </li>
          <li>
            <strong>5. Япон хэлний 2 чухал хэллэг бүү андуур:</strong>
            <br />• <code className="bg-white/10 px-1.5 py-0.5 rounded text-sky-300">からだの正面に平行する交通</code> = Цагдаагийн биеийн урд талтай <strong>зэрэгцээ</strong> (хажуу тийш зүүн↔баруун дагуу явах хөдөлгөөн)
            <br />• <code className="bg-white/10 px-1.5 py-0.5 rounded text-rose-300">からだの正面に対面する（交差する）交通</code> = Цагдаагийн <strong>өөдөөс нь</strong> (урд болон ар талаас тулж ирж буй хөдөлгөөн)
          </li>
        </ul>
      </div>

      <Link
        href="/driving-test"
        className="font-mn block w-full text-center rounded-2xl py-3.5 font-black bg-gradient-to-r from-orange-500 to-rose-500 active:scale-95 transition-transform"
      >
        ← Тест рүү буцаж дасгал хийх
      </Link>
    </div>
  );
}
