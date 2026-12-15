"use client";

import { Button } from "@/components/button/button";
import { Icon } from "@/components/icon/icon";
import { authClient } from "@/lib/auth-client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import styles from "./sign-in.module.css";

type SignInProps = { expired?: boolean; forbidden?: boolean };

export function SignIn({ expired, forbidden }: Readonly<SignInProps>) {
  const params = useSearchParams();
  const [redirecting, setRedirecting] = useState(false);
  const error = forbidden ? "forbidden" : params.get("error");
  const account = params.get("account");

  async function signIn() {
    setRedirecting(true);
    if (error === "forbidden") await authClient.signOut();
    const { error: failed } = await authClient.signIn.social({
      provider: "twitch",
      callbackURL: location.pathname,
      errorCallbackURL: "/admin",
    });
    if (failed) setRedirecting(false);
  }

  let message = null;
  let action = "Entrar com Twitch";
  if (error === "forbidden") {
    message = account
      ? `A conta “${account}” não tem acesso a este painel.`
      : "Esta conta da Twitch não tem acesso a este painel.";
    action = "Entrar com outra conta";
  } else if (error) {
    message =
      "Não deu para entrar pela Twitch. O login foi cancelado ou a Twitch não respondeu.";
    action = "Tentar de novo";
  }

  return (
    <div className={styles.signIn}>
      <h1 className="sr-only">Entrar</h1>
      {expired && (
        <p>Sua sessão expirou. Entre de novo para continuar de onde parou.</p>
      )}
      {message && (
        <p className={styles.error} role="alert">
          <Icon name="alert" />
          {message}
        </p>
      )}
      <Button
        variant="primary"
        className={styles.button}
        busy={redirecting}
        onClick={signIn}
      >
        {redirecting ? "Abrindo a Twitch…" : action}
      </Button>
    </div>
  );
}
