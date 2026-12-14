"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./header.module.css";

export function Header() {
  const slug = usePathname().split("/")[1];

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
    </header>
  );
}
