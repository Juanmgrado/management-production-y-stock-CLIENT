import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiFetch, ApiError } from "./client";
import { queryClient } from "../lib/queryClient";
import { authMeKey } from "./keys";

const jsonResponse = (status: number, body: unknown): Response =>
  ({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  }) as Response;

describe("apiFetch", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
    queryClient.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("resolves with the unwrapped data on success", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse(200, { success: true, data: { uuid: "1" } }),
    );

    await expect(apiFetch("/products/1")).resolves.toEqual({ uuid: "1" });
  });

  it("joins an array message from validateDto into one string", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse(400, { message: ["name too short", "stock must be >= 1"] }),
    );

    await expect(apiFetch("/products")).rejects.toMatchObject({
      status: 400,
      message: "name too short. stock must be >= 1",
    });
  });

  it("falls back to a generic message when the body isn't JSON", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: () => Promise.reject(new Error("not json")),
    } as Response);

    await expect(apiFetch("/products")).rejects.toMatchObject({
      status: 500,
      message: "Error 500",
    });
  });

  it("retries the original request after a successful refresh", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(jsonResponse(401, { message: "Expired token" }))
      .mockResolvedValueOnce(jsonResponse(200, { message: "ok" }))
      .mockResolvedValueOnce(jsonResponse(200, { success: true, data: { uuid: "1" } }));

    await expect(apiFetch("/products")).resolves.toEqual({ uuid: "1" });
    expect(fetch).toHaveBeenCalledTimes(3);
    expect(vi.mocked(fetch).mock.calls[1][0]).toContain("/auth/refresh");
  });

  it("clears the cached session when refresh fails on a normal request", async () => {
    queryClient.setQueryData(authMeKey, { uuid: "1" });
    vi.mocked(fetch)
      .mockResolvedValueOnce(jsonResponse(401, {}))
      .mockResolvedValueOnce(jsonResponse(401, {}));

    await expect(apiFetch("/products")).rejects.toBeInstanceOf(ApiError);
    expect(queryClient.getQueryData(authMeKey)).toBeNull();
  });

  it("does not try to refresh on a failed login", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse(401, { message: "User or password incorrect" }),
    );

    await expect(apiFetch("/auth/login")).rejects.toMatchObject({
      status: 401,
      message: "User or password incorrect",
    });
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("leaves the cached session untouched when /auth/me itself fails to refresh", async () => {
    queryClient.setQueryData(authMeKey, { uuid: "1" });
    vi.mocked(fetch)
      .mockResolvedValueOnce(jsonResponse(401, {}))
      .mockResolvedValueOnce(jsonResponse(401, {}));

    await expect(apiFetch("/auth/me")).rejects.toBeInstanceOf(ApiError);
    expect(queryClient.getQueryData(authMeKey)).toEqual({ uuid: "1" });
  });
});
