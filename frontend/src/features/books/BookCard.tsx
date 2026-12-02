import { Link } from "react-router-dom";
import { BookOpen, Pencil, Trash2, User as UserIcon } from "lucide-react";
import { getImageUrl } from "../../api/client";
import type { Book } from "../../types";
import { Button } from "../../components/ui/Button";

interface BookCardProps {
  book: Book;
  canEdit?: boolean;
  canDelete?: boolean;
  isDeleting?: boolean;
  onEdit?: (book: Book) => void;
  onDelete?: (id: number) => void;
}

export function BookCard({
  book,
  canEdit = false,
  canDelete = false,
  isDeleting = false,
  onEdit,
  onDelete,
}: BookCardProps) {
  const photoUrl = getImageUrl(book.photo);

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-sand bg-ivory transition-shadow hover:shadow-md">
      <div>
        <Link
          to={`/books/${book.id}`}
          className="block overflow-hidden bg-paper"
        >
          <div className="aspect-4/3 w-full overflow-hidden">
            {photoUrl ? (
              <img
                src={photoUrl}
                alt={book.name}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-stone-400">
                <BookOpen className="h-9 w-9" />
                <span className="text-xs font-medium">Без обкладинки</span>
              </div>
            )}
          </div>
        </Link>

        <div className="space-y-2 p-5">
          <Link to={`/books/${book.id}`}>
            <h2 className="line-clamp-1 font-serif text-xl font-bold text-ink transition-colors hover:text-forest">
              {book.name}
            </h2>
          </Link>
          <p className="line-clamp-1 text-sm font-medium text-stone-600">
            {book.author}
          </p>

          {book.owner && (
            <div className="flex items-center gap-1.5 pt-1 text-xs text-stone-500">
              <UserIcon className="h-3.5 w-3.5 shrink-0 text-stone-400" />
              <span className="truncate">{book.owner.name}</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-sand/80 px-5 py-3.5">
        <Link
          to={`/books/${book.id}`}
          className="text-sm font-semibold text-forest transition-colors hover:text-forest-hover"
        >
          Деталі →
        </Link>

        {(canEdit || canDelete) && (
          <div className="flex items-center gap-2">
            {canEdit && onEdit && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => onEdit(book)}
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Редагувати</span>
              </Button>
            )}
            {canDelete && onDelete && (
              <Button
                type="button"
                variant="danger"
                size="sm"
                disabled={isDeleting}
                onClick={() => onDelete(book.id)}
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{isDeleting ? "..." : "Видалити"}</span>
              </Button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
