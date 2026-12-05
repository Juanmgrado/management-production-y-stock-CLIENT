import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateAvatar } from "../api/auth";
import { authMeKey } from "../api/keys";
import type { UpdateAvatarInput } from "../types/types";

export const useUpdateAvatar = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateAvatarInput) => updateAvatar(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: authMeKey }),
  });
};
