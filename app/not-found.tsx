import { Notice } from "@/components/notice/notice";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Página não encontrada · vicli.dev",
};

export default function NotFound() {
  return (
    <Notice
      title="Página não encontrada."
      text="O link pode estar errado ou a página foi removida."
    >
      <Link href="/">Ver todos os posts</Link>
    </Notice>
  );
}
