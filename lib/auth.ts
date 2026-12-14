import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { env } from "cloudflare:workers";

export const auth = betterAuth({
  database: env.DB,
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  socialProviders: {
    twitch: {
      clientId: env.TWITCH_CLIENT_ID,
      clientSecret: env.TWITCH_CLIENT_SECRET,
      mapProfileToUser: (profile) => {
        if (profile.sub !== env.ADMIN_TWITCH_ID)
          throw new APIError("FORBIDDEN");
        return {};
      },
    },
  },
});
