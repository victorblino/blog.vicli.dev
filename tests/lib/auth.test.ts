import { expect, test, vi } from "vitest";

vi.mock("cloudflare:workers", () => ({ env: { ADMIN_TWITCH_ID: "123" } }));

test("only the admin twitch account can sign in", async () => {
  const { auth } = await import("@/lib/auth");
  const map = auth.options.socialProviders.twitch.mapProfileToUser;
  expect(() => map({ sub: "1" } as never)).toThrow();
  expect(map({ sub: "123" } as never)).toEqual({});
});
