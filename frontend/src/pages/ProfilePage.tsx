import React from "react";
import { Link } from "react-router-dom";
import { BookOpen, Inbox, Send, User as UserIcon } from "lucide-react";
import { useProfile } from "../hooks/useProfile";
import { useAuth } from "../context/AuthContext";
import { getImageUrl } from "../lib/api";
import { ProfileEditForm } from "../components/profile/ProfileEditForm";

export const ProfilePage: React.FC = () => {
  const { updateUserState } = useAuth();
  const { data: profile, isLoading, isError } = useProfile();

  if (isLoading) {
    return <div className="h-96 animate-pulse rounded-2xl bg-sand/60" />;
  }

  if (isError || !profile) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-800">
        Не вдалося завантажити профіль.
      </div>
    );
  }

  const avatarSrc = getImageUrl(profile.avatarUrl);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <section className="rounded-3xl border border-sand bg-ivory p-7 lg:col-span-5">
        <div className="mb-6 flex items-center gap-4 border-b border-sand pb-6">
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt={profile.name}
              className="h-16 w-16 rounded-2xl object-cover ring-2 ring-sand"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-forest text-ivory">
              <UserIcon className="h-8 w-8" />
            </div>
          )}

          <div className="min-w-0">
            <h1 className="truncate font-serif text-xl font-bold text-ink">
              {profile.name}
            </h1>
            <p className="truncate text-sm text-stone-500">{profile.email}</p>
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-paper px-3 py-0.5 text-xs font-semibold text-forest ring-1 ring-sand">
              <BookOpen className="h-3.5 w-3.5" />
              <span>Книг на полиці: {profile.booksCount}</span>
            </div>
          </div>
        </div>

        <ProfileEditForm
          key={`${profile.id}-${profile.name}-${profile.email}-${profile.avatarUrl ?? ""}`}
          profile={profile}
          onUpdated={updateUserState}
        />
      </section>

      <section className="space-y-6 lg:col-span-7">
        <div className="rounded-3xl border border-sand bg-ivory p-7">
          <div className="mb-4 flex items-center gap-2.5">
            <Inbox className="h-5 w-5 text-terracotta" />
            <h2 className="font-serif text-lg font-bold text-ink">
              Вхідні запити на обмін ({profile.receivedExchanges.length})
            </h2>
          </div>

          {profile.receivedExchanges.length === 0 ? (
            <p className="text-sm text-stone-500">
              Поки що ніхто не надсилав запитів на ваші книги.
            </p>
          ) : (
            <div className="space-y-3">
              {profile.receivedExchanges.map((req) => (
                <div
                  key={req.id}
                  className="rounded-2xl border border-sand bg-paper/70 p-4 text-sm"
                >
                  <p className="font-semibold text-ink">
                    Запит на книгу{" "}
                    <Link
                      to={`/books/${req.bookId}`}
                      className="font-serif text-forest hover:underline"
                    >
                      «{req.book?.name}»
                    </Link>
                  </p>
                  <p className="mt-1 text-stone-600">
                    Від:{" "}
                    <strong className="text-ink">{req.requester?.name}</strong>{" "}
                    ({req.requester?.email})
                  </p>
                  {req.offeredBooks.length > 0 && (
                    <div className="mt-2 border-t border-sand/80 pt-2 text-xs text-stone-600">
                      <span className="font-semibold text-terracotta">
                        Пропонує на обмін:{" "}
                      </span>
                      {req.offeredBooks
                        .map((b) => `${b.name} (${b.author})`)
                        .join(", ")}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-sand bg-ivory p-7">
          <div className="mb-4 flex items-center gap-2.5">
            <Send className="h-5 w-5 text-forest" />
            <h2 className="font-serif text-lg font-bold text-ink">
              Мої надіслані запити ({profile.sentExchanges.length})
            </h2>
          </div>

          {profile.sentExchanges.length === 0 ? (
            <p className="text-sm text-stone-500">
              Ви ще не надсилали запитів на обмін.
            </p>
          ) : (
            <div className="space-y-3">
              {profile.sentExchanges.map((req) => (
                <div
                  key={req.id}
                  className="rounded-2xl border border-sand bg-paper/70 p-4 text-sm"
                >
                  <p className="font-semibold text-ink">
                    Книга:{" "}
                    <Link
                      to={`/books/${req.bookId}`}
                      className="font-serif text-forest hover:underline"
                    >
                      «{req.book?.name}»
                    </Link>
                  </p>
                  <p className="mt-1 text-stone-600">
                    Власник:{" "}
                    <strong className="text-ink">{req.owner?.name}</strong> (
                    {req.owner?.email})
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
