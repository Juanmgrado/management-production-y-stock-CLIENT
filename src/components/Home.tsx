import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/useAuth";
import { useProducts } from "../hooks/useProducts";
import { useMovements } from "../hooks/useMovements";
import { useUsers } from "../hooks/useUsers";
import { LOW_STOCK_THRESHOLD } from "../lib/constants";

const StatCard = ({
  label,
  value,
  to,
  accent,
}: {
  label: string;
  value: number | undefined;
  to: string;
  accent?: boolean;
}) => (
  <Link
    to={to}
    className="rounded-lg border border-gray-200 bg-white p-5 transition hover:border-gray-300"
  >
    <p className="text-sm text-gray-500">{label}</p>
    <p
      className={`mt-1 text-3xl font-bold ${
        accent ? "text-red-600" : "text-gray-900"
      }`}
    >
      {value ?? "–"}
    </p>
  </Link>
);

export const Home = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const isAdmin = !!user?.isAdmin;

  const activeProducts = useProducts({ status: "active", limit: 1 });
  const lowStock = useProducts({
    status: "active",
    maxStock: LOW_STOCK_THRESHOLD,
    limit: 1,
  });
  const movements = useMovements({ limit: 1 });
  const users = useUsers({ status: "active", limit: 1 }, isAdmin);

  return (
    <>
      <h1 className="mb-1 text-2xl font-bold text-gray-900">
        {t("home.greeting", { name: user?.name })}
      </h1>
      <p className="mb-6 text-sm text-gray-500">{t("home.subtitle")}</p>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label={t("home.activeProducts")}
          value={activeProducts.data?.total}
          to="/products"
        />
        <StatCard
          label={t("home.lowStock", { threshold: LOW_STOCK_THRESHOLD })}
          value={lowStock.data?.total}
          to="/products"
          accent={(lowStock.data?.total ?? 0) > 0}
        />
        <StatCard
          label={t("home.movementsRegistered")}
          value={movements.data?.total}
          to="/movements"
        />
        {isAdmin && (
          <StatCard
            label={t("home.activeUsers")}
            value={users.data?.total}
            to="/users"
          />
        )}
      </div>
    </>
  );
};
