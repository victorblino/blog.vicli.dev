import styles from "./notice.module.css";

type NoticeProps = {
  title: string;
  text: string;
  children: React.ReactNode;
};

export function Notice({ title, text, children }: Readonly<NoticeProps>) {
  return (
    <div className={styles.notice}>
      <h1>{title}</h1>
      <p>{text}</p>
      {children}
    </div>
  );
}
