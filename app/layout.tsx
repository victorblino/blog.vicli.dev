import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog · vicli.dev",
  description: "Blog de Victor B. Lino.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
