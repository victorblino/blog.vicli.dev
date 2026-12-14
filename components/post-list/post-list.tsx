import { shortDate } from "@/lib/dates";
import type { PostLink } from "@/lib/posts";
import Link from "next/link";
import styles from "./post-list.module.css";

export function PostList({ posts }: Readonly<{ posts: PostLink[] }>) {
  const years = Map.groupBy(posts, (post) => post.date.slice(0, 4));

  return (
    <div className={styles.years}>
      {[...years].map(([year, list]) => (
        <section key={year} className={styles.year}>
          <h2 className={styles.yearHeading}>
            {year} <span className={styles.counter}>{list.length}</span>
          </h2>
          <ul className={styles.posts}>
            {list.map((post) => (
              <li key={post.slug}>
                <Link className={styles.row} href={`/${post.slug}`}>
                  <span className={styles.title}>{post.title}</span>
                  <time className={styles.date} dateTime={post.date}>
                    {shortDate(post.date)}
                  </time>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
