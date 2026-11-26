import React, { useState } from "react";
import { Plus, BookOpen } from "lucide-react";
import {
  useMyBooks,
  useCreateBook,
  useUpdateBook,
  useDeleteBook,
  type SaveBookInput,
} from "../hooks/useBooks";
import { BookCard } from "../components/books/BookCard";
import { BookFormModal } from "../components/books/BookFormModal";
import { getErrorMessage } from "../lib/api";
import type { Book } from "../types";

export const MyBooksPage: React.FC = () => {
  const { data: books = [], isLoading, isError } = useMyBooks();
  const createBook = useCreateBook();
  const updateBook = useUpdateBook();
  const deleteBook = useDeleteBook();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [pageError, setPageError] = useState<string | null>(null);

  const openCreateModal = () => {
    setEditingBook(null);
    setModalError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (book: Book) => {
    setEditingBook(book);
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleSave = async (input: SaveBookInput) => {
    setModalError(null);
    try {
      if (editingBook) {
        await updateBook.mutateAsync({ id: editingBook.id, input });
      } else {
        await createBook.mutateAsync(input);
      }
      setIsModalOpen(false);
      setEditingBook(null);
    } catch (err) {
      setModalError(getErrorMessage(err, "Не вдалося зберегти книгу"));
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Ви впевнені, що хочете видалити цю книгу?")) return;
    setPageError(null);
    setDeletingId(id);
    try {
      await deleteBook.mutateAsync(id);
    } catch (err) {
      setPageError(getErrorMessage(err, "Не вдалося видалити книгу"));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-sand pb-6">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-terracotta">
            Особиста колекція
          </span>
          <h1 className="mt-1 font-serif text-3xl font-bold text-ink">
            Моя книжкова полиця
          </h1>
          <p className="mt-1.5 text-sm text-stone-500">
            Усі видання з цієї полиці автоматично додаються до ваших листів із
            запитом на обмін.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-ivory transition-colors hover:bg-forest-hover"
        >
          <Plus className="h-4 w-4" />
          <span>Додати книгу</span>
        </button>
      </div>

      {pageError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {pageError}
        </div>
      )}

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-96 animate-pulse rounded-2xl bg-sand/60"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-800">
          Не вдалося завантажити ваші книги.
        </div>
      ) : books.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-stone-300 bg-ivory py-16 text-center">
          <BookOpen className="mb-3 h-10 w-10 text-stone-300" />
          <p className="font-serif text-xl font-semibold text-ink">
            Полиця поки що порожня
          </p>
          <p className="mt-1 max-w-sm text-sm text-stone-500">
            Додайте першу книгу, щоб інші читачі бачили, чим ви готові
            обмінятися.
          </p>
          <button
            onClick={openCreateModal}
            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-terracotta px-5 py-2.5 text-sm font-semibold text-ivory transition-colors hover:bg-terracotta-hover"
          >
            <Plus className="h-4 w-4" />
            <span>Додати першу книгу</span>
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              canEdit
              canDelete
              isDeleting={deletingId === book.id}
              onEdit={openEditModal}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {isModalOpen && (
        <BookFormModal
          key={editingBook ? editingBook.id : "new"}
          initialBook={editingBook}
          isSubmitting={createBook.isPending || updateBook.isPending}
          errorMessage={modalError}
          onClose={() => {
            setIsModalOpen(false);
            setEditingBook(null);
          }}
          onSubmit={handleSave}
        />
      )}
    </div>
  );
};
