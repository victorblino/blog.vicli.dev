import { denyNonAdmin } from "@/lib/admin";
import {
  deletePost,
  discardChanges,
  findSlugError,
  getAdminPost,
  publishPost,
  saveDraft,
  unpublishPost,
  type WriteResult,
} from "@/lib/admin-posts";
import { effectiveSlug, parseDraft } from "@/lib/drafts";
import { revalidatePath } from "next/cache";

type Context = { params: Promise<{ id: string }> };

// toda página pública lista ou linka outros posts, então qualquer mudança publicada limpa todas
function purgePublicPages() {
  revalidatePath("/", "layout");
}

async function respond(id: string, result: WriteResult = "ok", purge = false) {
  if (purge && result === "ok") purgePublicPages();
  const post = result === "missing" ? null : await getAdminPost(id);
  if (!post) return new Response(null, { status: 404 });

  return Response.json(
    { post, slugError: await findSlugError(post) },
    { status: result === "conflict" ? 409 : 200 },
  );
}

async function readBody(request: Request) {
  const body = await request.json().catch(() => null);
  return typeof body === "object" && body !== null
    ? (body as Record<string, unknown>)
    : {};
}

export async function GET(request: Request, { params }: Context) {
  const denied = await denyNonAdmin(request);
  if (denied) return denied;

  return respond((await params).id);
}

export async function PUT(request: Request, { params }: Context) {
  const denied = await denyNonAdmin(request);
  if (denied) return denied;

  const { id } = await params;
  const { draft, version } = await readBody(request);
  const parsed = parseDraft(draft);
  if (!parsed || typeof version !== "number")
    return new Response(null, { status: 400 });

  return respond(id, await saveDraft(id, version, parsed));
}

export async function POST(request: Request, { params }: Context) {
  const denied = await denyNonAdmin(request);
  if (denied) return denied;

  const { id } = await params;
  const { action, version } = await readBody(request);
  if (typeof version !== "number") return new Response(null, { status: 400 });

  const post = await getAdminPost(id);
  if (!post) return new Response(null, { status: 404 });
  if (post.version !== version) return respond(id, "conflict");

  if (action === "publish") {
    if (!post.title.trim() || (await findSlugError(post)))
      return new Response(null, { status: 422 });
    try {
      return respond(
        id,
        await publishPost(id, version, effectiveSlug(post)),
        true,
      );
    } catch {
      return new Response(null, { status: 422 });
    }
  }
  if (action === "unpublish" && post.published)
    return respond(id, await unpublishPost(id, version), true);
  if (action === "discard" && post.published)
    return respond(id, await discardChanges(id, version));

  return new Response(null, { status: 400 });
}

export async function DELETE(request: Request, { params }: Context) {
  const denied = await denyNonAdmin(request);
  if (denied) return denied;

  const { id } = await params;
  const published = (await getAdminPost(id))?.published;
  await deletePost(id);
  if (published) purgePublicPages();
  return new Response(null, { status: 204 });
}
