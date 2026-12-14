"use client";

import { createAuthClient } from "better-auth/client";

const authClient = createAuthClient();

export function SignIn() {
  return (
    <button
      type="button"
      onClick={() =>
        authClient.signIn.social({ provider: "twitch", callbackURL: "/admin" })
      }
    >
      Entrar com Twitch
    </button>
  );
}
