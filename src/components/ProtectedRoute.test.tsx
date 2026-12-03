import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { ProtectedRoute } from "./ProtectedRoute";
import { AuthContext } from "../context/AuthContext";
import type { AuthContextValue } from "../types/types";

const renderWithAuth = (value: AuthContextValue) =>
  render(
    <MemoryRouter initialEntries={["/products"]}>
      <AuthContext.Provider value={value}>
        <Routes>
          <Route path="/" element={<div>login page</div>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/products" element={<div>products page</div>} />
          </Route>
        </Routes>
      </AuthContext.Provider>
    </MemoryRouter>,
  );

describe("ProtectedRoute", () => {
  it("renders nothing while the session is loading", () => {
    renderWithAuth({ user: null, isAuthenticated: false, isLoading: true });

    expect(screen.queryByText("login page")).not.toBeInTheDocument();
    expect(screen.queryByText("products page")).not.toBeInTheDocument();
  });

  it("redirects to / when there is no session", () => {
    renderWithAuth({ user: null, isAuthenticated: false, isLoading: false });

    expect(screen.getByText("login page")).toBeInTheDocument();
  });

  it("renders the protected route when authenticated", () => {
    renderWithAuth({
      user: { uuid: "1", name: "A", email: "a@a.com", isAdmin: false, isActive: true },
      isAuthenticated: true,
      isLoading: false,
    });

    expect(screen.getByText("products page")).toBeInTheDocument();
  });
});
