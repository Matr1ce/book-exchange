import React, { useId, useState } from "react";
import { Link as LinkIcon, Upload } from "lucide-react";
import type { Book } from "../../types";
import type { SaveBookInput } from "../../hooks/useBooks";
import { isValidImageReference } from "../../lib/validation";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import {
  InputField,
  fieldControlClass,
  fieldLabelClass,
} from "../ui/FormField";

interface BookFormModalProps {
  initialBook?: Book | null;
  isSubmitting: boolean;
  errorMessage?: string | null;
  onClose: () => void;
  onSubmit: (data: SaveBookInput) => Promise<void>;
}

export const BookFormModal: React.FC<BookFormModalProps> = ({
  initialBook,
  isSubmitting,
  errorMessage,
  onClose,
  onSubmit,
}) => {
  const photoInputId = useId();
  const [name, setName] = useState(initialBook?.name ?? "");
  const [author, setAuthor] = useState(initialBook?.author ?? "");
  const [photoMode, setPhotoMode] = useState<"url" | "file">("url");
  const [photoUrl, setPhotoUrl] = useState(initialBook?.photo ?? "");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLocalError(null);

    if (photoMode === "url" && !isValidImageReference(photoUrl)) {
      setLocalError(
        "Введіть коректне посилання (http/https) або завантажте файл.",
      );
      return;
    }

    await onSubmit({
      name: name.trim(),
      author: author.trim(),
      photoUrl: photoMode === "url" ? photoUrl.trim() : undefined,
      photoFile: photoMode === "file" ? photoFile : null,
    });
  };

  const displayError = localError || errorMessage;

  return (
    <Modal
      title={initialBook ? "Редагувати видання" : "Додати книгу на полицю"}
      onClose={onClose}
    >
      {displayError && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {displayError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <InputField
          label="Назва книги"
          type="text"
          required
          maxLength={200}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Наприклад: Кобзар"
        />

        <InputField
          label="Автор"
          type="text"
          required
          maxLength={150}
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="Наприклад: Тарас Шевченко"
        />

        <div>
          <label htmlFor={photoInputId} className={fieldLabelClass}>
            Обкладинка (опціонально)
          </label>
          <div className="mb-3 grid grid-cols-2 gap-1.5 rounded-xl bg-paper p-1 ring-1 ring-sand">
            <button
              type="button"
              onClick={() => {
                setPhotoMode("url");
                setPhotoFile(null);
              }}
              className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                photoMode === "url"
                  ? "bg-ivory text-forest shadow-xs"
                  : "text-stone-500 hover:text-ink"
              }`}
            >
              <LinkIcon className="h-3.5 w-3.5" />
              Посилання (URL)
            </button>
            <button
              type="button"
              onClick={() => setPhotoMode("file")}
              className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                photoMode === "file"
                  ? "bg-ivory text-forest shadow-xs"
                  : "text-stone-500 hover:text-ink"
              }`}
            >
              <Upload className="h-3.5 w-3.5" />
              Завантажити файл
            </button>
          </div>

          {photoMode === "url" ? (
            <input
              id={photoInputId}
              type="text"
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
              placeholder="https://example.com/cover.jpg"
              className={fieldControlClass}
            />
          ) : (
            <input
              id={photoInputId}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
              className="w-full rounded-xl border border-dashed border-stone-300 bg-paper px-3 py-2.5 text-sm text-stone-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-forest file:px-3 file:py-1.5 file:text-xs font-semibold file:text-ivory hover:file:bg-forest-hover"
            />
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-sand pt-4">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Скасувати
          </Button>
          <Button type="submit" size="sm" disabled={isSubmitting}>
            {isSubmitting
              ? "Збереження..."
              : initialBook
                ? "Оновити"
                : "Додати книгу"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
