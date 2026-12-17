import type { TocItem } from "@/lib/post-html";
import styles from "./post-toc.module.css";

type PostTocProps = {
  items: TocItem[];
  onSelect?: (index: number) => void;
};

export function PostToc({ items, onSelect }: Readonly<PostTocProps>) {
  if (items.length < 2) return null;
  return (
    <nav className={styles.toc} aria-labelledby="toc-title">
      <h2 id="toc-title">Neste post</h2>
      <ol>
        {items.map((item, index) => (
          <li key={item.id} data-level={item.level}>
            <a
              href={`#${item.id}`}
              onClick={
                onSelect &&
                ((event) => {
                  event.preventDefault();
                  onSelect(index);
                })
              }
            >
              {item.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
