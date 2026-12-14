import { expect, test, vi } from "vitest";

vi.mock("cloudflare:workers", () => ({ env: { ADMIN_TWITCH_ID: "123" } }));

test("only the admin twitch account can sign in", async () => {
  const { auth } = await import("@/lib/auth");
  const map = auth.options.socialProviders.twitch.mapProfileToUser;
  expect(map({ sub: "123" } as never)).toEqual({});
  try {
    map({ sub: "1", preferred_username: "maria" } as never);
    expect.unreachable();
  } catch (error) {
    expect(error).toMatchObject({
      status: "FOUND",
      headers: { location: "/admin?error=forbidden&account=maria" },
    });
  }
});
