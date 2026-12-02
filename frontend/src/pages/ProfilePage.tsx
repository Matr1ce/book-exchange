import { Link } from "react-router-dom";
import { BookOpen, Inbox, Send, User as UserIcon } from "lucide-react";
import { getErrorMessage, getImageUrl } from "../api/client";
import { useProfile } from "../features/profile/useProfile";
import { ProfileEditForm } from "../features/profile/ProfileEditForm";
import { useAuth } from "../hooks/useAuth";

export function ProfilePage() {
  const { syncUser } = useAuth();
  const { data: profile, isLoading, isError, error } = useProfile();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="h-40 animate-pulse rounded-3xl bg-sand/60" />
        <div className="h-80 animate-pulse rounded-3xl bg-sand/60" />
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-800">
        {getErrorMessage(error, "Не вдалося завантажити профіль")}
      </div>
    );
  }

  const avatarSrc = getImageUrl(profile.avatarUrl);

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <section className="flex flex-col justify-between gap-6 rounded-3xl border border-sand bg-ivory p-6 sm:flex-row sm:items-center sm:p-8">
        <div className="flex items-center gap-4">
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt={profile.name}
              className="h-16 w-16 rounded-full border border-sand object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-forest/10 text-forest">
              <UserIcon className="h-8 w-8" />
            </div>
          )}

          <div>
            <span className="inline-block rounded-full bg-paper px-2.5 py-0.5 text-xs font-semibold text-forest ring-1 ring-sand">
              {profile.role}
            </span>
            <h1 className="mt-1 font-serif text-2xl font-bold text-ink sm:text-3xl">
              {profile.name}
            </h1>
            <p className="text-sm text-stone-500">{profile.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="rounded-2xl border border-sand bg-paper px-4 py-3 text-center">
            <p className="text-2xl font-bold text-forest">
              {profile.booksCount}
            </p>
            <p className="text-xs font-medium text-stone-500">Книг на полиці</p>
          </div>
          <Link
            to="/me/books"
            className="inline-flex items-center gap-2 rounded-full bg-forest px-4 py-2.5 text-sm font-semibold text-ivory hover:bg-forest-hover"
          >
            <BookOpen className="h-4 w-4" />
            <span>Мої книги</span>
          </Link>
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="rounded-3xl border border-sand bg-ivory p-6 sm:p-8">
          <h2 className="mb-5 font-serif text-xl font-bold text-ink">
            Редагування профілю
          </h2>
          <ProfileEditForm
            profile={{
              id: profile.id,
              name: profile.name,
              email: profile.email,
              role: profile.role,
              avatarUrl: profile.avatarUrl,
            }}
            onUpdated={(updatedUser) => syncUser(updatedUser)}
          />
        </section>

        <div className="space-y-6">
          <section className="rounded-3xl border border-sand bg-ivory p-6">
            <div className="mb-4 flex items-center gap-2">
              <Inbox className="h-5 w-5 text-forest" />
              <h2 className="font-serif text-lg font-bold text-ink">
                Вхідні запити ({profile.receivedExchanges.length})
              </h2>
            </div>

            {profile.receivedExchanges.length === 0 ? (
              <p className="text-sm text-stone-500">
                Вхідних запитів на обмін поки немає.
              </p>
            ) : (
              <ul className="space-y-3">
                {profile.receivedExchanges.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-2xl border border-sand bg-paper p-3.5 text-sm"
                  >
                    <p className="font-semibold text-ink">
                      Запит на книгу #{item.bookId} від користувача #
                      {item.requesterId}
                    </p>
                    <p className="mt-1 text-xs text-stone-500">
                      Запропоновано книг: {item.offeredBooks.length}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-3xl border border-sand bg-ivory p-6">
            <div className="mb-4 flex items-center gap-2">
              <Send className="h-5 w-5 text-terracotta" />
              <h2 className="font-serif text-lg font-bold text-ink">
                Надіслані запити ({profile.sentExchanges.length})
              </h2>
            </div>

            {profile.sentExchanges.length === 0 ? (
              <p className="text-sm text-stone-500">
                Ви ще не надсилали запитів на обмін.
              </p>
            ) : (
              <ul className="space-y-3">
                {profile.sentExchanges.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-2xl border border-sand bg-paper p-3.5 text-sm"
                  >
                    <p className="font-semibold text-ink">
                      Книга #{item.bookId}
                    </p>
                    <p className="mt-1 text-xs text-stone-500">
                      Запропоновано книг: {item.offeredBooks.length}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
