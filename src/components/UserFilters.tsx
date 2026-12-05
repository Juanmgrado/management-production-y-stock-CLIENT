import { useState } from "react";
import { useTranslation } from "react-i18next";
import type {
  ProductStatus,
  SortOrder,
  UserFilters as Filters,
  UserRole,
  UserSortBy,
} from "../types/types";

const fieldClass = "rounded-md border border-gray-300 px-3 py-2 text-sm";

export const UserFilters = ({
  onChange,
}: {
  onChange: (filters: Filters) => void;
}) => {
  const { t } = useTranslation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("all");
  const [status, setStatus] = useState<ProductStatus>("active");
  const [sort, setSort] = useState("");

  const sortOptions = [
    { value: "", label: t("userFilters.noSort") },
    { value: "name-ASC", label: t("userFilters.nameAsc") },
    { value: "name-DESC", label: t("userFilters.nameDesc") },
    { value: "email-ASC", label: t("userFilters.emailAsc") },
    { value: "email-DESC", label: t("userFilters.emailDesc") },
  ];

  const apply = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const [sortBy, order] = sort ? sort.split("-") : [];
    onChange({
      name: name || undefined,
      email: email || undefined,
      role,
      status,
      sortBy: (sortBy as UserSortBy) || undefined,
      order: (order as SortOrder) || undefined,
    });
  };

  const clear = () => {
    setName("");
    setEmail("");
    setRole("all");
    setStatus("active");
    setSort("");
    onChange({ role: "all", status: "active" });
  };

  return (
    <form onSubmit={apply} className="mb-4 flex flex-wrap items-end gap-2">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={t("userFilters.namePlaceholder")}
        className={`${fieldClass} flex-1`}
      />
      <input
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder={t("userFilters.emailPlaceholder")}
        className={`${fieldClass} flex-1`}
      />
      <select
        value={role}
        onChange={(e) => setRole(e.target.value as UserRole)}
        className={fieldClass}
      >
        <option value="all">{t("userFilters.allRoles")}</option>
        <option value="admin">{t("userFilters.admins")}</option>
        <option value="user">{t("userFilters.regularUsers")}</option>
      </select>
      <select
        value={status}
        onChange={(e) => setStatus(e.target.value as ProductStatus)}
        className={fieldClass}
      >
        <option value="active">{t("userFilters.active")}</option>
        <option value="inactive">{t("userFilters.inactive")}</option>
        <option value="all">{t("userFilters.all")}</option>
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
