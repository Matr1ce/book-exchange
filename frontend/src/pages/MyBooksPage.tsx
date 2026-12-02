import { useState } from "react";
import { Plus, BookOpen } from "lucide-react";
import { getErrorMessage } from "../api/client";
import {
  useMyBooks,
  useCreateBook,
  useUpdateBook,
  useDeleteBook,
  type SaveBookPayload,
} from "../features/books/useBooks";
import { BookCard } from "../features/books/BookCard";
import { BookFormModal } from "../features/books/BookFormModal";
import { ConfirmModal } from "../components/ui/ConfirmModal";
import { Button } from "../components/ui/Button";
import type { Book } from "../types";

export function MyBooksPage() {
  const { data: books = [], isLoading, isError } = useMyBooks();
  const createBook = useCreateBook();
  const updateBook = useUpdateBook();
  const deleteBook = useDeleteBook();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [bookToDelete, setBookToDelete] = useState<Book | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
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

  const handleSave = async (payload: SaveBookPayload) => {
    setModalError(null);
    try {
      if (editingBook) {
        await updateBook.mutateAsync({ id: editingBook.id, payload });
      } else {
        await createBook.mutateAsync(payload);
      }
      setIsModalOpen(false);
      setEditingBook(null);
    } catch (err) {
      setModalError(getErrorMessage(err, "Не вдалося зберегти книгу"));
    }
  };

  const handleConfirmDelete = async () => {
    if (!bookToDelete) return;
    setPageError(null);
    try {
      await deleteBook.mutateAsync(bookToDelete.id);
      setBookToDelete(null);
    } catch (err) {
      setPageError(getErrorMessage(err, "Не вдалося видалити книгу"));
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

        <Button type="button" onClick={openCreateModal}>
          <Plus className="h-4 w-4" />
          <span>Додати книгу</span>
        </Button>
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
          <Button
            type="button"
            variant="accent"
            className="mt-5"
            onClick={openCreateModal}
          >
            <Plus className="h-4 w-4" />
            <span>Додати першу книгу</span>
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              canEdit
              canDelete
              isDeleting={deleteBook.isPending && bookToDelete?.id === book.id}
              onEdit={openEditModal}
              onDelete={(id) => {
                const target = books.find((item) => item.id === id) ?? null;
                setBookToDelete(target);
              }}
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

      {bookToDelete && (
        <ConfirmModal
          title="Видалити книгу"
          description={
            <>
              Ви впевнені, що хочете видалити книгу{" "}
              <strong>&laquo;{bookToDelete.name}&raquo;</strong>?
            </>
          }
          confirmLabel="Видалити"
          isLoading={deleteBook.isPending}
          onConfirm={handleConfirmDelete}
          onClose={() => setBookToDelete(null)}
        />
      )}
    </div>
  );
}
