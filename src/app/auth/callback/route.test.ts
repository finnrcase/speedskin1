import { NextRequest } from "next/server";
import { beforeEach, expect, it, vi } from "vitest";
import { GET } from "./route";

const exchange = vi.hoisted(() => vi.fn());
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ auth: { exchangeCodeForSession: exchange } }),
}));

const origin = "https://app.example";
async function callback(query: string) {
  const response = await GET(new NextRequest(origin + "/auth/callback?" + query));
  return response.headers.get("location");
}

beforeEach(() => {
  exchange.mockReset().mockResolvedValue({ error: null });
});

it("keeps a local destination and query", async () => {
  expect(await callback("code=test&next=%2Fcourses%3Fa%3D1")).toBe(origin + "/courses?a=1");
});

it.each(["https://other.example", "//other.example", "/%5Cother.example", "//["])(
  "falls back home for %s",
  async (next) => {
    expect(await callback("code=test&next=" + next)).toBe(origin + "/");
  },
);

it("returns to sign-in for missing or rejected codes", async () => {
  expect(await callback("")).toBe(origin + "/auth?error=oauth");
  expect(exchange).not.toHaveBeenCalled();
  exchange.mockResolvedValueOnce({ error: new Error("expired") });
  expect(await callback("code=test")).toBe(origin + "/auth?error=oauth");
});
