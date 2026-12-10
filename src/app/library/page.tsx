import Link from "next/link";
import { LIBRARY_BOOKS } from "@/data/libraryBooks";

export const metadata = {
  title: "Library · Номын сан",
};

export default function LibraryPage() {
  return (
    <div
      className="min-h-screen pb-28 text-white"
      style={{
        background:
          "linear-gradient(160deg, #1a1a2e 0%, #16213e 45%, #0f3460 100%)",
      }}
    >
      {/* Header */}
      <div className="max-w-4xl mx-auto px-4 pt-6 pb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="w-10 h-10 rounded-2xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-lg font-bold transition active:scale-95"
            aria-label="Home"
          >
            ←
          </Link>
          <div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight flex items-center gap-2">
              <span>📚</span>
              <span>Library</span>
              <span className="text-sm font-bold text-amber-300/90">
                Номын сан
              </span>
            </h1>
            <p className="text-xs md:text-sm text-white/60">
              Зурагт номуудыг эх хэлбэрээр нь уншиж, текст дээр дарж сонсоорой
            </p>
          </div>
        </div>
      </div>

      {/* Bookshelf Grid */}
      <div className="max-w-4xl mx-auto px-4 mt-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {LIBRARY_BOOKS.map((book) => (
            <Link
              key={book.id}
              href={`/library/${book.id}`}
              className="group rounded-3xl overflow-hidden bg-white/8 hover:bg-white/12 border border-white/12 hover:border-amber-400/50 shadow-xl transition-all duration-200 hover:-translate-y-1 flex flex-col"
            >
              {/* Cover Image */}
              <div className="relative aspect-square bg-white overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={book.coverImage}
                  alt={book.title}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
                <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-slate-950/75 backdrop-blur-sm text-[11px] font-extrabold text-amber-300 border border-white/15">
                  📖 {book.pages.length} хуудас
                </div>
              </div>

              {/* Book Details */}
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="text-xl font-black text-white">
                      {book.title}
                    </h2>
                    <span className="text-xs font-bold text-amber-300">
                      {book.titleMn}
                    </span>
                  </div>
                  <p className="text-xs text-white/55 mt-0.5">{book.author}</p>
                  <p className="text-xs text-white/75 mt-2.5 leading-relaxed">
                    {book.descriptionMn}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  <span className="text-[11px] font-bold text-emerald-300 flex items-center gap-1">
                    <span>🔊</span>
                    <span>Дуутай · Хурд тохируулгатай</span>
                  </span>
                  <span className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 text-xs font-black shadow group-hover:brightness-110 transition">
                    Унших →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
