import { denyNonAdmin } from "@/lib/admin";
import { listTags } from "@/lib/admin-posts";

export async function GET(request: Request) {
  const denied = await denyNonAdmin(request);
  if (denied) return denied;

  return Response.json(await listTags());
}
