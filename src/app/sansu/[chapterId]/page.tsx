import { notFound } from "next/navigation";
import { getChapterById, SANSU_CHAPTERS } from "@/data/sansuChapters";
import ChapterWorkspace from "@/components/sansu/ChapterWorkspace";

export function generateStaticParams() {
  return SANSU_CHAPTERS.map((chapter) => ({ chapterId: chapter.id }));
}

export function generateMetadata({
  params,
}: {
  params: { chapterId: string };
}) {
  const chapter = getChapterById(params.chapterId);
  if (!chapter) return { title: "算数 | Бодлого" };
  return {
    title: `${chapter.number}. ${chapter.titleJa} | ${chapter.titleMn}`,
    description: chapter.goalMn,
  };
}

export default function SansuChapterPage({
  params,
}: {
  params: { chapterId: string };
}) {
  const chapter = getChapterById(params.chapterId);
  if (!chapter) notFound();

  return <ChapterWorkspace chapter={chapter} />;
}
