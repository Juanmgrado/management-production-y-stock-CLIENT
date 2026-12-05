import { useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { logout } from "../api/auth";
import { authMeKey } from "../api/keys";

export const useLogout = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return async () => {
    try {
      await logout();
    } catch {
      // server already had no session: clear it client-side anyway
    }
    queryClient.setQueryData(authMeKey, null);
    navigate("/");
  };
};
