import React from "react";
import { Link } from "react-router-dom";
import { BookOpen, Trash2, Pencil, ArrowUpRight } from "lucide-react";
import type { Book } from "../../types";
import { getImageUrl } from "../../lib/api";

interface BookCardProps {
  book: Book;
  canEdit?: boolean;
  canDelete?: boolean;
  isDeleting?: boolean;
  onEdit?: (book: Book) => void;
  onDelete?: (id: number) => void;
}

export const BookCard: React.FC<BookCardProps> = ({
  book,
  canEdit = false,
  canDelete = false,
  isDeleting = false,
  onEdit,
  onDelete,
}) => {
  const photoSrc = getImageUrl(book.photo);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-sand bg-ivory transition-all duration-300 hover:-translate-y-1 hover:border-stone-300 hover:shadow-[0_14px_30px_-14px_rgba(28,25,23,0.18)]">
      <Link
        to={`/books/${book.id}`}
        className="relative block h-60 w-full overflow-hidden bg-[#ECE5D8] p-4"
      >
        {photoSrc ? (
          <img
            src={photoSrc}
            alt={book.name}
            className="h-full w-full rounded-lg object-cover shadow-md transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center rounded-lg border border-forest/15 bg-forest text-ivory/90 shadow-inner">
            <BookOpen className="mb-2 h-9 w-9 opacity-80" />
            <span className="max-w-[80%] text-center font-serif text-sm font-medium line-clamp-2">
              {book.name}
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-terracotta">
          {book.author}
        </p>

        <Link
          to={`/books/${book.id}`}
          className="mt-1.5 transition-colors hover:text-forest"
        >
          <h3 className="line-clamp-2 font-serif text-xl font-bold leading-snug text-ink">
            {book.name}
          </h3>
        </Link>

        <div className="mt-auto flex items-center justify-between border-t border-sand/80 pt-4 text-xs">
          <div className="min-w-0 pr-2">
            <span className="block text-[10px] uppercase tracking-wider text-stone-400">
              Власник
            </span>
            <span className="block truncate font-medium text-stone-700">
              {book.owner?.name || "Читач"}
            </span>
          </div>

          <div className="flex items-center gap-1">
            {canEdit && onEdit && (
              <button
                onClick={() => onEdit(book)}
                className="cursor-pointer rounded-lg p-2 text-stone-400 transition-colors hover:bg-sand/60 hover:text-forest"
                title="Редагувати"
              >
                <Pencil className="h-4 w-4" />
              </button>
            )}

            {canDelete && onDelete && (
              <button
                onClick={() => onDelete(book.id)}
                disabled={isDeleting}
                className="cursor-pointer rounded-lg p-2 text-stone-400 transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                title="Видалити книгу"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}

            <Link
              to={`/books/${book.id}`}
              className="inline-flex items-center gap-1 rounded-full bg-paper px-3 py-1.5 text-xs font-semibold text-forest ring-1 ring-sand transition-colors hover:bg-forest hover:text-ivory hover:ring-forest"
            >
              <span>Деталі</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
};
