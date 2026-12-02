import {
  useEffect,
  useId,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { Link2, Upload } from "lucide-react";
import { getImageUrl } from "../../api/client";
import { isValidImageReference } from "../../lib/validation";
import type { Book } from "../../types";
import type { SaveBookPayload } from "./useBooks";
import { Button } from "../../components/ui/Button";
import { InputField, fieldLabelClass } from "../../components/ui/FormField";
import { Modal } from "../../components/ui/Modal";

interface BookFormModalProps {
  initialBook?: Book | null;
  isSubmitting: boolean;
  errorMessage: string | null;
  onClose: () => void;
  onSubmit: (payload: SaveBookPayload) => Promise<void> | void;
}

type PhotoMode = "url" | "file";

export function BookFormModal({
  initialBook = null,
  isSubmitting,
  errorMessage,
  onClose,
  onSubmit,
}: BookFormModalProps) {
  const fileInputId = useId();

  const [name, setName] = useState(initialBook?.name ?? "");
  const [author, setAuthor] = useState(initialBook?.author ?? "");
  const [photoMode, setPhotoMode] = useState<PhotoMode>("url");
  const [photoUrl, setPhotoUrl] = useState(initialBook?.photo ?? "");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const objectPreviewUrl = useMemo(() => {
    if (!photoFile) return null;
    return URL.createObjectURL(photoFile);
  }, [photoFile]);

  useEffect(() => {
    if (!objectPreviewUrl) return;
    return () => URL.revokeObjectURL(objectPreviewUrl);
  }, [objectPreviewUrl]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setLocalError("Дозволені лише зображення JPEG, PNG або WebP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setLocalError("Максимальний розмір файлу — 5 МБ.");
      return;
    }

    setLocalError(null);
    setPhotoFile(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    const trimmedName = name.trim();
    const trimmedAuthor = author.trim();
    const trimmedPhoto = photoUrl.trim();

    if (!trimmedName || !trimmedAuthor) {
      setLocalError("Заповніть назву та автора книги.");
      return;
    }

    if (photoMode === "url" && !isValidImageReference(trimmedPhoto)) {
      setLocalError(
        "Вкажіть коректне http/https посилання або шлях /uploads/... для обкладинки.",
      );
      return;
    }

    if (photoMode === "file" && !photoFile && !initialBook?.photo) {
      setLocalError("Оберіть файл обкладинки або перейдіть на вкладку URL.");
      return;
    }

    await onSubmit({
      name: trimmedName,
      author: trimmedAuthor,
      ...(photoMode === "file"
        ? { photoFile }
        : { photoUrl: trimmedPhoto, photoFile: null }),
    });
  };

  const previewSrc =
    photoMode === "file"
      ? (objectPreviewUrl ?? getImageUrl(initialBook?.photo))
      : getImageUrl(photoUrl);

  const visibleError = localError || errorMessage;

  return (
    <Modal
      title={initialBook ? "Редагувати книгу" : "Нова книга для обміну"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {visibleError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            {visibleError}
          </div>
        )}

        <InputField
          label="Назва книги"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Наприклад: Тіні забутих предків"
          required
        />

        <InputField
          label="Автор"
          type="text"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="Наприклад: Михайло Коцюбинський"
          required
        />

        <div>
          <span className={fieldLabelClass}>Обкладинка книги</span>
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-sand bg-paper p-1">
            <button
              type="button"
              onClick={() => {
                setPhotoMode("url");
                setLocalError(null);
              }}
              className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors ${
                photoMode === "url"
                  ? "bg-forest text-ivory"
                  : "text-stone-600 hover:text-ink"
              }`}
            >
              <Link2 className="h-3.5 w-3.5" />
              <span>Посилання (URL)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPhotoMode("file");
                setLocalError(null);
              }}
              className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors ${
                photoMode === "file"
                  ? "bg-forest text-ivory"
                  : "text-stone-600 hover:text-ink"
              }`}
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Завантажити файл</span>
            </button>
          </div>
        </div>

        {photoMode === "url" ? (
          <InputField
            label="URL або шлях обкладинки"
            type="text"
            value={photoUrl}
            onChange={(e) => setPhotoUrl(e.target.value)}
            placeholder="https://example.com/cover.jpg або /uploads/..."
          />
        ) : (
          <div>
            <label htmlFor={fileInputId} className={fieldLabelClass}>
              Файл зображення (JPG, PNG, WebP, до 5 МБ)
            </label>
            <label
              htmlFor={fileInputId}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-sand bg-white px-4 py-3 text-sm font-medium text-stone-700 transition-colors hover:border-forest hover:bg-paper"
            >
              <Upload className="h-4 w-4 text-forest" />
              <span className="truncate">
                {photoFile ? photoFile.name : "Обрати файл обкладинки"}
              </span>
            </label>
            <input
              id={fileInputId}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        )}

        {previewSrc && (
          <div className="flex items-center gap-3 pt-1">
            <img
              src={previewSrc}
              alt="Попередній перегляд обкладинки"
              className="h-16 w-12 rounded-lg border border-sand object-cover"
            />
            <span className="text-xs text-stone-500">
              Попередній перегляд обкладинки
            </span>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Скасувати
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? "Збереження..."
              : initialBook
                ? "Зберегти зміни"
                : "Додати книгу"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
