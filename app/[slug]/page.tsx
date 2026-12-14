import { posts, readingTime } from "@/lib/posts";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import styles from "./page.module.css";

const longDate = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "long",
  timeZone: "UTC",
});

type Props = Readonly<{ params: Promise<{ slug: string }> }>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  return { title: post ? `${post.title} · vicli.dev` : undefined };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const index = posts.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();

  const post = posts[index];
  const prev = posts[index + 1];
  const next = posts[index - 1];

  return (
    <article className={styles.post}>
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
        <p className={styles.meta}>
          <time dateTime={post.date}>
            {longDate.format(new Date(post.date))}
          </time>
          <span>{readingTime(post.html)} min de leitura</span>
        </p>
        {post.tags.length > 0 && (
          <ul className={styles.tags} aria-label="Tags">
            {post.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        )}
      </header>
      <div
        className={styles.prose}
        dangerouslySetInnerHTML={{ __html: post.html }}
      />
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
