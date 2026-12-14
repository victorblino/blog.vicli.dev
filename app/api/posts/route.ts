import { denyNonAdmin } from "@/lib/admin";
import { createPost, listPosts } from "@/lib/admin-posts";

export async function GET(request: Request) {
  const denied = await denyNonAdmin(request);
  if (denied) return denied;

  return Response.json(await listPosts());
}

export async function POST(request: Request) {
  const denied = await denyNonAdmin(request);
  if (denied) return denied;

  return Response.json({ id: await createPost() }, { status: 201 });
}
