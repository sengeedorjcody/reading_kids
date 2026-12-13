import Link from "next/link";
import SakuranboPractice from "@/components/sakuranbo/SakuranboPractice";

export const metadata = {
  title: "Интоорын тооцоо | さくらんぼ計算",
  description:
    "20 дотор нэмэх, хасах үйлдлийг Сакуранбо (интоор) аргаар сурах интерактив дасгал.",
};

export default function SakuranboPage() {
  return (
    <div
      className="min-h-screen w-full px-3 sm:px-6 pt-4 pb-28"
      style={{
        background:
          "linear-gradient(160deg, #ffeef4 0%, #fff7ed 48%, #eff6ff 100%)",
      }}
    >
      <div className="max-w-2xl mx-auto mb-3 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/90 hover:bg-white text-slate-700 text-sm font-bold shadow-sm border border-rose-200/80 transition-colors"
        >
          <span>←</span>
          <span>Нүүр</span>
        </Link>
      </div>

      <SakuranboPractice initialLocale="mn" initialMode="addition" />
    </div>
  );
}
