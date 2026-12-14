import { beforeEach, expect, test, vi } from "vitest";

const getSession = vi.fn();
const first = vi.fn();

vi.mock("cloudflare:workers", () => ({
  env: {
    ADMIN_TWITCH_ID: "123",
    DB: { prepare: () => ({ bind: () => ({ first }) }) },
  },
}));
vi.mock("@/lib/auth", () => ({ auth: { api: { getSession } } }));

const { denyNonAdmin } = await import("@/lib/admin");
const request = new Request("https://blog.vicli.dev/api/posts");

beforeEach(() => {
  getSession.mockReset();
  first.mockReset();
});

test("without a session the admin api answers 401", async () => {
  getSession.mockResolvedValue(null);
  expect((await denyNonAdmin(request))?.status).toBe(401);
});

test("a session without the admin twitch account answers 403", async () => {
  getSession.mockResolvedValue({ user: { id: "u1" } });
  first.mockResolvedValue(null);
  expect((await denyNonAdmin(request))?.status).toBe(403);
});

test("the admin passes", async () => {
  getSession.mockResolvedValue({ user: { id: "u1" } });
  first.mockResolvedValue({ 1: 1 });
  expect(await denyNonAdmin(request)).toBeNull();
});
