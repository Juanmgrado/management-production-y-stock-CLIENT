import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { AdminRoute } from "./AdminRoute";
import { AuthContext } from "../context/AuthContext";
import type { AuthContextValue, User } from "../types/types";

const user = (isAdmin: boolean): User => ({
  uuid: "1",
  name: "A",
  email: "a@a.com",
  isAdmin,
  isActive: true,
});

const renderWithAuth = (value: AuthContextValue) =>
  render(
    <MemoryRouter initialEntries={["/users"]}>
      <AuthContext.Provider value={value}>
        <Routes>
          <Route path="/products" element={<div>products page</div>} />
          <Route element={<AdminRoute />}>
            <Route path="/users" element={<div>users page</div>} />
          </Route>
        </Routes>
      </AuthContext.Provider>
    </MemoryRouter>,
  );

describe("AdminRoute", () => {
  it("redirects a non-admin to /products", () => {
    renderWithAuth({
      user: user(false),
      isAuthenticated: true,
      isLoading: false,
    });

    expect(screen.getByText("products page")).toBeInTheDocument();
  });

  it("renders the admin route for an admin", () => {
    renderWithAuth({
      user: user(true),
      isAuthenticated: true,
      isLoading: false,
    });

    expect(screen.getByText("users page")).toBeInTheDocument();
  });
});
