import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Blog · vicli.dev",
  description: "Blog de Victor B. Lino.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
