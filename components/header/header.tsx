import Link from "next/link";
import styles from "./header.module.css";

export function Header() {
  return (
    <header>
      <p className={styles.crumb}>
        <a href="https://vicli.dev">vicli.dev</a>
        <span aria-hidden="true">/</span>
        <Link href="/">
          <strong>blog</strong>
        </Link>
      </p>
    </header>
  );
}
