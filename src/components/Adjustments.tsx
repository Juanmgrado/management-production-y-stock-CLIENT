import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { AdjustmentFilters as Filters } from "../types/types";
import { useProducts } from "../hooks/useProducts";
import { useAdjustments, useRegisterAdjustment } from "../hooks/useAdjustments";
import { AdjustmentFilters } from "./AdjustmentFilters";

const inputClass = "rounded-md border border-gray-300 px-3 py-2 text-sm";

const RegisterAdjustmentForm = () => {
  const { t } = useTranslation();
  const { data: products } = useProducts({ status: "active", limit: 100 });
  const [productUuid, setProductUuid] = useState("");
  const [newStock, setNewStock] = useState("");
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const registerAdjustment = useRegisterAdjustment();

  const selectedProduct = products?.data.find((p) => p.uuid === productUuid);

  const reset = () => {
    setProductUuid("");
    setNewStock("");
    setReason("");
    setNote("");
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    registerAdjustment.mutate(
      {
        productUuid,
        input: {
          newStock: Number(newStock),
          reason: reason || undefined,
          note: note || undefined,
        },
      },
      { onSuccess: reset },
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-4 flex flex-col gap-2 rounded-lg border border-gray-200 bg-white p-4"
    >
      <div className="flex flex-wrap gap-2">
        <select
          value={productUuid}
          onChange={(e) => setProductUuid(e.target.value)}
          required
          className={`${inputClass} flex-1`}
        >
          <option value="">{t("adjustments.chooseProduct")}</option>
          {products?.data.map((product) => (
            <option key={product.uuid} value={product.uuid}>
              {product.name} (
              {t("adjustments.currentStock", { stock: product.stock })})
            </option>
          ))}
        </select>
        <input
          value={newStock}
          onChange={(e) => setNewStock(e.target.value)}
          placeholder={t("adjustments.countedStockPlaceholder")}
          type="number"
          min={0}
          required
          className={`${inputClass} w-44`}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <input
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder={t("adjustments.reasonPlaceholder")}
          className={`${inputClass} flex-1`}
        />
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={t("adjustments.notePlaceholder")}
          className={`${inputClass} flex-1`}
        />
        <button
          type="submit"
          disabled={registerAdjustment.isPending || !productUuid}
          className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {t("adjustments.register")}
        </button>
      </div>

      {selectedProduct && newStock !== "" && (
        <p className="text-sm text-gray-500">
          {t("adjustments.difference", {
            value: `${Number(newStock) - selectedProduct.stock > 0 ? "+" : ""}${Number(newStock) - selectedProduct.stock}`,
          })}
        </p>
      )}

      {registerAdjustment.error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
          {registerAdjustment.error.message}
        </p>
      )}
    </form>
  );
};

const initialFilters: Filters = { page: 1, limit: 10 };

export const Adjustments = () => {
  const { t, i18n } = useTranslation();
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const { data: page, isLoading, error } = useAdjustments(filters);

  const handleFilterChange = (next: Filters) => {
    setFilters({ ...initialFilters, ...next, page: 1 });
  };

  const goToPage = (target: number) => {
    setFilters((prev) => ({ ...prev, page: target }));
  };

  return (
    <>
      <h1 className="mb-1 text-2xl font-bold text-gray-900">
        {t("adjustments.title")}
      </h1>
      <p className="mb-4 text-sm text-gray-500">{t("adjustments.subtitle")}</p>

      <RegisterAdjustmentForm />
      <AdjustmentFilters onChange={handleFilterChange} />

      {isLoading && (
        <p className="text-center text-gray-500">{t("common.loading")}</p>
      )}
      {error && <p className="text-center text-red-600">{error.message}</p>}

      {page && (
        <>
          <ul className="divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white">
            {page.data.map((adjustment) => (
              <li key={adjustment.uuid} className="px-4 py-3 text-sm">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="w-32 shrink-0 text-gray-500">
                    {new Date(adjustment.createdAt).toLocaleString(
                      i18n.language === "es" ? "es-AR" : "en-US",
                    )}
                  </span>
                  <span className="flex-1 font-medium text-gray-800">
                    {adjustment.product.name}
                  </span>
                  <span className="text-gray-500">
                    {adjustment.expectedStock} → {adjustment.actualStock}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      adjustment.difference === 0
                        ? "bg-gray-100 text-gray-600"
                        : adjustment.difference > 0
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                    }`}
                  >
                    {adjustment.difference > 0 ? "+" : ""}
                    {adjustment.difference}
                  </span>
                  <span className="w-32 shrink-0 text-gray-500">
                    {adjustment.adjustedBy.name}
                  </span>
                </div>
                <p className="mt-1 text-xs text-gray-400">
                  {adjustment.reason}
                  {adjustment.note && adjustment.note !== "No note"
                    ? ` — ${adjustment.note}`
                    : ""}
                </p>
              </li>
            ))}
          </ul>

          {page.data.length === 0 && (
            <p className="mt-4 text-center text-gray-500">
              {t("adjustments.noResults")}
            </p>
          )}

          {page.totalPages > 1 && (
            <div className="mt-4 flex items-center justify-center gap-3 text-sm">
              <button
                onClick={() => goToPage(page.page - 1)}
                disabled={page.page <= 1}
                className="rounded-md border border-gray-300 px-3 py-1.5 font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
              >
                {t("common.previous")}
              </button>
              <span className="text-gray-500">
                {t("common.pageOf", {
                  page: page.page,
                  totalPages: page.totalPages,
                })}
              </span>
              <button
                onClick={() => goToPage(page.page + 1)}
                disabled={page.page >= page.totalPages}
                className="rounded-md border border-gray-300 px-3 py-1.5 font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
              >
                {t("common.next")}
              </button>
            </div>
          )}
        </>
      )}
    </>
  );
};
