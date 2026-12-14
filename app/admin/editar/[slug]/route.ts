import { denyNonAdmin } from "@/lib/admin";
import { findPostId } from "@/lib/admin-posts";
import { redirect } from "next/navigation";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const denied = await denyNonAdmin(request);
  const id = denied ? null : await findPostId((await params).slug);
  redirect(id ? `/admin/${id}` : "/admin");
}
