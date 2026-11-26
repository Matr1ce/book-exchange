import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import type { User, UserProfile } from "../types";

export interface UpdateProfileInput {
  name?: string;
  email?: string;
  avatarUrl?: string;
  avatarFile?: File | null;
}

export const useProfile = () => {
  return useQuery<UserProfile>({
    queryKey: ["profile"],
    queryFn: async () => {
      const { data } = await api.get<UserProfile>("/auth/me");
      return data;
    },
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: UpdateProfileInput) => {
      const formData = new FormData();
      if (input.name !== undefined) formData.append("name", input.name);
      if (input.email !== undefined) formData.append("email", input.email);
      if (input.avatarFile) {
        formData.append("avatarFile", input.avatarFile);
      } else if (input.avatarUrl !== undefined) {
        formData.append("avatarUrl", input.avatarUrl);
      }

      const { data } = await api.patch<User>("/auth/profile", formData);
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
};
