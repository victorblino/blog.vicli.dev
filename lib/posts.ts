import { env } from "cloudflare:workers";
import { cache } from "react";

export type PostLink = { slug: string; title: string; date: string };

export type Post = PostLink & {
  updated: string | null;
  cover?: { src: string; alt: string };
  tags: string[];
  html: string;
};

export const getPosts = cache(async () => {
  const { results } = await env.DB.prepare(
    `select "publishedSlug" as "slug", "publishedTitle" as "title", substr("publishedAt", 1, 10) as "date",
       substr("updatedAt", 1, 10) as "updated"
     from "post" where "publishedSlug" is not null order by "publishedAt" desc`,
  ).all<PostLink & { updated: string | null }>();
  return results;
});

type PostRow = PostLink & {
  updated: string | null;
  coverSrc: string | null;
  coverAlt: string;
  tags: string;
  html: string;
};

export const getPost = cache(async (slug: string): Promise<Post | null> => {
  const row = await env.DB.prepare(
    `select "publishedSlug" as "slug", "publishedTitle" as "title", substr("publishedAt", 1, 10) as "date",
       substr("updatedAt", 1, 10) as "updated", "publishedCoverSrc" as "coverSrc", "publishedCoverAlt" as "coverAlt",
       "publishedTags" as "tags", "publishedHtml" as "html"
     from "post" where "publishedSlug" = ?`,
  )
    .bind(slug)
    .first<PostRow>();
  if (!row) return null;

  const { coverSrc, coverAlt, tags, ...post } = row;
  return {
    ...post,
    cover: coverSrc ? { src: coverSrc, alt: coverAlt } : undefined,
    tags: JSON.parse(tags),
  };
});
