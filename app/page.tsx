import { Notice } from "@/components/notice/notice";
import { PostList } from "@/components/post-list/post-list";
import { getPosts } from "@/lib/posts";

export default async function Home() {
  const posts = await getPosts();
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
