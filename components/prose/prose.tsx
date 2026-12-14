import styles from "./prose.module.css";

export function Prose({ html }: Readonly<{ html: string }>) {
  return (
    <div className={styles.prose} dangerouslySetInnerHTML={{ __html: html }} />
  );
}
