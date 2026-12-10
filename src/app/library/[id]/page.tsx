import { notFound } from "next/navigation";
import LibraryBookReader from "@/components/library/LibraryBookReader";
import { getLibraryBook, LIBRARY_BOOKS } from "@/data/libraryBooks";

export function generateStaticParams() {
  return LIBRARY_BOOKS.map((book) => ({ id: book.id }));
}

export default function LibraryBookPage({
  params,
}: {
  params: { id: string };
}) {
  const book = getLibraryBook(params.id);
  if (!book) notFound();

  return <LibraryBookReader book={book} />;
}
