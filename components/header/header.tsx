"use client";

import { Button, ButtonLink } from "@/components/button/button";
import { Icon } from "@/components/icon/icon";
import { SIGNED_IN } from "@/lib/auth-client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import styles from "./header.module.css";

export function Header() {
  const slug = usePathname().split("/")[1];
  const router = useRouter();
  const [admin, setAdmin] = useState(false);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    // só quem já entrou no admin chama o worker, assim as páginas públicas continuam em cache
    if (!localStorage.getItem(SIGNED_IN)) return;
    fetch("/api/admin").then(
      (response) => setAdmin(response.ok),
      () => {},
    );
  }, []);

  if (slug === "admin") return null;

  async function newPost() {
    setCreating(true);
    const response = await fetch("/api/posts", { method: "POST" }).catch(
      () => null,
    );
    if (!response?.ok) return setCreating(false);
    const { id }: { id: string } = await response.json();
    router.push(`/admin/${id}`);
  }

  return (
    <header className={styles.header}>
      {slug && (
        <Link className={styles.back} href="/">
          ← Voltar
        </Link>
      )}
      <p className={styles.crumb}>
        <a href="https://vicli.dev">vicli.dev</a>
        <span aria-hidden="true">/</span>
        {slug ? (
          <Link href="/">blog</Link>
        ) : (
          <Link href="/" aria-current="page">
            <strong>blog</strong>
          </Link>
        )}
        {slug && (
          <>
            <span aria-hidden="true">/</span>
            <strong aria-current="page">{slug}</strong>
          </>
        )}
      </p>
      {admin && slug && (
        <a className={styles.edit} href={`/admin/editar/${slug}`}>
          <Icon name="pencil" />
          Editar
        </a>
      )}
      {admin && !slug && (
        <div className={styles.actions}>
          <ButtonLink variant="invisible" href="/admin">
            Posts
          </ButtonLink>
          <Button variant="primary" busy={creating} onClick={newPost}>
            {!creating && <Icon name="plus" />}
            Novo post
          </Button>
        </div>
      )}
    </header>
  );
}
