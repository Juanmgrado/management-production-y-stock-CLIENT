import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { getAdjustments, registerAdjustment } from "../api/adjustments";
import { adjustmentsKey, adjustmentsListKey, productsKey } from "../api/keys";
import { useToast } from "../context/useToast";
import type { AdjustmentFilters, RegisterAdjustmentInput } from "../types/types";

export const useAdjustments = (filters: AdjustmentFilters = {}) =>
  useQuery({
    queryKey: adjustmentsListKey(filters),
    queryFn: () => getAdjustments(filters),
    placeholderData: keepPreviousData,
  });

export const useRegisterAdjustment = () => {
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (vars: { productUuid: string; input: RegisterAdjustmentInput }) =>
      registerAdjustment(vars.productUuid, vars.input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productsKey });
      queryClient.invalidateQueries({ queryKey: adjustmentsKey });
      addToast(t("toasts.adjustmentRegistered"));
    },
  });
};
