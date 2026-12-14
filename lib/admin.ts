import { auth } from "@/lib/auth";
import { env } from "cloudflare:workers";

async function adminStatus(headers: Headers) {
  const session = await auth.api.getSession({ headers });
  if (!session) return 401;

  const account = await env.DB.prepare(
    `select 1 from "account" where "userId" = ? and "providerId" = 'twitch' and "accountId" = ?`,
  )
    .bind(session.user.id, env.ADMIN_TWITCH_ID)
    .first();
  return account ? 200 : 403;
}

export async function denyNonAdmin(request: Request) {
  const status = await adminStatus(request.headers);
  return status === 200 ? null : new Response(null, { status });
}
