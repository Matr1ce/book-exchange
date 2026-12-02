import { useState, type FormEvent } from "react";
import { Check, X } from "lucide-react";
import { getErrorMessage } from "../../api/client";
import type { AdminUser, UserRole } from "../../types";
import { useCreateUser, useUpdateUser } from "./useUsers";
import { Button } from "../../components/ui/Button";
import { InputField, SelectField } from "../../components/ui/FormField";
import { Modal } from "../../components/ui/Modal";

interface UserFormModalProps {
  editingUser: AdminUser | null;
  onClose: () => void;
  onSaved: (updatedUser?: AdminUser) => void;
}

export function UserFormModal({
  editingUser,
  onClose,
  onSaved,
}: UserFormModalProps) {
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();

  const [name, setName] = useState(editingUser?.name ?? "");
  const [email, setEmail] = useState(editingUser?.email ?? "");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>(editingUser?.role ?? "user");
  const [error, setError] = useState("");

  const isSubmitting = createUser.isPending || updateUser.isPending;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      if (editingUser) {
        const updated = await updateUser.mutateAsync({
          id: editingUser.id,
          name: name.trim(),
          email: email.trim(),
          role,
          ...(password.trim() ? { password: password.trim() } : {}),
        });
        onSaved(updated);
      } else {
        await createUser.mutateAsync({
          name: name.trim(),
          email: email.trim(),
          password,
          role,
        });
        onSaved();
      }
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, "Не вдалося зберегти користувача"));
    }
  };

  return (
    <Modal
      title={editingUser ? "Редагувати користувача" : "Новий користувач"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            {error}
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
          label={editingUser ? "Новий пароль (необов’язково)" : "Пароль"}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={editingUser ? undefined : 6}
          required={!editingUser}
          placeholder={
            editingUser
              ? "Залиште порожнім, щоб не змінювати"
              : "Мінімум 6 символів"
          }
        />

        <SelectField
          label="Роль"
          value={role}
          onChange={(e) => setRole(e.target.value as UserRole)}
        >
          <option value="user">user</option>
          <option value="admin">admin</option>
        </SelectField>

        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={isSubmitting}
          >
            <X className="h-4 w-4" />
            <span>Скасувати</span>
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            <Check className="h-4 w-4" />
            <span>{isSubmitting ? "Збереження..." : "Зберегти"}</span>
          </Button>
        </div>
      </form>
    </Modal>
  );
}
