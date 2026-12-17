import { Notice } from "@/components/notice/notice";
import { PostList } from "@/components/post-list/post-list";
import { getPosts } from "@/lib/posts";
import { jsonLd, SITE, siteOpenGraph } from "@/lib/site";
import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { ...siteOpenGraph, type: "website", url: "/" },
};

const structuredData = jsonLd({
  "@type": "Blog",
  name: SITE.title,
  description: SITE.description,
  url: SITE.url,
  inLanguage: SITE.language,
  author: { "@type": "Person", ...SITE.author },
});

export default async function Home() {
  const posts = await getPosts();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredData }}
      />
      {posts.length === 0 ? (
        <Notice
          title="Nenhum post ainda."
          text="O primeiro sai em breve. Enquanto isso, veja o que eu já fiz."
        >
          <a href="https://vicli.dev">vicli.dev</a>
        </Notice>
      ) : (
        <>
          <h1 className="sr-only">Blog</h1>
          <PostList posts={posts} />
        </>
      )}
    </>
  );
}
