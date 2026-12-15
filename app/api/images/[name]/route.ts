import { env } from "cloudflare:workers";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  if (process.env.NODE_ENV !== "development")
    return new Response(null, { status: 404 });

  const object = await env.IMAGES.get(`blog/${(await params).name}`);
  if (!object) return new Response(null, { status: 404 });

  return new Response(object.body, {
    headers: {
      "content-type":
        object.httpMetadata?.contentType ?? "application/octet-stream",
      "cache-control": "public, max-age=31536000, immutable",
    },
  });
}
