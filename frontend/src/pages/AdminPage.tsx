import React, { useState } from "react";
import { Plus, Pencil, Trash2, Shield, User as UserIcon } from "lucide-react";
import {
  useUsers,
  useCreateUser,
  useUpdateUser,
  useDeleteUser,
} from "../hooks/useUsers";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../lib/api";
import {
  UserFormModal,
  type UserFormValues,
} from "../components/admin/UserFormModal";
import { Button } from "../components/ui/Button";
import type { AdminUser } from "../types";

export const AdminPage: React.FC = () => {
  const { user: currentUser, updateUserState } = useAuth();
  const { data: users = [], isLoading, isError } = useUsers();
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [pageError, setPageError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handleSave = async (data: UserFormValues) => {
    setModalError(null);
    try {
      if (editingUser) {
        const updated = await updateUser.mutateAsync({
          id: editingUser.id,
          name: data.name,
          email: data.email,
          role: data.role,
          ...(data.password ? { password: data.password } : {}),
        });
        if (editingUser.id === currentUser?.id) {
          updateUserState({
            id: updated.id,
            name: updated.name,
            email: updated.email,
            role: updated.role,
            avatarUrl: updated.avatarUrl,
          });
        }
      } else {
        await createUser.mutateAsync(data);
      }
      setIsModalOpen(false);
      setEditingUser(null);
    } catch (err) {
      setModalError(getErrorMessage(err, "Помилка збереження користувача"));
    }
  };

  const handleDelete = async (target: AdminUser) => {
    if (
      !window.confirm(
        `Видалити користувача ${target.name} (${target.email}) і всі його книги?`,
      )
    ) {
      return;
    }
    setPageError(null);
    setDeletingId(target.id);
    try {
      await deleteUser.mutateAsync(target.id);
    } catch (err) {
      setPageError(getErrorMessage(err, "Не вдалося видалити користувача"));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-sand pb-6">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-terracotta">
            Адміністрування
          </span>
          <h1 className="mt-1 font-serif text-3xl font-bold text-ink">
            Учасники спільноти
          </h1>
          <p className="mt-1.5 text-sm text-stone-500">
            Керування акаунтами та ролями. Видаляти будь-які книги можна
            безпосередньо в каталозі.
          </p>
        </div>

        <Button
          onClick={() => {
            setEditingUser(null);
            setModalError(null);
            setIsModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          <span>Додати користувача</span>
        </Button>
      </div>

      {pageError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {pageError}
        </div>
      )}

      {isLoading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-sand/60" />
      ) : isError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-800">
          Не вдалося завантажити список користувачів.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-sand bg-ivory">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-sand bg-paper/70 text-[11px] font-semibold uppercase tracking-wider text-stone-500">
              <tr>
                <th className="px-6 py-4">Користувач</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Роль</th>
                <th className="px-6 py-4">Книг</th>
                <th className="px-6 py-4 text-right">Дії</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand/70">
              {users.map((u) => {
                const isSelf = u.id === currentUser?.id;
                return (
                  <tr
                    key={u.id}
                    className="transition-colors hover:bg-paper/40"
                  >
                    <td className="px-6 py-4 font-serif text-base font-semibold text-ink">
                      {u.name}
                      {isSelf && (
                        <span className="ml-2 rounded-full bg-paper px-2.5 py-0.5 font-sans text-[11px] font-medium text-stone-500 ring-1 ring-sand">
                          Ви
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-stone-600">{u.email}</td>
                    <td className="px-6 py-4">
                      {u.role === "admin" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-forest/10 px-3 py-1 text-xs font-semibold text-forest">
                          <Shield className="h-3 w-3" />
                          Admin
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-paper px-3 py-1 text-xs font-semibold text-stone-600 ring-1 ring-sand">
                          <UserIcon className="h-3 w-3" />
                          User
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 font-medium text-stone-700">
                      {u.booksCount}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingUser(u);
                            setModalError(null);
                            setIsModalOpen(true);
                          }}
                          className="cursor-pointer rounded-lg p-2 text-stone-400 transition-colors hover:bg-sand/60 hover:text-forest"
                          title="Редагувати"
                          aria-label={`Редагувати ${u.name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(u)}
                          disabled={isSelf || deletingId === u.id}
                          className="cursor-pointer rounded-lg p-2 text-stone-400 transition-colors hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-30"
                          title={isSelf ? "Не можна видалити себе" : "Видалити"}
                          aria-label={`Видалити ${u.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {isModalOpen && (
        <UserFormModal
          key={editingUser ? editingUser.id : "new-user"}
          editingUser={editingUser}
          isSubmitting={createUser.isPending || updateUser.isPending}
          error={modalError}
          onClose={() => {
            setIsModalOpen(false);
            setEditingUser(null);
          }}
          onSubmit={handleSave}
        />
      )}
    </div>
  );
};
