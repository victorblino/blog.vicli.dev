import { Header } from "@/components/header/header";
import { SITE, siteOpenGraph } from "@/lib/site";
import type { Metadata } from "next";
import "./globals.css";
import styles from "./layout.module.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.title, template: `%s · ${SITE.name}` },
  description: SITE.description,
  authors: [SITE.author],
  openGraph: { ...siteOpenGraph, type: "website" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang={SITE.language}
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
