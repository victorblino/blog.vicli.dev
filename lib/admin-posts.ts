import { shortDate } from "@/lib/dates";
import {
  effectiveSlug,
  hasUnpublishedChanges,
  slugFormatError,
  type AdminListItem,
  type AdminPost,
  type Draft,
} from "@/lib/drafts";
import { sanitizeHtml } from "@/lib/sanitize";
import { env } from "cloudflare:workers";

type PostRow = {
  id: string;
  slug: string;
  title: string;
  tags: string;
  coverSrc: string | null;
  coverAlt: string;
  html: string;
  publishedSlug: string | null;
  publishedTitle: string | null;
  publishedTags: string | null;
  publishedCoverSrc: string | null;
  publishedCoverAlt: string | null;
  publishedHtml: string | null;
  publishedAt: string | null;
  updatedAt: string | null;
  editedAt: string;
  version: number;
};

function toAdminPost(row: PostRow): AdminPost {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    tags: JSON.parse(row.tags),
    coverSrc: row.coverSrc,
    coverAlt: row.coverAlt,
    html: row.html,
    published:
      row.publishedSlug === null
        ? null
        : {
            title: row.publishedTitle ?? "",
            slug: row.publishedSlug,
            tags: JSON.parse(row.publishedTags ?? "[]"),
            coverSrc: row.publishedCoverSrc,
            coverAlt: row.publishedCoverAlt ?? "",
            html: row.publishedHtml ?? "",
          },
    publishedAt: row.publishedAt,
    updatedAt: row.updatedAt,
    editedAt: row.editedAt,
    version: row.version,
  };
}

// shortcut: lê o html de todos os posts para comparar rascunho e publicado, trocar por comparação no SQL se a lista ficar lenta
export async function listPosts(): Promise<AdminListItem[]> {
  const { results } = await env.DB.prepare(
    `select * from "post" order by "publishedAt" is not null, "publishedAt" desc, "editedAt" desc`,
  ).all<PostRow>();
  return results.map(toAdminPost).map((post) => ({
    id: post.id,
    title: post.title,
    publishedAt: post.publishedAt?.slice(0, 10) ?? null,
    editedAt: post.editedAt,
    changed: hasUnpublishedChanges(post, post.published),
  }));
}

export async function getAdminPost(id: string) {
  const row = await env.DB.prepare(`select * from "post" where "id" = ?`)
    .bind(id)
    .first<PostRow>();
  return row ? toAdminPost(row) : null;
}

export async function createPost() {
  const id = crypto.randomUUID();
  await env.DB.prepare(`insert into "post" ("id", "editedAt") values (?, ?)`)
    .bind(id, new Date().toISOString())
    .run();
  return id;
}

export async function findSlugError(post: AdminPost) {
  const slug = effectiveSlug(post);
  if (!slug) return null;

  const formatError = slugFormatError(slug);
  if (formatError) return { slug, message: formatError };

  const other = await env.DB.prepare(
    `select "title", "publishedTitle", "publishedAt" from "post"
     where "id" != ?1 and ("publishedSlug" = ?2 or "slug" = ?2) limit 1`,
  )
    .bind(post.id, slug)
    .first<Pick<PostRow, "title" | "publishedTitle" | "publishedAt">>();
  if (!other) return null;

  const message = other.publishedAt
    ? `Já existe um post com esse endereço: “${other.publishedTitle}”, de ${shortDate(other.publishedAt.slice(0, 10))} ${other.publishedAt.slice(0, 4)}.`
    : `Já existe um rascunho com esse endereço: “${other.title || "Sem título"}”.`;
  return { slug, message };
}

export type WriteResult = "ok" | "conflict" | "missing";

async function update(
  id: string,
  version: number,
  set: string,
  values: unknown[] = [],
): Promise<WriteResult> {
  const { meta } = await env.DB.prepare(
    `update "post" set ${set}, "version" = "version" + 1 where "id" = ? and "version" = ?`,
  )
    .bind(...values, id, version)
    .run();
  if (meta.changes > 0) return "ok";

  const exists = await env.DB.prepare(`select 1 from "post" where "id" = ?`)
    .bind(id)
    .first();
  return exists ? "conflict" : "missing";
}

export const saveDraft = (id: string, version: number, draft: Draft) =>
  update(
    id,
    version,
    `"title" = ?, "slug" = ?, "tags" = ?, "coverSrc" = ?, "coverAlt" = ?, "html" = ?, "editedAt" = ?`,
    [
      draft.title,
      draft.slug,
      JSON.stringify(draft.tags),
      draft.coverSrc,
      draft.coverAlt,
      sanitizeHtml(draft.html),
      new Date().toISOString(),
    ],
  );

export const publishPost = (id: string, version: number, slug: string) =>
  update(
    id,
    version,
    `"slug" = ?1, "publishedSlug" = ?1, "publishedTitle" = "title", "publishedTags" = "tags",
     "publishedCoverSrc" = "coverSrc", "publishedCoverAlt" = "coverAlt", "publishedHtml" = "html",
     "publishedAt" = coalesce("publishedAt", ?2),
     "updatedAt" = case when "publishedAt" is null then null else ?2 end`,
    [slug, new Date().toISOString()],
  );

export const unpublishPost = (id: string, version: number) =>
  update(
    id,
    version,
    `"publishedSlug" = null, "publishedTitle" = null, "publishedTags" = null, "publishedCoverSrc" = null,
     "publishedCoverAlt" = null, "publishedHtml" = null, "publishedAt" = null, "updatedAt" = null`,
  );

export const discardChanges = (id: string, version: number) =>
  update(
    id,
    version,
    `"slug" = "publishedSlug", "title" = "publishedTitle", "tags" = "publishedTags", "coverSrc" = "publishedCoverSrc",
     "coverAlt" = "publishedCoverAlt", "html" = "publishedHtml"`,
  );

export async function deletePost(id: string) {
  await env.DB.prepare(`delete from "post" where "id" = ?`).bind(id).run();
}

export async function findPostId(publishedSlug: string) {
  const row = await env.DB.prepare(
    `select "id" from "post" where "publishedSlug" = ?`,
  )
    .bind(publishedSlug)
    .first<{ id: string }>();
  return row?.id ?? null;
}

export async function listTags() {
  const { results } = await env.DB.prepare(
    `select distinct "value" from "post", json_each("post"."tags") order by "value"`,
  ).all<{ value: string }>();
  return results.map(({ value }) => value);
}
