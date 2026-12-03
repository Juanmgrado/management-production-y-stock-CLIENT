import type {
  AdjustmentFilters,
  MovementFilters,
  ProductFilters,
  UserFilters,
} from "../types/types";

export const authMeKey = ["auth", "me"] as const;

export const productsKey = ["products"] as const;
export const productsListKey = (filters: ProductFilters = {}) =>
  [...productsKey, filters] as const;

export const usersKey = ["users"] as const;
export const usersListKey = (filters: UserFilters = {}) =>
  [...usersKey, filters] as const;

export const movementsKey = ["movements"] as const;
export const movementsListKey = (filters: MovementFilters = {}) =>
  [...movementsKey, filters] as const;

export const adjustmentsKey = ["adjustments"] as const;
export const adjustmentsListKey = (filters: AdjustmentFilters = {}) =>
  [...adjustmentsKey, filters] as const;
