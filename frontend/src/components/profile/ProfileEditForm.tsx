import React, { useId, useState } from "react";
import { Upload, Link as LinkIcon, CheckCircle2 } from "lucide-react";
import { useUpdateProfile } from "../../hooks/useProfile";
import { getErrorMessage } from "../../lib/api";
import { isValidImageReference } from "../../lib/validation";
import type { User, UserProfile } from "../../types";
import { Button } from "../ui/Button";
import {
  InputField,
  fieldControlClass,
  fieldLabelClass,
} from "../ui/FormField";

interface ProfileEditFormProps {
  profile: UserProfile;
  onUpdated: (user: User) => void;
}

export const ProfileEditForm: React.FC<ProfileEditFormProps> = ({
  profile,
  onUpdated,
}) => {
  const avatarInputId = useId();
  const updateProfile = useUpdateProfile();
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [avatarMode, setAvatarMode] = useState<"url" | "file">("url");
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl ?? "");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSaved(false);

    if (avatarMode === "url" && !isValidImageReference(avatarUrl)) {
      setError("Введіть коректне посилання (http/https) або завантажте файл.");
      return;
    }

    try {
      const updated = await updateProfile.mutateAsync({
        name: name.trim(),
        email: email.trim(),
        avatarUrl: avatarMode === "url" ? avatarUrl.trim() : undefined,
        avatarFile: avatarMode === "file" ? avatarFile : null,
      });
      onUpdated(updated);
      setSaved(true);
    } catch (err) {
      setError(getErrorMessage(err, "Не вдалося оновити профіль"));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}
      {saved && (
        <div className="flex items-center gap-2 rounded-xl border border-forest/25 bg-forest/5 px-4 py-3 text-sm text-forest">
          <CheckCircle2 className="h-4 w-4" />
          <span>Профіль успішно оновлено!</span>
        </div>
      )}

      <InputField
        label="Ім'я"
        type="text"
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <InputField
        label="Email"
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <div>
        <label htmlFor={avatarInputId} className={fieldLabelClass}>
          Аватар
        </label>
        <div className="mb-2.5 grid grid-cols-2 gap-1.5 rounded-xl bg-paper p-1 ring-1 ring-sand">
          <button
            type="button"
            onClick={() => {
              setAvatarMode("url");
              setAvatarFile(null);
            }}
            className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-colors ${
              avatarMode === "url"
                ? "bg-ivory text-forest shadow-xs"
                : "text-stone-500"
            }`}
          >
            <LinkIcon className="h-3.5 w-3.5" />
            URL
          </button>
          <button
            type="button"
            onClick={() => setAvatarMode("file")}
            className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-colors ${
              avatarMode === "file"
                ? "bg-ivory text-forest shadow-xs"
                : "text-stone-500"
            }`}
          >
            <Upload className="h-3.5 w-3.5" />
            Файл
          </button>
        </div>

        {avatarMode === "url" ? (
          <input
            id={avatarInputId}
            type="text"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://example.com/avatar.jpg"
            className={fieldControlClass}
          />
        ) : (
          <input
            id={avatarInputId}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setAvatarFile(e.target.files?.[0] ?? null)}
            className="w-full rounded-xl border border-dashed border-stone-300 bg-paper px-3 py-2 text-sm text-stone-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-forest file:px-3 file:py-1.5 file:text-xs font-semibold file:text-ivory"
          />
        )}
      </div>

      <Button type="submit" disabled={updateProfile.isPending}>
        {updateProfile.isPending ? "Збереження..." : "Зберегти зміни"}
      </Button>
    </form>
  );
};
