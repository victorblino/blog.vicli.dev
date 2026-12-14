import { Header } from "@/components/header/header";
import type { Metadata } from "next";
import "./globals.css";
import styles from "./layout.module.css";

export const metadata: Metadata = {
  title: "Blog · vicli.dev",
  description: "Blog de Victor B. Lino.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="pt-BR"
      data-color-mode="auto"
      data-light-theme="light"
      data-dark-theme="dark"
    >
      <body>
        <div className={styles.page}>
          <Header />
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
