import type {
  AdjustmentFilters,
  AdjustmentListItem,
  RegisterAdjustmentInput,
} from "../types/types";
import { apiFetch, apiFetchPage, type Page } from "./client";

export const getAdjustments = (
  filters: AdjustmentFilters = {},
): Promise<Page<AdjustmentListItem>> => {
  const params = new URLSearchParams();
  if (filters.productUuid) params.set("productUuid", filters.productUuid);
  if (filters.startDate) params.set("startDate", filters.startDate);
  if (filters.endDate) params.set("endDate", filters.endDate);
  if (filters.page !== undefined) params.set("page", String(filters.page));
  if (filters.limit !== undefined) params.set("limit", String(filters.limit));

  return apiFetchPage<AdjustmentListItem>(`/adjustments?${params.toString()}`);
};

export const registerAdjustment = (
  productUuid: string,
  input: RegisterAdjustmentInput,
) =>
  apiFetch<AdjustmentListItem>(`/adjustments/${productUuid}`, {
    method: "POST",
    body: JSON.stringify(input),
  });
