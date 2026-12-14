export type Draft = {
  title: string;
  slug: string;
  tags: string[];
  coverSrc: string | null;
  coverAlt: string;
  html: string;
};

export type AdminPost = Draft & {
  id: string;
  published: Draft | null;
  publishedAt: string | null;
  updatedAt: string | null;
  editedAt: string;
  version: number;
};

export type AdminListItem = {
  id: string;
  title: string;
  publishedAt: string | null;
  editedAt: string;
  changed: boolean;
};

export const deleteConfirm = (title: string, published: boolean) => ({
  title: published ? "Excluir post?" : "Excluir rascunho?",
  text: published
    ? `“${title}” sai do blog e não dá para desfazer. As imagens continuam no CDN.`
    : `“${title}” é apagado e não dá para desfazer. As imagens continuam no CDN.`,
  confirm: published ? "Excluir post" : "Excluir rascunho",
  danger: true,
});

export type SlugError = { slug: string; message: string };

const RESERVED_SLUGS = new Set(["admin", "api", "en"]);

export function slugify(title: string) {
  return title
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .slice(0, 80)
    .trim()
    .replaceAll(" ", "-");
}

export const effectiveSlug = (draft: Draft) =>
  draft.slug || slugify(draft.title);

export function slugFormatError(slug: string) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))
    return "Use só letras minúsculas, números e hífen.";
  if (RESERVED_SLUGS.has(slug)) return "Esse endereço é reservado do blog.";
  return null;
}

export function hasUnpublishedChanges(draft: Draft, published: Draft | null) {
  if (!published) return false;
  return (
    draft.title !== published.title ||
    draft.slug !== published.slug ||
    draft.tags.join("\n") !== published.tags.join("\n") ||
    draft.coverSrc !== published.coverSrc ||
    draft.coverAlt !== published.coverAlt ||
    draft.html !== published.html
  );
}

export function normalizeTag(text: string) {
  return text.trim().toLowerCase().replace(/\s+/g, "-").slice(0, 40);
}

const isSafeSrc = (src: unknown) =>
  src === null ||
  (typeof src === "string" && /^(https:\/\/|\/(?!\/))/.test(src));

export function parseDraft(value: unknown): Draft | null {
  if (typeof value !== "object" || value === null) return null;
  const { title, slug, tags, coverSrc, coverAlt, html } = value as Record<
    string,
    unknown
  >;
  if (
    typeof title !== "string" ||
    typeof slug !== "string" ||
    typeof coverAlt !== "string" ||
    typeof html !== "string" ||
    html.length > 1_000_000 ||
    !Array.isArray(tags) ||
    !tags.every((tag) => typeof tag === "string") ||
    !isSafeSrc(coverSrc)
  )
    return null;

  return {
    title: title.slice(0, 300),
    slug: slug.slice(0, 100),
    tags: [...new Set(tags.map(normalizeTag).filter(Boolean))].slice(0, 20),
    coverSrc: coverSrc as string | null,
    coverAlt: coverAlt.slice(0, 500),
    html,
  };
}

// shortcut: conta as tags HTML como palavras, aceitável para estimar minutos
export const readingTime = (html: string) =>
  Math.max(1, Math.round(html.split(/\s+/).length / 200));
