import { apiClient } from "./client";
import type { AdminUser, UserRole } from "../types";

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface UpdateUserPayload {
  id: number;
  name?: string;
  email?: string;
  password?: string;
  role?: UserRole;
}

export const usersApi = {
  getAll: async (): Promise<AdminUser[]> => {
    const { data } = await apiClient.get<AdminUser[]>("/users");
    return data;
  },

  create: async (payload: CreateUserPayload): Promise<AdminUser> => {
    const { data } = await apiClient.post<AdminUser>("/users", payload);
    return data;
  },

  update: async ({ id, ...payload }: UpdateUserPayload): Promise<AdminUser> => {
    const { data } = await apiClient.patch<AdminUser>(`/users/${id}`, payload);
    return data;
  },

  remove: async (id: number): Promise<void> => {
    await apiClient.delete(`/users/${id}`);
  },
};
