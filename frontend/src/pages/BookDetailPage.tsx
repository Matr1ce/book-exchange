import React, { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Mail,
  Repeat,
  Trash2,
  User as UserIcon,
  ExternalLink,
  CheckCircle2,
} from "lucide-react";
import { useBook, useDeleteBook, useRequestExchange } from "../hooks/useBooks";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage, getImageUrl } from "../lib/api";
import type { ExchangeResponse } from "../types";

export const BookDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin } = useAuth();

  const { data: book, isLoading, isError } = useBook(id);
  const deleteBook = useDeleteBook();
  const requestExchange = useRequestExchange();

  const [exchangeSuccess, setExchangeSuccess] =
    useState<ExchangeResponse | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  if (isLoading) {
    return <div className="h-96 animate-pulse rounded-3xl bg-sand/60" />;
  }

  if (isError || !book) {
    return (
      <div className="rounded-2xl border border-sand bg-ivory p-10 text-center">
        <p className="font-serif text-xl font-bold text-ink">
          Книгу не знайдено
        </p>
        <Link
          to="/books"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-forest hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Повернутися до каталогу
        </Link>
      </div>
    );
  }

  const photoSrc = getImageUrl(book.photo);
  const isOwner = user?.id === book.userId;
  const canDelete = isOwner || isAdmin;

  const handleRequestExchange = async () => {
    setActionError(null);
    setExchangeSuccess(null);
    try {
      const res = await requestExchange.mutateAsync(book.id);
      setExchangeSuccess(res);
    } catch (err) {
      setActionError(
        getErrorMessage(err, "Не вдалося надіслати запит на обмін"),
      );
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Видалити книгу "${book.name}"?`)) return;
    setActionError(null);
    try {
      await deleteBook.mutateAsync(book.id);
      navigate("/books");
    } catch (err) {
      setActionError(getErrorMessage(err, "Не вдалося видалити книгу"));
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/books"
        className="inline-flex items-center gap-2 text-sm font-medium text-stone-500 transition-colors hover:text-forest"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Повернутися до каталогу</span>
      </Link>

      <div className="overflow-hidden rounded-3xl border border-sand bg-ivory md:grid md:grid-cols-12">
        <div className="flex items-center justify-center bg-[#ECE5D8] p-6 md:col-span-5">
          {photoSrc ? (
            <img
              src={photoSrc}
              alt={book.name}
              className="max-h-96 w-full rounded-xl object-cover shadow-lg"
            />
          ) : (
            <div className="flex h-80 w-full flex-col items-center justify-center rounded-xl bg-forest text-ivory">
              <BookOpen className="mb-3 h-12 w-12 opacity-80" />
              <span className="px-4 text-center font-serif text-base">
                {book.name}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between p-7 sm:p-9 md:col-span-7">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-forest/10 px-3 py-1 text-xs font-semibold text-forest">
                Доступна для обміну
              </span>
              {isOwner && (
                <span className="rounded-full bg-terracotta/15 px-3 py-1 text-xs font-semibold text-terracotta">
                  Ваше видання
                </span>
              )}
            </div>

            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-terracotta">
              {book.author}
            </p>
            <h1 className="mt-1.5 font-serif text-3xl font-bold leading-tight text-ink">
              {book.name}
            </h1>

            <div className="mt-6 space-y-2.5 rounded-2xl border border-sand bg-paper/70 p-4 text-sm text-stone-700">
              <div className="flex items-center gap-2.5">
                <UserIcon className="h-4 w-4 text-stone-400" />
                <span>
                  Власник:{" "}
                  <strong className="text-ink">{book.owner?.name}</strong>
                </span>
              </div>
              {book.owner?.email && (
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-stone-400" />
                  <span>{book.owner.email}</span>
                </div>
              )}
            </div>

            {actionError && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                {actionError}
              </div>
            )}

            {exchangeSuccess && (
              <div className="mt-4 rounded-2xl border border-forest/25 bg-forest/5 p-4 text-sm text-forest">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
                  <div>
                    <p className="font-semibold">{exchangeSuccess.message}</p>
                    <p className="mt-1 text-xs text-stone-600">
                      Власнику надіслано ваші контакти та список ваших книг для
                      обміну.
                    </p>
                    {exchangeSuccess.previewUrl && (
                      <a
                        href={exchangeSuccess.previewUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-terracotta underline hover:text-terracotta-hover"
                      >
                        <span>
                          Відкрити надісланий email (Ethereal Preview)
                        </span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-sand pt-5">
            {!isAuthenticated ? (
              <Link
                to="/login"
                state={{ from: `/books/${book.id}` }}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-semibold text-ivory transition-colors hover:bg-forest-hover"
              >
                <Repeat className="h-4 w-4" />
                <span>Увійдіть, щоб запросити обмін</span>
              </Link>
            ) : isOwner ? (
              <div className="flex-1 rounded-full border border-sand bg-paper px-4 py-3 text-center text-sm text-stone-500">
                Не можна надіслати запит на обмін власної книги
              </div>
            ) : (
              <button
                type="button"
                onClick={handleRequestExchange}
                disabled={requestExchange.isPending || Boolean(exchangeSuccess)}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-terracotta px-5 py-3 text-sm font-semibold text-ivory transition-colors hover:bg-terracotta-hover disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Repeat className="h-4 w-4" />
                <span>
                  {requestExchange.isPending
                    ? "Надсилання email..."
                    : exchangeSuccess
                      ? "Запит надіслано"
                      : "Запросити обмін"}
                </span>
              </button>
            )}

            {canDelete && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleteBook.isPending}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-60"
              >
                <Trash2 className="h-4 w-4" />
                <span>Видалити</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
