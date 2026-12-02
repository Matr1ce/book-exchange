import { useState } from "react";
import { Shield, Trash2, UserPlus, Pencil } from "lucide-react";
import { getErrorMessage } from "../api/client";
import { useDeleteUser, useUsers } from "../features/users/useUsers";
import { UserFormModal } from "../features/users/UserFormModal";
import { useAuth } from "../hooks/useAuth";
import type { AdminUser } from "../types";
import { Button } from "../components/ui/Button";
import { ConfirmModal } from "../components/ui/ConfirmModal";

export function AdminPage() {
  const { user: currentUser, syncUser } = useAuth();
  const { data: users = [], isLoading, isError, error } = useUsers();
  const deleteUser = useDeleteUser();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [userToDelete, setUserToDelete] = useState<AdminUser | null>(null);
  const [actionError, setActionError] = useState("");

  const openCreate = () => {
    setEditingUser(null);
    setActionError("");
    setModalOpen(true);
  };

  const openEdit = (target: AdminUser) => {
    setEditingUser(target);
    setActionError("");
    setModalOpen(true);
  };

  const handleSaved = (updated?: AdminUser) => {
    if (updated && updated.id === currentUser?.id) {
      syncUser({
        id: updated.id,
        name: updated.name,
        email: updated.email,
        role: updated.role,
        avatarUrl: updated.avatarUrl,
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    setActionError("");
    try {
      await deleteUser.mutateAsync(userToDelete.id);
      setUserToDelete(null);
    } catch (err) {
      setActionError(getErrorMessage(err, "Не вдалося видалити користувача"));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-forest">
            <Shield className="h-4 w-4" />
            <span>Адміністрування</span>
          </div>
          <h1 className="mt-1 font-serif text-3xl font-bold text-ink">
            Користувачі системи
          </h1>
        </div>

        <Button type="button" onClick={openCreate}>
          <UserPlus className="h-4 w-4" />
          <span>Додати користувача</span>
        </Button>
      </div>

      {actionError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {actionError}
        </div>
      )}

      {isLoading ? (
        <div className="h-64 animate-pulse rounded-2xl border border-sand bg-ivory" />
      ) : isError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          {getErrorMessage(error, "Не вдалося завантажити список користувачів")}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-sand bg-ivory shadow-xs">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-sand bg-paper text-xs font-semibold uppercase tracking-wider text-stone-500">
                <th className="px-4 py-3.5">Користувач</th>
                <th className="px-4 py-3.5">Email</th>
                <th className="px-4 py-3.5">Роль</th>
                <th className="px-4 py-3.5">Книг</th>
                <th className="px-4 py-3.5 text-right">Дії</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand">
              {users.map((item) => {
                const isSelf = currentUser?.id === item.id;
                const isDeletingThis =
                  deleteUser.isPending && userToDelete?.id === item.id;

                return (
                  <tr key={item.id} className="hover:bg-paper/60">
                    <td className="px-4 py-3.5 font-medium text-ink">
                      {item.name}
                      {isSelf && (
                        <span className="ml-2 rounded-full bg-sand/70 px-2 py-0.5 text-[11px] font-semibold text-stone-700">
                          Ви
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-stone-600">{item.email}</td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          item.role === "admin"
                            ? "bg-forest/15 text-forest"
                            : "bg-sand/70 text-stone-700"
                        }`}
                      >
                        {item.role}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-stone-700">
                      {item.booksCount}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => openEdit(item)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Редагувати</span>
                        </Button>
                        <Button
                          type="button"
                          variant="danger"
                          size="sm"
                          disabled={isSelf || isDeletingThis}
                          onClick={() => setUserToDelete(item)}
                          title={
                            isSelf
                              ? "Не можна видалити власний акаунт"
                              : "Видалити"
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>{isDeletingThis ? "..." : "Видалити"}</span>
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <UserFormModal
          editingUser={editingUser}
          onClose={() => setModalOpen(false)}
          onSaved={handleSaved}
        />
      )}

      {userToDelete && (
        <ConfirmModal
          title="Видалити користувача"
          description={
            <>
              Видалити користувача <strong>{userToDelete.name}</strong> (
              {userToDelete.email})? Усі його книги теж буде видалено.
            </>
          }
          confirmLabel="Видалити"
          isLoading={deleteUser.isPending}
          onConfirm={handleConfirmDelete}
          onClose={() => setUserToDelete(null)}
        />
      )}
    </div>
  );
}
