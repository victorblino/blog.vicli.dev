import { slugify } from "@/lib/drafts";
import { lowlight } from "@/lib/lowlight";
import { toHtml } from "hast-util-to-html";

export type TocItem = { id: string; text: string; level: number };

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  "#39": "'",
  nbsp: " ",
};

const decode = (html: string) =>
  html.replace(
    /&(#?\w+);/g,
    (entity, name: string) => ENTITIES[name] ?? entity,
  );

function highlightCode(html: string) {
  return html.replace(
    /<pre><code(?: class="language-([\w+-]+)")?>([\s\S]*?)<\/code><\/pre>/g,
    (_, language: string | undefined, code: string) => {
      const text = decode(code);
      const tree =
        language && lowlight.registered(language)
          ? lowlight.highlight(language, text)
          : lowlight.highlightAuto(text);
      const className = language ? `hljs language-${language}` : "hljs";
      return `<pre><code class="${className}">${toHtml(tree)}</code></pre>`;
    },
  );
}

function addHeadingIds(html: string) {
  const used = new Map<string, number>();
  const toc: TocItem[] = [];
  const result = html.replace(
    /<h([234])([^>]*)>([\s\S]*?)<\/h\1>/g,
    (_, level: string, attributes: string, inner: string) => {
      const text = decode(inner.replace(/<[^<>]*>/g, "")).trim();
      const base = slugify(text) || "secao";
      const count = (used.get(base) ?? 0) + 1;
      used.set(base, count);
      const id = count > 1 ? `${base}-${count}` : base;
      if (level !== "4") toc.push({ id, text, level: Number(level) });
      return `<h${level} id="${id}"${attributes}>${inner}</h${level}>`;
    },
  );
  return { html: result, toc };
}

export const tableOfContents = (html: string) => addHeadingIds(html).toc;

export const renderPostHtml = (html: string) =>
  addHeadingIds(highlightCode(html));

export function excerpt(html: string, max = 155) {
  const text = decode(
    [...html.matchAll(/<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/g)]
      .map(([, inner]) => inner.replace(/<[^<>]*>/g, ""))
      .join(" "),
  )
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const end = cut.slice(0, cut.lastIndexOf(" ")).replace(/[,.;:!?—–-]$/, "");
  return `${end.trimEnd()}…`;
}
