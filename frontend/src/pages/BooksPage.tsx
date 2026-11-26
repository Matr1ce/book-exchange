import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Plus,
} from "lucide-react";
import { useBooks, useDeleteBook } from "../hooks/useBooks";
import { BookCard } from "../components/books/BookCard";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../lib/api";

type SortOption =
  | "name:asc"
  | "name:desc"
  | "author:asc"
  | "author:desc"
  | "createdAt:desc";

const getPaginationItems = (
  current: number,
  total: number,
): Array<number | "ellipsis"> => {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: Array<number | "ellipsis"> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push("ellipsis");
  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }
  if (end < total - 1) pages.push("ellipsis");
  pages.push(total);

  return pages;
};

export const BooksPage: React.FC = () => {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortOption, setSortOption] = useState<SortOption>("name:asc");
  const [page, setPage] = useState(1);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const [sortBy, order] = sortOption.split(":") as [
    "name" | "author" | "createdAt",
    "asc" | "desc",
  ];

  const { data, isLoading, isError, isPlaceholderData } = useBooks({
    search: debouncedSearch || undefined,
    sortBy,
    order,
    page,
    limit: 6,
  });

  const deleteBook = useDeleteBook();

  const handleDelete = async (id: number) => {
    if (!window.confirm("Видалити цю книгу?")) return;
    setActionError(null);
    setDeletingId(id);
    try {
      const wasLastItemOnPage = data?.items.length === 1 && page > 1;
      await deleteBook.mutateAsync(id);
      if (wasLastItemOnPage) {
        setPage((p) => Math.max(1, p - 1));
      }
    } catch (err) {
      setActionError(getErrorMessage(err, "Не вдалося видалити книгу"));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-forest px-7 py-10 text-ivory sm:px-12 sm:py-12">
        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full border border-ivory/20 bg-ivory/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E6D5B8]">
              Жива бібліотека читачів
            </span>
            <h1 className="mt-4 font-serif text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Знайдіть наступну улюблену книгу — обміняйтеся своєю
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-stone-300 sm:text-base">
              Досліджуйте колекції інших учасників, шукайте за назвою чи автором
              та надсилайте пропозицію обміну в один клік.
            </p>
          </div>

          <Link
            to={isAuthenticated ? "/me/books" : "/register"}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-terracotta px-5 py-3 text-sm font-semibold text-ivory transition-colors hover:bg-terracotta-hover"
          >
            <Plus className="h-4 w-4" />
            <span>
              {isAuthenticated ? "Додати свою книгу" : "Почати обмін"}
            </span>
          </Link>
        </div>

        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full border border-ivory/10" />
        <div className="pointer-events-none absolute -bottom-16 right-16 h-40 w-40 rounded-full border border-ivory/10" />
      </section>

      <div className="flex flex-col gap-3 rounded-2xl border border-sand bg-ivory p-3.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            aria-label="Пошук книг"
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              setPage(1);
            }}
            placeholder="Пошук за назвою книги або автором..."
            className="w-full rounded-xl border border-sand bg-paper/60 py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-stone-400 outline-none transition-colors focus:border-forest focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-2">
          <ArrowUpDown className="h-4 w-4 shrink-0 text-stone-400" />
          <select
            aria-label="Сортування книг"
            value={sortOption}
            onChange={(e) => {
              setSortOption(e.target.value as SortOption);
              setPage(1);
            }}
            className="w-full cursor-pointer rounded-xl border border-sand bg-paper/60 px-3.5 py-2.5 text-sm font-medium text-stone-700 outline-none focus:border-forest sm:w-auto"
          >
            <option value="name:asc">Назва: А → Я</option>
            <option value="name:desc">Назва: Я → А</option>
            <option value="author:asc">Автор: А → Я</option>
            <option value="author:desc">Автор: Я → А</option>
            <option value="createdAt:desc">Спочатку нові</option>
          </select>
        </div>
      </div>

      {actionError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {actionError}
        </div>
      )}

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-96 animate-pulse rounded-2xl bg-sand/60"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-800">
          Не вдалося завантажити список книг. Перевірте підключення до сервера.
        </div>
      ) : !data || data.items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-sand bg-ivory py-16 text-center">
          <BookOpen className="mb-3 h-10 w-10 text-stone-300" />
          <p className="font-serif text-lg font-semibold text-ink">
            Книг не знайдено
          </p>
          <p className="mt-1 text-sm text-stone-500">
            Спробуйте змінити пошуковий запит.
          </p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between border-b border-sand pb-3 text-xs font-medium uppercase tracking-wider text-stone-500">
            <span>Усього в каталозі: {data.total}</span>
            <span>
              Сторінка {data.page} із {data.totalPages}
            </span>
          </div>

          <div
            className={`grid gap-6 transition-opacity sm:grid-cols-2 lg:grid-cols-3 ${
              isPlaceholderData ? "opacity-60" : "opacity-100"
            }`}
          >
            {data.items.map((book) => {
              const canDelete = isAdmin || book.userId === user?.id;
              return (
                <BookCard
                  key={book.id}
                  book={book}
                  canDelete={canDelete}
                  isDeleting={deletingId === book.id}
                  onDelete={handleDelete}
                />
              );
            })}
          </div>

          {data.totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
              <button
                type="button"
                onClick={() => setPage(Math.max(1, data.page - 1))}
                disabled={data.page <= 1}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-sand bg-ivory px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-sand/50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Назад</span>
              </button>

              {getPaginationItems(data.page, data.totalPages).map(
                (item, idx) =>
                  item === "ellipsis" ? (
                    <span
                      key={`ellipsis-${idx}`}
                      className="px-2 text-sm text-stone-400"
                    >
                      …
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setPage(item)}
                      className={`h-9 min-w-9 cursor-pointer rounded-full px-2 text-sm font-semibold transition-colors ${
                        item === data.page
                          ? "bg-forest text-ivory"
                          : "border border-sand bg-ivory text-stone-700 hover:bg-sand/50"
                      }`}
                    >
                      {item}
                    </button>
                  ),
              )}

              <button
                type="button"
                onClick={() =>
                  setPage(Math.min(data.totalPages, data.page + 1))
                }
                disabled={data.page >= data.totalPages}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-sand bg-ivory px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-sand/50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span>Далі</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
