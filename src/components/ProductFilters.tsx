import { useState } from "react";
import { useTranslation } from "react-i18next";
import type {
  ProductFilters as Filters,
  ProductSortBy,
  ProductStatus,
  SortOrder,
} from "../types/types";

const toNumber = (value: string) => (value === "" ? undefined : Number(value));

const fieldClass = "rounded-md border border-gray-300 px-3 py-2 text-sm";

export const ProductFilters = ({
  onChange,
}: {
  onChange: (filters: Filters) => void;
}) => {
  const { t } = useTranslation();
  const [minStock, setMinStock] = useState("");
  const [maxStock, setMaxStock] = useState("");
  const [status, setStatus] = useState<ProductStatus>("active");
  const [sort, setSort] = useState("");

  const sortOptions = [
    { value: "", label: t("productFilters.noSort") },
    { value: "name-ASC", label: t("productFilters.nameAsc") },
    { value: "name-DESC", label: t("productFilters.nameDesc") },
    { value: "stock-ASC", label: t("productFilters.stockAsc") },
    { value: "stock-DESC", label: t("productFilters.stockDesc") },
  ];

  const buildFilters = (): Filters => {
    const [sortBy, order] = sort ? sort.split("-") : [];
    return {
      minStock: toNumber(minStock),
      maxStock: toNumber(maxStock),
      status,
      sortBy: (sortBy as ProductSortBy) || undefined,
      order: (order as SortOrder) || undefined,
    };
  };

  const apply = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onChange(buildFilters());
  };

  const clear = () => {
    setMinStock("");
    setMaxStock("");
    setStatus("active");
    setSort("");
    onChange({ status: "active" });
  };

  return (
    <form onSubmit={apply} className="mb-4 flex flex-wrap items-end gap-2">
      <input
        value={minStock}
        onChange={(e) => setMinStock(e.target.value)}
        placeholder={t("productFilters.minStock")}
        type="number"
        min={0}
        className={`${fieldClass} w-28`}
      />
      <input
        value={maxStock}
        onChange={(e) => setMaxStock(e.target.value)}
        placeholder={t("productFilters.maxStock")}
        type="number"
        min={0}
        className={`${fieldClass} w-28`}
      />
      <select
        value={status}
        onChange={(e) => setStatus(e.target.value as ProductStatus)}
        className={fieldClass}
      >
        <option value="active">{t("productFilters.active")}</option>
        <option value="inactive">{t("productFilters.inactive")}</option>
        <option value="all">{t("productFilters.all")}</option>
      </select>
      <select
        value={sort}
        onChange={(e) => setSort(e.target.value)}
        className={fieldClass}
      >
        {sortOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <button
        type="submit"
        className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
      >
        {t("common.filter")}
      </button>
      <button
        type="button"
        onClick={clear}
        className="px-3 py-2 text-sm text-gray-500 hover:text-gray-900"
      >
        {t("common.clear")}
      </button>
    </form>
  );
};
