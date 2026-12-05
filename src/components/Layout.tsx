import { useState } from "react";
import { NavLink, Outlet } from "react-router";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/useAuth";
import { useLogout } from "../hooks/useLogout";
import { Avatar } from "./Avatar";
import { LanguageSwitcher } from "./LanguageSwitcher";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `px-3 py-2 text-sm font-medium ${
    isActive ? "text-gray-900" : "text-gray-500 hover:text-gray-900"
  }`;

export const Layout = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const logout = useLogout();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  const links = (
    <>
      <NavLink to="/home" className={linkClass} onClick={closeMenu}>
        {t("nav.home")}
      </NavLink>
      <NavLink to="/products" className={linkClass} onClick={closeMenu}>
        {t("nav.products")}
      </NavLink>
      <NavLink to="/movements" className={linkClass} onClick={closeMenu}>
        {t("nav.movements")}
      </NavLink>
      {user?.isAdmin && (
        <>
          <NavLink to="/adjustments" className={linkClass} onClick={closeMenu}>
            {t("nav.adjustments")}
          </NavLink>
          <NavLink to="/users" className={linkClass} onClick={closeMenu}>
            {t("nav.users")}
          </NavLink>
        </>
      )}
    </>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-3">
          <div className="hidden items-center gap-1 md:flex">{links}</div>

          <div className="flex items-center gap-3">
            <LanguageSwitcher />

            <button
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? t("nav.closeMenu") : t("nav.openMenu")}
              aria-expanded={menuOpen}
              className="rounded-md p-2 text-gray-500 hover:bg-gray-100 md:hidden"
            >
              {menuOpen ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              )}
            </button>

            <div className="hidden items-center gap-4 md:flex">
              <NavLink
                to="/account"
                className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900"
              >
                <Avatar user={user} size={24} />
                {user?.email}
              </NavLink>
              <button
                onClick={logout}
                className="rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
              >
                {t("nav.logout")}
              </button>
            </div>
          </div>
        </div>

        {menuOpen && (
          <div className="border-t border-gray-200 px-6 py-3 md:hidden">
            <div className="flex flex-col gap-1">{links}</div>
            <div className="mt-3 border-t border-gray-200 pt-3">
              <NavLink
                to="/account"
                onClick={closeMenu}
                className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900"
              >
                <Avatar user={user} size={24} />
                {user?.email}
              </NavLink>
            </div>
            <button
              onClick={() => {
                closeMenu();
                logout();
              }}
              className="mt-3 w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
            >
              {t("nav.logout")}
            </button>
          </div>
        )}
      </header>
      <main className="mx-auto max-w-4xl px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
};
