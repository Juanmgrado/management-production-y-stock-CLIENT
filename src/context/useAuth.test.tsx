import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { useAuth } from "./useAuth";
import { AuthContext } from "./AuthContext";

const ReadsAuth = () => {
  const { isAuthenticated } = useAuth();
  return <span>{String(isAuthenticated)}</span>;
};

describe("useAuth", () => {
  it("throws when used outside an AuthProvider", () => {
    expect(() => render(<ReadsAuth />)).toThrow();
  });

  it("returns the provided context value", () => {
    const { getByText } = render(
      <AuthContext.Provider
        value={{ user: null, isAuthenticated: true, isLoading: false }}
      >
        <ReadsAuth />
      </AuthContext.Provider>,
    );

    expect(getByText("true")).toBeInTheDocument();
  });
});
