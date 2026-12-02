import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  ExternalLink,
  Repeat,
  User as UserIcon,
} from "lucide-react";
import { getErrorMessage, getImageUrl } from "../api/client";
import { useBook } from "../features/books/useBooks";
import { useRequestExchange } from "../features/exchanges/useExchange";
import { useAuth } from "../hooks/useAuth";
import type { ExchangeResponse } from "../types";
import { Button } from "../components/ui/Button";

export function BookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated } = useAuth();
  const { data: book, isLoading, isError } = useBook(id);
  const requestExchange = useRequestExchange();

  const [exchangeSuccess, setExchangeSuccess] =
    useState<ExchangeResponse | null>(null);
  const [exchangeError, setExchangeError] = useState<string | null>(null);

  const isOwner = Boolean(user && book && user.id === book.userId);

  const handleRequestExchange = async () => {
    if (!book) return;
    setExchangeError(null);
    try {
      const response = await requestExchange.mutateAsync(book.id);
      setExchangeSuccess(response);
    } catch (err) {
      setExchangeError(
        getErrorMessage(err, "Не вдалося надіслати запит на обмін"),
      );
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="h-8 w-36 animate-pulse rounded-full bg-sand/60" />
        <div className="grid gap-8 rounded-3xl border border-sand bg-ivory p-6 md:grid-cols-2 md:p-8">
          <div className="aspect-4/3 animate-pulse rounded-2xl bg-sand/60" />
          <div className="space-y-4">
            <div className="h-8 w-3/4 animate-pulse rounded-xl bg-sand/60" />
            <div className="h-5 w-1/2 animate-pulse rounded-xl bg-sand/60" />
            <div className="h-24 animate-pulse rounded-2xl bg-sand/60" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !book) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-red-200 bg-red-50 p-8 text-center">
        <p className="font-serif text-xl font-bold text-red-900">
          Книгу не знайдено
        </p>
        <p className="mt-2 text-sm text-red-700">
          Можливо, її було видалено або посилання недійсне.
        </p>
        <Link
          to="/books"
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-ivory hover:bg-forest-hover"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Повернутися до каталогу</span>
        </Link>
      </div>
    );
  }

  const photoUrl = getImageUrl(book.photo);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/books"
        className="inline-flex items-center gap-2 text-sm font-semibold text-stone-600 transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Назад до каталогу</span>
      </Link>

      <div className="grid gap-8 rounded-3xl border border-sand bg-ivory p-6 shadow-xs md:grid-cols-2 md:p-8">
        <div className="overflow-hidden rounded-2xl border border-sand bg-paper">
          <div className="aspect-4/3 w-full">
            {photoUrl ? (
              <img
                src={photoUrl}
                alt={book.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-stone-400">
                <BookOpen className="h-12 w-12" />
                <span className="text-sm font-medium">Зображення відсутнє</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <span className="inline-block rounded-full bg-paper px-3 py-1 text-xs font-semibold uppercase tracking-wider text-forest ring-1 ring-sand">
              Доступна для обміну
            </span>

            <h1 className="font-serif text-3xl font-bold leading-tight text-ink">
              {book.name}
            </h1>
            <p className="text-lg font-medium text-stone-600">{book.author}</p>

            {book.owner && (
              <div className="flex items-center gap-3 rounded-2xl border border-sand bg-paper p-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-forest/10 text-forest">
                  <UserIcon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                    Власник книги
                  </p>
                  <p className="text-sm font-semibold text-ink">
                    {book.owner.name}
                  </p>
                  <p className="text-xs text-stone-500">{book.owner.email}</p>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3 border-t border-sand pt-5">
            {exchangeError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                {exchangeError}
              </div>
            )}

            {exchangeSuccess && (
              <div className="space-y-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                <p className="font-semibold">
                  {exchangeSuccess.message ||
                    "Запит на обмін надіслано власнику книги!"}
                </p>
                {exchangeSuccess.previewUrl && (
                  <a
                    href={exchangeSuccess.previewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-forest underline hover:text-forest-hover"
                  >
                    <span>Відкрити лист у Ethereal Preview</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            )}

            {!isAuthenticated ? (
              <div className="space-y-3">
                <p className="text-sm text-stone-600">
                  Увійдіть в акаунт, щоб запропонувати обмін власникові книги.
                </p>
                <Link
                  to="/login"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-semibold text-ivory hover:bg-forest-hover"
                >
                  <span>Увійти для обміну</span>
                </Link>
              </div>
            ) : isOwner ? (
              <div className="rounded-xl border border-sand bg-paper px-4 py-3 text-sm text-stone-600">
                Це ваша книга — запит на обмін власного видання не потрібен.
              </div>
            ) : (
              <Button
                type="button"
                variant="accent"
                size="lg"
                className="w-full"
                disabled={requestExchange.isPending || Boolean(exchangeSuccess)}
                onClick={handleRequestExchange}
              >
                <Repeat className="h-4 w-4" />
                <span>
                  {requestExchange.isPending
                    ? "Надсилання запиту..."
                    : exchangeSuccess
                      ? "Запит надіслано"
                      : "Запросити обмін"}
                </span>
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
