import { Notice } from "@/components/notice/notice";
import { PostList, type Post } from "@/components/post-list/post-list";

// shortcut: posts de exemplo até existir a query no D1, trocar quando a API de posts chegar
const posts: Post[] = [
  {
    slug: "como-um-mod-do-cellbit-modera",
    title: "Como um mod do Cellbit modera?",
    date: "2026-12-10",
  },
  {
    slug: "deadlock-match-overlay",
    title:
      "Deadlock Match Overlay: o quão difícil é fazer uma ferramenta de um jogo em alpha",
    date: "2026-08-15",
  },
];

export default function Home() {
  if (posts.length === 0) {
    return (
      <Notice
        title="Nenhum post ainda."
        text="O primeiro sai em breve. Enquanto isso, veja o que eu já fiz."
      >
        <a href="https://vicli.dev">vicli.dev</a>
      </Notice>
    );
  }

  return (
    <>
      <h1 className="sr-only">Blog</h1>
      <PostList posts={posts} />
    </>
  );
}
