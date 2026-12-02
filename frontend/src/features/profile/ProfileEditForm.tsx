import {
  useEffect,
  useId,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { Check, Upload } from "lucide-react";
import { getErrorMessage, getImageUrl } from "../../api/client";
import { isValidImageReference } from "../../lib/validation";
import type { User } from "../../types";
import { useUpdateProfile } from "./useProfile";
import { Button } from "../../components/ui/Button";
import { InputField, fieldLabelClass } from "../../components/ui/FormField";

interface ProfileEditFormProps {
  profile: User;
  onUpdated: (user: User) => void;
}

export function ProfileEditForm({ profile, onUpdated }: ProfileEditFormProps) {
  const updateProfile = useUpdateProfile();
  const avatarFileId = useId();

  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl ?? "");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const objectPreviewUrl = useMemo(() => {
    if (!avatarFile) return null;
    return URL.createObjectURL(avatarFile);
  }, [avatarFile]);

  useEffect(() => {
    if (!objectPreviewUrl) return;
    return () => URL.revokeObjectURL(objectPreviewUrl);
  }, [objectPreviewUrl]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Дозволені лише зображення JPEG, PNG або WebP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Максимальний розмір файлу — 5 МБ.");
      return;
    }

    setError("");
    setAvatarFile(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedAvatar = avatarUrl.trim();

    if (trimmedName.length < 2) {
      setError("Ім'я має містити щонайменше 2 символи.");
      return;
    }

    if (!avatarFile && !isValidImageReference(trimmedAvatar)) {
      setError(
        "Вкажіть коректне http/https посилання або шлях /uploads/... для аватара.",
      );
      return;
    }

    try {
      const updated = await updateProfile.mutateAsync({
        name: trimmedName,
        email: trimmedEmail,
        avatarUrl: trimmedAvatar,
        avatarFile,
      });

      setName(updated.name);
      setEmail(updated.email);
      setAvatarUrl(updated.avatarUrl ?? "");
      setAvatarFile(null);
      setSuccessMessage("Профіль успішно оновлено.");
      onUpdated(updated);
    } catch (err) {
      setError(getErrorMessage(err, "Не вдалося оновити профіль"));
    }
  };

  const previewSrc = objectPreviewUrl ?? getImageUrl(avatarUrl);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <Check className="h-4 w-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      <InputField
        label="Ім'я"
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />

      <InputField
        label="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />

      <InputField
        label="Посилання або шлях аватара"
        type="text"
        value={avatarUrl}
        onChange={(e) => {
          setAvatarUrl(e.target.value);
          setAvatarFile(null);
        }}
        placeholder="https://example.com/avatar.jpg або /uploads/..."
      />

      <div>
        <label htmlFor={avatarFileId} className={fieldLabelClass}>
          Або завантажити файл аватара
        </label>
        <label
          htmlFor={avatarFileId}
          className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-sand bg-white px-4 py-3 text-sm font-medium text-stone-700 transition-colors hover:border-forest hover:bg-paper"
        >
          <Upload className="h-4 w-4 text-forest" />
          <span className="truncate">
            {avatarFile ? avatarFile.name : "Обрати файл (JPG, PNG, WebP)"}
          </span>
        </label>
        <input
          id={avatarFileId}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {previewSrc && (
        <div className="flex items-center gap-3 pt-1">
          <img
            src={previewSrc}
            alt="Попередній перегляд аватара"
            className="h-12 w-12 rounded-full border border-sand object-cover"
          />
          <span className="text-xs text-stone-500">
            Попередній перегляд аватара
          </span>
        </div>
      )}

      <Button type="submit" disabled={updateProfile.isPending}>
        {updateProfile.isPending ? "Збереження..." : "Зберегти зміни"}
      </Button>
    </form>
  );
}
