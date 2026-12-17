import { Prose } from "@/components/prose/prose";
import { longDate } from "@/lib/dates";
import { readingTime } from "@/lib/drafts";
import { excerpt, renderPostHtml } from "@/lib/post-html";
import { getPost, getPosts } from "@/lib/posts";
import { absoluteUrl, jsonLd, SITE, siteOpenGraph } from "@/lib/site";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import styles from "./page.module.css";

export const generateStaticParams = () => [];

type Props = Readonly<{ params: Promise<{ slug: string }> }>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { robots: { index: false } };

  const url = `/${post.slug}`;
  const description = excerpt(post.html);
  const images = post.cover && [
    { url: absoluteUrl(post.cover.src), alt: post.cover.alt },
  ];
  return {
    title: post.title,
    description,
    keywords: post.tags,
    alternates: { canonical: url },
    openGraph: {
      ...siteOpenGraph,
      type: "article",
      url,
      title: post.title,
      description,
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      authors: [SITE.author.url],
      tags: post.tags,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
      images,
    },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const { html, toc } = renderPostHtml(post.html);
  const posts = await getPosts();
  const index = posts.findIndex((p) => p.slug === slug);
  const prev = posts[index + 1];
  const next = posts[index - 1];
  const structuredData = jsonLd({
    "@type": "BlogPosting",
    headline: post.title,
    description: excerpt(post.html),
    image: post.cover && absoluteUrl(post.cover.src),
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    author: { "@type": "Person", ...SITE.author },
    publisher: { "@type": "Person", ...SITE.author },
    mainEntityOfPage: absoluteUrl(`/${post.slug}`),
    keywords: post.tags,
    inLanguage: SITE.language,
  });

  return (
    <article className={styles.post}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredData }}
      />
      {post.cover && (
        <figure className={styles.cover}>
          <Image
            src={post.cover.src}
            alt={post.cover.alt}
            width={1200}
            height={630}
            unoptimized
            preload
          />
        </figure>
      )}
      <header className={styles.header}>
        <h1>{post.title}</h1>
        <div className={styles.metaGroup}>
          <p className={styles.meta}>
            <time dateTime={post.date}>{longDate(post.date)}</time>
            <span>{readingTime(post.html)} min de leitura</span>
          </p>
          {post.updated && post.updated !== post.date && (
            <p className={styles.meta}>
              Atualizado em{" "}
              <time dateTime={post.updated}>{longDate(post.updated)}</time>
            </p>
          )}
        </div>
        {post.tags.length > 0 && (
          <ul className={styles.tags} aria-label="Tags">
            {post.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        )}
      </header>
      {toc.length > 1 && (
        <nav className={styles.toc} aria-labelledby="toc-title">
          <h2 id="toc-title">Neste post</h2>
          <ol>
            {toc.map((item) => (
              <li key={item.id} data-level={item.level}>
                <a href={`#${item.id}`}>{item.text}</a>
              </li>
            ))}
          </ol>
        </nav>
      )}
      <Prose html={html} />
      {(prev || next) && (
        <nav className={styles.pager} aria-label="Anterior / Próximo">
          {prev && (
            <Link href={`/${prev.slug}`} rel="prev">
              <small>← Anterior</small>
              <span>{prev.title}</span>
            </Link>
          )}
          {next && (
            <Link className={styles.next} href={`/${next.slug}`} rel="next">
              <small>Próximo →</small>
              <span>{next.title}</span>
            </Link>
          )}
        </nav>
      )}
    </article>
  );
}
