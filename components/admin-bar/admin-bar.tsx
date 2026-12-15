import Link from "next/link";
import styles from "./admin-bar.module.css";

type AdminBarProps = { home?: boolean; children?: React.ReactNode };

export function AdminBar({ home, children }: Readonly<AdminBarProps>) {
  return (
    <header className={styles.bar}>
      <p className={styles.crumb}>
        <a href="https://vicli.dev">vicli.dev</a>
        <span aria-hidden="true">/</span>
        <Link href="/">blog</Link>
        <span aria-hidden="true">/</span>
        {home ? (
          <strong aria-current="page">admin</strong>
        ) : (
          <Link href="/admin">admin</Link>
        )}
      </p>
      <nav className={styles.actions} aria-label="Ações">
        {children}
      </nav>
    </header>
  );
}
