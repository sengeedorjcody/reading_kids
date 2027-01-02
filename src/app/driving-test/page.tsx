"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSpeech } from "@/hooks/useSpeech";
import { ITEMS, QUESTIONS, isNewItem, itemLabel, type DrivingQuestion } from "@/data/drivingTest";
import { getExamDefinition } from "@/data/drivingExamSets";
import { HAZARD } from "@/data/driving/hazard";
import { TEXT_SIZE_CLASSES, TEXT_SIZES, useLangPrefs } from "@/hooks/useLangPrefs";
import QuitDialog, { useBackGuard } from "@/components/QuitDialog";
import { LoaderOverlay } from "@/components/NavigationLoader";
import QuestionImage from "@/components/QuestionImage";

const MOCK_SIZE = 50;
const PASS_RATE = 0.9;
const WRONG_KEY = "drivingTestWrongIds.v2"; // v2: item ids changed (stage 2 → 100+n)

// Curated real-exam set ("Шалгалт 1") matching the 19 remembered exam topics in order.
const SHALGALT_1_IDS: readonly string[] = [
  "520-1",  // 1. Зорчигч буух үед арын машинд анхаарах ёсгүй (×)
  "508-48", // 2. Цаг агаар, замын нөхцөлд тохирсон хурд
  "2-13",   // 3. Цагаан дэвсгэр дээр цэнхэр зүүн сум (左折可)
  "401-20", // 4. Явган хүн рүү ус, шавар цацсан жолоочийн хариуцлага
  "114-7",  // 5. Осол нөгөө тал гаргасан ч цагдаад мэдэгдэх үүрэг
  "516-20", // 6. Хурдны зам дээр унасан ачааг өөрөө бууж авах аюултай
  "520-2",  // 7. Хурдны замын гадаргуу сайн тул ачсан ачаандаа санаа зовохгүй байж болно (×)
  "520-3",  // 8. Машин эвдэрсэн бол ослын гэрэл эсвэл ослын гурвалжин аль нэг нь хангалттай (×)
  "402-81", // 9. Шөнийн цагаар хөдөлгөөн бага ч хурдаа хасах
  "108-23", // 10. Дугуй хагарсан үед тоормосыг тасалдуулан гишгэж зогсох
  "520-4",  // 11. Ядарсан үед анхааралтай явдаг тул осол бага байдаг (×)
  "301-27", // 12. Шар гэрэл анивчих үед анхаарч нэвтэрнэ
  "520-5",  // 13. Хүүхдийн суудлыг зөв хэрэглэх нь гэмтлээс гадна жолоо булаахаас сэргийлнэ (○)
  "520-6",  // 14. Улаан гэрлэн дохио дээр зогсох шугамыг давахгүй зогсоно (○)
  "501-12", // 15. Улаан гэрэл + баруун ногоон сум (бүх тээврийн хэрэгсэл биш)
  "520-7",  // 16. Мушгиа зам/эргэлтэд өөдөөс машингүй, үзэгдэх орчин сайн бол хурдаа хасахгүй байж болно (×)
  "7-28",   // 17. Мотоциклийн урд тоормосыг дангаар нь барихгүй
  "503-15", // 18. Мотоциклийн тэнцвэр ба зөв суух байрлал
  "520-8",  // 19. 2.3м улаан хүрээтэй өргөн хязгаарлах дугуй тэмдэг (最大幅 2.3m) (×)
  "520-9",  // 20. Хүчтэй газар хөдлөлт, цунамигаас хорогдох байр руу автомашинаар дүрвэх (○)
];

// Full 50-question real-exam set ("Шалгалт 2"): Shalgalt 1 (19) + 31 highest-frequency exam topics.
const SHALGALT_2_IDS: readonly string[] = [
  ...SHALGALT_1_IDS,
  "111-6",  // 20. Уулзвар/эргэлтээс 5м дотор зогсоол хориотой
  "111-5",  // 21. Автобусны буудлаас 10м дотор
  "202-1",  // 22. Гараашийн орц гарцаас 3м дотор
  "111-16", // 23. Галын гидрантаас 5м дотор
  "111-18", // 24. Баруун талд 3.5м сул зай
  "111-21", // 25. 0.75м хажуугийн зурвас
  "11-6",   // 26. Өгсүүр оройд гүйцэж түрүүлэх хориотой
  "11-13",  // 27. Явган хүний гарцын өмнөх 30м
  "11-2",   // 28. Давхар гүйцэж түрүүлэх (мопед онцгой)
  "2-28",   // 29. Цагдаагийн дохио гэрлэн дохионоос давуу
  "2-10",   // 30. Улаан анивчих дохионд бүрэн зогсоно
  "508-26", // 31. Шар зүүн сум зөвхөн трамвай
  "515-76", // 32. Бага ч гэсэн архи уусны дараа жолоодох хориотой
  "518-2",  // 33. Согтуу хүнээр жолоодуулах/хамт суух хориотой
  "303-10", // 34. Гар утсаар ярихдаа аюулгүй газарт зогсоно
  "13-1",   // 35. Эрх түр хассан үед жолоодвол үнэмлэхгүй жолоодлого
  "117-5",  // 36. Хурдны замын доод хурд ба онцгой нөхцөл
  "513-20", // 37. Хурдны замд буцаж эргэх/ухрах хориотой
  "402-77", // 38. Хурдны замд дугуйн даралт ба standing wave
  "502-18", // 39. Сургуулийн автобусны хажуугаар удаашруулна
  "201-5",  // 40. Хөтөч нохой / цагаан таягтай хүн — зогсох буюу удаашрах
  "402-26", // 41. Явган хүний зам хөндлөн гарахын өмнө бүрэн зогсоно
  "302-37", // 42. Яаралтай машинд уулзвараас гадна зүүн талд шахан зам тавина
  "512-71", // 43. Баруун эргэхдээ эсрэг чиглэлийн шулуун ба зүүн эргэгчид зам тавина
  "519-7",  // 44. 止まれ (Зогс) тэмдэг
  "519-4",  // 45. Түр ба удаан зогсох хориотой тэмдэг
  "519-2",  // 46. Орох хориотой тэмдэг
  "519-5",  // 47. Доод хурд 30 тэмдэг
  "519-11", // 48. Урд талд гол зам тэмдэглэгээ
  "519-23", // 49. Явган зорчигчийн зурвас (хоёр үргэлжилсэн шугам)
  "519-14", // 50. Хамгийн их өндөр 3.3м тэмдэг
];

type Mode = "mock" | "item" | "wrong";
type Screen = "menu" | "quiz" | "result";

// Circle shown next to a topic. Specials and mock sets have no 項目 number (num 0).
function itemBadge(it: { id: number; num: number }): string {
  if (it.num > 0) return String(it.num);
  if (isNewItem(it.id)) return String(it.id % 100);
  if (it.id >= 400) return `本${it.id % 100}`;
  if (it.id >= 300) return `仮${it.id % 100}`;
  if (it.id === 203) return "🏍";
  return "★";
}

// How likely a topic is to matter for the 外免切替 test: 1 = core, 2 = useful, 3 = low.
function itemPriority(id: number): 1 | 2 | 3 {
  if (id === 203) return 3; // motorcycles
  if (id >= 500 && id < 600) return 2; // additional PDF practice sets
  if (id >= 104 && id <= 117) return 2; // stage-2 driving-school topics
  if (id >= 301 && id <= 303) return 2; // 仮免 mock (easier, overlaps items 1–14)
  return 1; // items 1–14, 201/202, 本免 mock
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function loadWrong(): string[] {
  try {
    const raw = localStorage.getItem(WRONG_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function saveWrong(ids: string[]) {
  try {
    localStorage.setItem(WRONG_KEY, JSON.stringify(ids));
  } catch {
    /* storage unavailable — progress just isn't remembered */
  }
}

function fmtTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function DrivingTestPage() {
  const [screen, setScreen] = useState<Screen>("menu");
  const [mode, setMode] = useState<Mode>("mock");
  const [questions, setQuestions] = useState<DrivingQuestion[]>([]);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const { showJa, setShowJa, showRomaji, setShowRomaji, showMn, setShowMn, showEn, setShowEn, showImage, setShowImage, textSize, stepTextSize } = useLangPrefs();
  const ts = TEXT_SIZE_CLASSES[textSize];
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const startedAt = useRef(0);
  const [quitOpen, setQuitOpen] = useState(false);
  const [startingTest, setStartingTest] = useState(false);
  const startTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { speak, stop } = useSpeech();

  useEffect(() => {
    return () => {
      if (startTimerRef.current) clearTimeout(startTimerRef.current);
    };
  }, []);

  useEffect(() => {
    setWrongIds(loadWrong());
  }, []);

  useEffect(() => {
    if (screen !== "quiz") return;
    const t = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAt.current) / 1000));
    }, 1000);
    return () => clearInterval(t);
  }, [screen]);

  useBackGuard(screen === "quiz", () => setQuitOpen(true));
  useEffect(() => {
    if (screen !== "quiz") setQuitOpen(false);
  }, [screen]);

  const itemCounts = useMemo(() => {
    const m = new Map<number, number>();
    for (const q of QUESTIONS) m.set(q.item, (m.get(q.item) ?? 0) + 1);
    return m;
  }, []);

  function start(m: Mode, qs: DrivingQuestion[]) {
    if (qs.length === 0 || startingTest) return;
    setStartingTest(true);
    const firstImg = qs[0]?.image;
    let done = false;
    const enter = () => {
      if (done) return;
      done = true;
      if (startTimerRef.current) {
        clearTimeout(startTimerRef.current);
        startTimerRef.current = null;
      }
      setMode(m);
      setQuestions(qs);
      setIdx(0);
      setAnswers({});
      setElapsed(0);
      startedAt.current = Date.now();
      setStartingTest(false);
      setScreen("quiz");
    };
    if (firstImg && typeof window !== "undefined") {
      const img = new window.Image();
      img.onload = enter;
      img.onerror = enter;
      img.src = firstImg;
      startTimerRef.current = setTimeout(enter, 450);
    } else {
      startTimerRef.current = setTimeout(enter, 220);
    }
  }

  function startMock() {
    start("mock", shuffle(QUESTIONS).slice(0, MOCK_SIZE));
  }
  function startItem(item: number) {
    start("item", QUESTIONS.filter((q) => q.item === item));
  }
  function startWrong() {
    const set = new Set(wrongIds);
    start("wrong", shuffle(QUESTIONS.filter((q) => set.has(q.id))));
  }
  function startShalgalt1() {
    const byId = new Map(QUESTIONS.map((q) => [q.id, q]));
    const qs = SHALGALT_1_IDS.map((id) => byId.get(id)).filter((q): q is DrivingQuestion => Boolean(q));
    start("item", qs);
  }
  function startShalgalt2() {
    const byId = new Map(QUESTIONS.map((q) => [q.id, q]));
    const qs = SHALGALT_2_IDS.map((id) => byId.get(id)).filter((q): q is DrivingQuestion => Boolean(q));
    start("item", qs);
  }
  function startHonmenSet(no: number) {
    const def = getExamDefinition("honmen", no);
    const qs = def.entries
      .filter((e): e is Extract<typeof e, { kind: "regular" }> => e.kind === "regular")
      .map((e) => e.question);
    start("item", qs);
  }

  function finish(finalAnswers: Record<string, boolean>) {
    stop();
    const set = new Set(wrongIds);
    for (const q of questions) {
      if (!(q.id in finalAnswers)) continue;
      if (finalAnswers[q.id] === q.answer) set.delete(q.id);
      else set.add(q.id);
    }
    const next = Array.from(set);
    setWrongIds(next);
    saveWrong(next);
    setScreen("result");
  }

  const q = questions[idx];
  const answered = q ? q.id in answers : false;
  const instant = mode !== "mock";
  const showFeedback = answered && instant;

  function choose(value: boolean) {
    // Mock mode has no instant feedback, so an earlier answer can still be changed.
    if (!q || (answered && instant)) return;
    const next = { ...answers, [q.id]: value };
    setAnswers(next);
    if (!instant) goNext(next);
  }

  function goNext(current = answers) {
    stop();
    if (idx + 1 >= questions.length) finish(current);
    else setIdx(idx + 1);
  }

  // Move between questions without answering (arrows / swipe / buttons).
  function goPrev() {
    if (idx <= 0) return;
    stop();
    setIdx(idx - 1);
  }
  function skipNext() {
    if (idx + 1 >= questions.length) return;
    stop();
    setIdx(idx + 1);
  }

  const wheelLockRef = useRef(0);

  useEffect(() => {
    if (screen !== "quiz" || quitOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key;
      const kc = e.keyCode;
      if (
        k === "ArrowRight" || k === "Right" || k === "ArrowDown" || k === "Down" ||
        k === "PageDown" || k === "ChannelDown" || k === "MediaTrackNext" ||
        kc === 39 || kc === 40 || kc === 34
      ) {
        e.preventDefault();
        goNext();
      } else if (
        k === "ArrowLeft" || k === "Left" || k === "ArrowUp" || k === "Up" ||
        k === "PageUp" || k === "ChannelUp" || k === "MediaTrackPrevious" ||
        kc === 37 || kc === 38 || kc === 33
      ) {
        e.preventDefault();
        goPrev();
      } else if ((k === "Enter" || k === " ") && showFeedback) {
        e.preventDefault();
        goNext();
      }
    };
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 20 || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      // Don't hijack scroll if pointer is inside an inner scrollable container that can still scroll
      let el = e.target as HTMLElement | null;
      while (el && el !== document.body) {
        if (el.scrollHeight > el.clientHeight + 2) {
          const style = window.getComputedStyle(el);
          if (style.overflowY === "auto" || style.overflowY === "scroll") {
            const atTop = el.scrollTop <= 0;
            const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
            if ((e.deltaY > 0 && !atBottom) || (e.deltaY < 0 && !atTop)) return;
          }
        }
        el = el.parentElement;
      }
      const now = Date.now();
      if (now - wheelLockRef.current < 350) return;
      wheelLockRef.current = now;
      e.preventDefault();
      if (e.deltaY > 0) goNext();
      else goPrev();
    };
    window.addEventListener("keydown", onKey, { capture: true });
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      window.removeEventListener("keydown", onKey, { capture: true });
      window.removeEventListener("wheel", onWheel);
    };
  });

  const touchStart = useRef<{ x: number; y: number } | null>(null);
  function onTouchStart(e: React.TouchEvent) {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  }
  function onTouchEnd(e: React.TouchEvent) {
    const s = touchStart.current;
    touchStart.current = null;
    if (!s) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - s.x;
    const dy = t.clientY - s.y;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return; // not a clear horizontal swipe
    if (dx < 0) skipNext();
    else goPrev();
  }

  // ── Menu ────────────────────────────────────────────────────────────
  if (screen === "menu") {
    return (
      <div className="min-h-screen px-4 py-6 max-w-xl mx-auto text-white">
        {startingTest && <LoaderOverlay message="Шалгалт бэлдэж байна..." />}
        <Link href="/" className="text-white/60 text-sm font-bold">← Буцах</Link>
        <h1 className="text-2xl font-black mt-3">🚗 運転免許 学科試験</h1>
        <p className="text-white/60 text-sm font-bold mb-5">
          外免切替 (гадаад үнэмлэх солих) шалгалтын бэлтгэл · ○× асуулт
        </p>

        <button
          onClick={startMock}
          className="w-full text-left rounded-3xl p-5 mb-3 bg-gradient-to-r from-orange-500 to-rose-500 active:scale-[0.98] transition-transform"
        >
          <div className="font-black text-lg">📝 Mock test</div>
          <div className="font-mn text-white/90 text-sm font-bold">
            {Math.min(MOCK_SIZE, QUESTIONS.length)} санамсаргүй асуулт · {Math.round(PASS_RATE * 100)}% зөв бол тэнцнэ
          </div>
        </button>

        <div className="grid grid-cols-2 gap-2.5 mb-3">
          <button
            onClick={startShalgalt1}
            className="text-left rounded-3xl p-4 bg-gradient-to-r from-fuchsia-500 to-purple-600 active:scale-[0.98] transition-transform"
          >
            <div className="font-mn font-black text-base">🎯 Шалгалт 1</div>
            <div className="font-mn text-white/90 text-xs font-bold mt-0.5">
              Бодит түүвэр · {SHALGALT_1_IDS.length} асуулт
            </div>
          </button>
          <button
            onClick={startShalgalt2}
            className="text-left rounded-3xl p-4 bg-gradient-to-r from-violet-500 to-indigo-600 active:scale-[0.98] transition-transform"
          >
            <div className="font-mn font-black text-base">🎯 Шалгалт 2</div>
            <div className="font-mn text-white/90 text-xs font-bold mt-0.5">
              Бүрэн багц · {SHALGALT_2_IDS.length} асуулт
            </div>
          </button>
          <button
            onClick={() => startHonmenSet(6)}
            className="text-left rounded-3xl p-4 bg-gradient-to-r from-cyan-500 to-blue-600 active:scale-[0.98] transition-transform"
          >
            <div className="font-mn font-black text-base">🎯 Шалгалт 3</div>
            <div className="font-mn text-white/90 text-xs font-bold mt-0.5">
              Honmen 6 · 90 асуулт
            </div>
          </button>
          <button
            onClick={() => startHonmenSet(7)}
            className="text-left rounded-3xl p-4 bg-gradient-to-r from-teal-500 to-emerald-600 active:scale-[0.98] transition-transform"
          >
            <div className="font-mn font-black text-base">🎯 Шалгалт 4</div>
            <div className="font-mn text-white/90 text-xs font-bold mt-0.5">
              Honmen 7 · 90 асуулт
            </div>
          </button>
        </div>

        <Link
          href="/driving-test-new"
          className="block w-full text-left rounded-3xl p-5 mb-3 bg-gradient-to-r from-sky-500 to-blue-600 active:scale-[0.98] transition-transform"
        >
          <div className="font-black text-lg">📋 Karimen · Honmen Exam (Шинэ формат)</div>
          <div className="font-mn text-white/90 text-sm font-bold">
            Karimen 1–16 (50 асуулт · 30 мин) · Honmen 1–16 (95 асуулт · 50 мин)
          </div>
        </Link>

        <Link
          href="/driving-test/hazard"
          className="block w-full text-left rounded-3xl p-5 mb-3 bg-gradient-to-r from-amber-500 to-orange-600 active:scale-[0.98] transition-transform"
        >
          <div className="font-black text-lg">⚠️ 危険予測</div>
          <div className="font-mn text-white/90 text-sm font-bold">Зурагтай аюул таамаглах асуулт · {HAZARD.length} асуулт</div>
        </Link>

        <Link
          href="/driving-test/practical"
          className="block w-full text-left rounded-3xl p-5 mb-3 bg-gradient-to-r from-emerald-500 to-teal-600 active:scale-[0.98] transition-transform"
        >
          <div className="font-black text-lg">🚘 Дром · Практик шалгалт</div>
          <div className="font-mn text-white/90 text-sm font-bold">
            技能確認 — 止まれ, толгой эргүүлж шалгах, S-муруй, кранк, шалгагчийн үгс
          </div>
        </Link>

        <Link
          href="/driving-test/police-signals"
          className="block w-full text-left rounded-3xl p-5 mb-3 bg-gradient-to-r from-indigo-500 to-blue-600 active:scale-[0.98] transition-transform"
        >
          <div className="font-black text-lg">👮 Цагдаагийн гар ба гэрэлт дохио</div>
          <div className="font-mn text-white/90 text-sm font-bold">
            警察官の手信号・灯火信号 — зурагтай дэлгэрэнгүй тайлбар ба шалгалтын занганууд
          </div>
        </Link>

        <Link
          href="/driving-test/course"
          className="block w-full text-left rounded-3xl p-5 mb-3 bg-white/10 active:scale-[0.98] transition-transform"
        >
          <div className="font-black text-lg">🚙 技能確認コース</div>
          <div className="font-mn text-white/70 text-sm font-bold">Жолоодлогын дадлагын 3 маршрут</div>
        </Link>
        <button
          onClick={startWrong}
          disabled={wrongIds.length === 0}
          className="w-full text-left rounded-3xl p-5 mb-5 bg-white/10 disabled:opacity-40 active:scale-[0.98] transition-transform"
        >
          <div className="font-mn font-black text-lg">🔁 Алдсан асуултууд</div>
          <div className="font-mn text-white/70 text-sm font-bold">
            {wrongIds.length > 0 ? `${wrongIds.length} асуулт давтах` : "Одоогоор алдсан асуулт алга"}
          </div>
        </button>

        <h2 className="font-mn font-black text-white/80 mb-2">Сэдвээр бодох</h2>
        <p className="font-mn text-white/50 text-xs font-bold mb-3">
          <span className="text-green-500">●</span> Шинэ · <span className="text-amber-400">●</span> Чухал · <span className="text-white">●</span> Хэрэгтэй · <span className="text-slate-500">●</span> Бага хамааралтай
        </p>
        {(["new", 1, 2] as const).map((group) => {
          const items = ITEMS.filter(
            (it) => itemCounts.has(it.id) && (group === "new" ? isNewItem(it.id) : it.stage === group && !isNewItem(it.id))
          );
          if (items.length === 0) return null;
          return (
            <div key={group} className="mb-4">
              <h3 className="font-mn text-white/50 text-xs font-black mb-1.5">
                {group === "new" ? (
                  <span className="text-green-400">Шинээр нэмэгдсэн тест</span>
                ) : (
                  <>
                    第{group}段階 · {group}-р шат · Stage {group}
                    <span className="font-bold text-white/30">
                      {group === 1 ? " — суурь мэдлэг, Basics" : " — гүнзгийрүүлсэн мэдлэг, Advanced"}
                    </span>
                  </>
                )}
              </h3>
              <div className="grid gap-2">
                {items.map((it) => (
                  <button
                    key={it.id}
                    onClick={() => startItem(it.id)}
                    className={`flex items-center gap-3 text-left rounded-2xl p-4 active:scale-[0.98] transition-all ${
                      { 1: "bg-white/10", 2: "bg-white/10", 3: "bg-white/10" }[itemPriority(it.id)]
                    }`}
                  >
                    <span className={`w-9 h-9 rounded-full font-black flex items-center justify-center shrink-0 ${
                      isNewItem(it.id)
                        ? "bg-green-500 text-white"
                        : { 1: "bg-amber-400 text-slate-900", 2: "bg-white text-slate-800", 3: "bg-slate-500 text-white/80" }[itemPriority(it.id)]
                    }`}>
                      {itemBadge(it)}
                    </span>
                    <span className="flex-1">
                      <span className="block font-black">
                        {it.ja}
                        {isNewItem(it.id) && (
                          <span className="font-mn ml-2 align-middle rounded-full bg-green-500 px-2 py-0.5 text-[10px] text-white">Шинэ</span>
                        )}
                      </span>
                      <span className="font-mn block text-white/60 text-xs font-bold">{it.mn}</span>
                      <span className="block text-white/40 text-xs font-bold">{it.en}</span>
                    </span>
                    <span className="font-mn text-white/60 text-sm font-bold">{itemCounts.get(it.id)} асуулт</span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
        <p className="font-mn text-white/40 text-xs font-bold mt-5">
          Нийт {QUESTIONS.length} асуулт нэмэгдсэн. Дараагийн хуудсуудыг нэмсээр байна.
        </p>
      </div>
    );
  }

  // ── Result ──────────────────────────────────────────────────────────
  if (screen === "result") {
    const total = questions.length;
    const correct = questions.filter((x) => answers[x.id] === x.answer).length;
    const pct = total ? correct / total : 0;
    const passed = pct >= PASS_RATE;
    const wrong = questions.filter((x) => answers[x.id] !== x.answer);
    return (
      <div className="min-h-screen px-4 py-6 max-w-xl mx-auto text-white">
        {startingTest && <LoaderOverlay message="Шалгалт бэлдэж байна..." />}
        <div className="text-center mb-5">
          <div className="text-5xl mb-2">{passed ? "🎉" : "💪"}</div>
          <div className="text-4xl font-black">{correct} / {total}</div>
          <div className="font-mn text-white/70 font-bold">
            {Math.round(pct * 100)}% · {passed ? "Тэнцлээ!" : `Тэнцэхийн тулд ${Math.round(PASS_RATE * 100)}% хэрэгтэй`}
          </div>
          <div className="text-white/40 text-xs font-bold mt-1">⏱ {fmtTime(elapsed)}</div>
        </div>

        <div className="flex gap-2 mb-5">
          <button
            onClick={() => setScreen("menu")}
            className="font-mn flex-1 rounded-2xl py-3 font-black bg-white/10 active:scale-95 transition-transform"
          >
            Цэс
          </button>
          <button
            onClick={() => (mode === "mock" ? startMock() : mode === "wrong" ? startWrong() : start(mode, shuffle(questions)))}
            className="font-mn flex-1 rounded-2xl py-3 font-black bg-gradient-to-r from-orange-500 to-rose-500 active:scale-95 transition-transform"
          >
            Дахин бодох
          </button>
        </div>

        {wrong.length > 0 && (
          <>
            <h2 className="font-mn font-black mb-2">Алдсан асуултууд ({wrong.length})</h2>
            <div className="grid gap-3 mb-5">
              {wrong.map((w) => (
                <div key={w.id} className="rounded-2xl bg-white text-slate-800 p-4">
                  <div className="text-xs font-black text-slate-400 mb-1">
                    {itemLabel(w.item)} · {w.no}問
                  </div>
                  <p className="font-bold leading-relaxed">{w.ja}</p>
                  {showRomaji && w.romaji && <p className="text-sm text-sky-700 mt-1 leading-relaxed">{w.romaji}</p>}
                  <p className="font-mn text-sm text-slate-500 mt-1">{w.mn}</p>
                  <p className="text-sm text-slate-400 mt-1">{w.en}</p>
                  <p className="font-mn mt-2 text-sm font-black">
                    Зөв хариулт: <span className={w.answer ? "text-green-600" : "text-red-600"}>{w.answer ? "○" : "×"}</span>
                    {w.id in answers && (
                      <span className="text-slate-400 font-bold"> · Таны хариулт: {answers[w.id] ? "○" : "×"}</span>
                    )}
                  </p>
                  {w.explainJa && (
                    <p className="mt-2 text-sm bg-amber-50 rounded-xl p-3">
                      {w.explainJa}
                      {showRomaji && w.explainRomaji && <span className="block text-sky-700 mt-1">{w.explainRomaji}</span>}
                      {w.explainMn && <span className="font-mn block text-slate-500 mt-1">{w.explainMn}</span>}
                      {w.explainEn && <span className="block text-slate-400 mt-1">{w.explainEn}</span>}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    );
  }

  // ── Quiz ────────────────────────────────────────────────────────────
  const isCorrect = answered && answers[q.id] === q.answer;
  return (
    <div
      className="h-[100dvh] overflow-hidden flex flex-col px-3.5 py-2.5 lg:px-6 lg:py-4 max-w-xl lg:max-w-6xl mx-auto text-white"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {quitOpen && (
        <QuitDialog
          onContinue={() => setQuitOpen(false)}
          onQuit={() => {
            stop();
            setQuitOpen(false);
            setScreen("menu");
          }}
          onRestart={() => {
            stop();
            setQuitOpen(false);
            start(mode, mode === "mock" ? shuffle(QUESTIONS).slice(0, MOCK_SIZE) : questions);
          }}
        />
      )}
      <div className="flex items-center justify-between gap-2 mb-2 shrink-0 flex-wrap">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              stop();
              setScreen("menu");
            }}
            className="font-mn text-white/85 hover:text-white text-sm sm:text-base font-extrabold whitespace-nowrap"
          >
            ✕ Гарах
          </button>
          <span className="text-white/85 text-sm sm:text-base font-extrabold whitespace-nowrap">
            {idx + 1} / {questions.length} · ⏱ {fmtTime(elapsed)}
          </span>
        </div>
        <div className="flex gap-1 items-center flex-wrap">
          <button
            onClick={() => stepTextSize(-1)}
            disabled={textSize === TEXT_SIZES[0]}
            aria-label="Үсэг жижигрүүлэх"
            className="text-xs font-black px-2 py-1 rounded-full bg-white/10 text-white/80 disabled:opacity-30 active:scale-95"
          >
            A-
          </button>
          <button
            onClick={() => stepTextSize(1)}
            disabled={textSize === TEXT_SIZES[TEXT_SIZES.length - 1]}
            aria-label="Үсэг томруулах"
            className="text-xs font-black px-2 py-1 rounded-full bg-white/10 text-white/80 disabled:opacity-30 active:scale-95 mr-1"
          >
            A+
          </button>
          <button
            onClick={() => setShowJa((v) => !v)}
            className={`text-xs font-black px-2.5 py-1 rounded-full ${showJa ? "bg-white text-slate-800" : "bg-white/10 text-white/70"}`}
          >
            JP
          </button>
          <button
            onClick={() => setShowRomaji((v) => !v)}
            className={`text-xs font-black px-2.5 py-1 rounded-full ${showRomaji ? "bg-white text-slate-800" : "bg-white/10 text-white/70"}`}
          >
            Romaji
          </button>
          <button
            onClick={() => setShowMn((v) => !v)}
            className={`text-xs font-black px-2.5 py-1 rounded-full ${showMn ? "bg-white text-slate-800" : "bg-white/10 text-white/70"}`}
          >
            MN
          </button>
          <button
            onClick={() => setShowEn((v) => !v)}
            className={`text-xs font-black px-2.5 py-1 rounded-full ${showEn ? "bg-white text-slate-800" : "bg-white/10 text-white/70"}`}
          >
            EN
          </button>
          <button
            onClick={() => setShowImage((v) => !v)}
            aria-label="Зураг харах эсэх"
            className={`text-xs font-black px-2.5 py-1 rounded-full ${showImage ? "bg-white text-slate-800" : "bg-white/10 text-white/70"}`}
          >
            🖼
          </button>
        </div>
      </div>
      <div className="h-1.5 rounded-full bg-white/10 mb-2.5 lg:mb-3 overflow-hidden shrink-0">
        <div
          className="h-full bg-gradient-to-r from-orange-400 to-rose-500 transition-all"
          style={{ width: `${((idx + (answered ? 1 : 0)) / questions.length) * 100}%` }}
        />
      </div>

      <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-12 lg:gap-5">
        {/* Left column on large screens: full-fit question illustration (always shown for figure questions) */}
        {q.image && (showImage || q.requiresImage) && (
          <div className="hidden lg:flex lg:col-span-7 lg:min-h-0 items-start justify-center overflow-hidden">
            <QuestionImage
              src={q.image}
              className="!mb-0 !bg-transparent rounded-3xl shadow-2xl max-h-full flex items-start justify-center"
              imgClassName="max-h-[calc(100dvh-5.5rem)] w-auto max-w-full object-contain rounded-3xl"
            />
          </div>
        )}

        {/* Right column on large screens (single column on mobile) */}
        <div
          className={`flex-1 min-h-0 flex flex-col ${
            q.image && (showImage || q.requiresImage) ? "lg:col-span-5" : "lg:col-span-12 lg:max-w-2xl lg:mx-auto lg:w-full"
          }`}
        >
          <div className="mb-2.5 flex gap-2 shrink-0">
            <button
              onClick={goPrev}
              disabled={idx === 0}
              aria-label="Өмнөх асуулт"
              className="font-mn rounded-2xl px-4 py-2.5 font-extrabold text-sm bg-white/10 disabled:opacity-30 active:scale-95 transition-transform"
            >
              ← Өмнөх
            </button>
            <button
              onClick={() => goNext()}
              className={`font-mn flex-1 rounded-2xl py-2.5 font-extrabold text-sm active:scale-95 transition-transform ${
                showFeedback || idx + 1 >= questions.length
                  ? "bg-gradient-to-r from-orange-500 to-rose-500"
                  : "bg-white/10"
              }`}
            >
              {idx + 1 >= questions.length ? "Дүн харах" : "Дараагийн →"}
            </button>
          </div>

          <div className="text-white px-1 py-1.5 flex-1 min-h-0 flex flex-col overflow-y-auto">
            <div className="flex items-center justify-between mb-2 shrink-0">
              <span className="text-xs font-black text-white/50">{itemLabel(q.item)} · {q.no}問</span>
              <button
                onClick={() => speak(q.ja)}
                aria-label="Унших"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 active:scale-90 transition-transform"
              >
                🔊
              </button>
            </div>
            {q.image && (showImage || q.requiresImage) && (
              <div
                className={`lg:hidden mb-3 shrink-0 ${
                  /\/(signal|mark|diag|compare)-/.test(q.image)
                    ? "max-w-[260px] mx-auto"
                    : q.image.endsWith(".svg")
                    ? "max-w-[155px] mx-auto bg-white/95 p-2 rounded-2xl"
                    : "w-full"
                }`}
              >
                <QuestionImage
                  src={q.image}
                  className="!bg-transparent !mb-0"
                  imgClassName="max-h-48 object-contain rounded-2xl"
                />
              </div>
            )}
            {q.image && !showImage && !q.requiresImage && (
              <button
                type="button"
                onClick={() => setShowImage(true)}
                className="font-mn self-start mb-2.5 px-3 py-1 rounded-full bg-white/10 hover:bg-white/15 text-xs font-bold text-white/75"
              >
                🖼 Зураг харах
              </button>
            )}
            {showJa && <p className={`${ts.ja} font-bold text-white leading-snug`}>{q.ja}</p>}
            {showRomaji && q.romaji && <p className={`${ts.sub} text-sky-300 mt-1.5 leading-snug font-medium`}>{q.romaji}</p>}
            {showMn && <p className={`font-mn ${ts.sub} font-bold text-white/95 mt-2 leading-snug`}>{q.mn}</p>}
            {showEn && <p className={`${ts.sub} text-white/70 mt-1.5 leading-snug`}>{q.en}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3 mt-3 shrink-0">
            {([true, false] as const).map((v) => {
              const picked = answered && answers[q.id] === v;
              let cls = v
                ? "bg-[#E5E7EB] hover:bg-[#D8DCE3] border-slate-400 text-[#2563EB]"
                : "bg-[#E5E7EB] hover:bg-[#D8DCE3] border-slate-400 text-[#DC2626]";
              if (showFeedback) {
                if (v === q.answer) cls = "bg-green-500 border-green-400 text-white";
                else if (picked) cls = "bg-red-500 border-red-400 text-white";
                else cls = "bg-white/15 border-white/10 text-white/40";
              } else if (picked) {
                cls = v
                  ? "bg-blue-100 border-blue-500 text-[#2563EB] ring-2 ring-blue-400"
                  : "bg-red-100 border-red-500 text-[#DC2626] ring-2 ring-red-400";
              }
              return (
                <button
                  key={String(v)}
                  onClick={() => choose(v)}
                  disabled={answered && instant}
                  className={`rounded-2xl border py-4 sm:py-5 text-3xl sm:text-4xl font-bold active:scale-[0.98] transition-all ${cls}`}
                >
                  {v ? "O" : "X"}
                </button>
              );
            })}
          </div>

          {showFeedback && (
            <>
              <div className="mt-4 lg:mt-3 rounded-2xl bg-white/10 p-4 lg:p-3 lg:overflow-y-auto lg:min-h-0">
                <div className={`font-black mb-1 ${isCorrect ? "text-green-300" : "text-red-300"}`}>
                  {isCorrect ? "✅ Зөв!" : `❌ Буруу — зөв хариулт ${q.answer ? "○" : "×"}`}
                </div>
                {q.explainJa ? (
                  <p className={`${ts.explain} leading-relaxed`}>
                    {showJa && q.explainJa}
                    {showRomaji && q.explainRomaji && <span className="block text-sky-200 mt-1">{q.explainRomaji}</span>}
                    {showMn && q.explainMn && <span className="font-mn block text-white/60 mt-1">{q.explainMn}</span>}
                    {showEn && q.explainEn && <span className="block text-white/50 mt-1">{q.explainEn}</span>}
                  </p>
                ) : (
                  <p className={`${ts.explain} text-white/50`}>Энэ асуултад тусгай тайлбар байхгүй.</p>
                )}
              </div>
              <button
                onClick={() => goNext()}
                className="font-mn lg:hidden mt-3 w-full rounded-2xl py-3.5 font-black bg-gradient-to-r from-orange-500 to-rose-500 active:scale-95 transition-transform"
              >
                {idx + 1 >= questions.length ? "Дүн харах" : "Дараагийн →"}
              </button>
            </>
          )}
        </div>
      </div>

    </div>
  );
}
