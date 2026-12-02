import { apiClient } from "./client";
import type { AuthResponse, User, UserProfile } from "../types";

export interface UpdateProfilePayload {
  name?: string;
  email?: string;
  avatarUrl?: string;
  avatarFile?: File | null;
}

export const authApi = {
  login: async (email: string, password: string): Promise<AuthResponse> => {
    const { data } = await apiClient.post<AuthResponse>("/auth/login", {
      email,
      password,
    });
    return data;
  },

  register: async (
    name: string,
    email: string,
    password: string,
  ): Promise<AuthResponse> => {
    const { data } = await apiClient.post<AuthResponse>("/auth/register", {
      name,
      email,
      password,
    });
    return data;
  },

  getMe: async (): Promise<UserProfile> => {
    const { data } = await apiClient.get<UserProfile>("/auth/me");
    return data;
  },

  updateProfile: async (payload: UpdateProfilePayload): Promise<User> => {
    const formData = new FormData();
    if (payload.name !== undefined) formData.append("name", payload.name);
    if (payload.email !== undefined) formData.append("email", payload.email);
    if (payload.avatarFile) {
      formData.append("avatarFile", payload.avatarFile);
    } else if (payload.avatarUrl !== undefined) {
      formData.append("avatarUrl", payload.avatarUrl);
    }

    const { data } = await apiClient.patch<User>("/auth/profile", formData);
    return data;
  },
};
