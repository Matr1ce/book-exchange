import React, { useState } from "react";
import type { AdminUser, UserRole } from "../../types";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { InputField, SelectField } from "../ui/FormField";

export interface UserFormValues {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

interface UserFormModalProps {
  editingUser: AdminUser | null;
  isSubmitting: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (data: UserFormValues) => Promise<void>;
}

export const UserFormModal: React.FC<UserFormModalProps> = ({
  editingUser,
  isSubmitting,
  error,
  onClose,
  onSubmit,
}) => {
  const [name, setName] = useState(editingUser?.name ?? "");
  const [email, setEmail] = useState(editingUser?.email ?? "");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>(editingUser?.role ?? "user");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await onSubmit({ name: name.trim(), email: email.trim(), password, role });
  };

  return (
    <Modal
      title={editingUser ? "Редагувати користувача" : "Додати користувача"}
      onClose={onClose}
    >
      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <InputField
          label="Ім'я"
          type="text"
          required
          maxLength={100}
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

        <InputField
          label={editingUser ? "Новий пароль (опціонально)" : "Пароль"}
          type="password"
          required={!editingUser}
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Мінімум 6 символів"
        />

        <SelectField
          label="Роль"
          value={role}
          onChange={(e) => setRole(e.target.value as UserRole)}
        >
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </SelectField>

        <div className="flex justify-end gap-2 border-t border-sand pt-4">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Скасувати
          </Button>
          <Button type="submit" size="sm" disabled={isSubmitting}>
            {isSubmitting
              ? "Збереження..."
              : editingUser
                ? "Оновити"
                : "Створити"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
