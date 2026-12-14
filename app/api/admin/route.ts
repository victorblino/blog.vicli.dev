import { denyNonAdmin } from "@/lib/admin";

export async function GET(request: Request) {
  return (await denyNonAdmin(request)) ?? new Response(null, { status: 204 });
}
