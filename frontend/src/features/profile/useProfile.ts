import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { authApi, type UpdateProfilePayload } from "../../api/auth.api";
import type { User, UserProfile } from "../../types";

export type { UpdateProfilePayload };

export const useProfile = () => {
  return useQuery<UserProfile>({
    queryKey: ["profile"],
    queryFn: authApi.getMe,
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) =>
      authApi.updateProfile(payload),
    onSuccess: (updatedUser: User) => {
      queryClient.setQueryData<UserProfile>(["profile"], (prev) =>
        prev ? { ...prev, ...updatedUser } : prev,
      );
      void queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
};
