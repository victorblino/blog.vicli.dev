import { denyNonAdmin } from "@/lib/admin";
import { env } from "cloudflare:workers";

const EXTENSIONS: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/gif": "gif",
  "image/webp": "webp",
  "image/avif": "avif",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
  "video/ogg": "ogv",
};

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
// A Cloudflare recusa requisições acima de 100 MB nos planos Free e Pro.
const MAX_VIDEO_SIZE = 95 * 1024 * 1024;

// O R2 do dev é simulado e não chega ao CDN; a rota [name] serve os arquivos dele.
const publicUrl = (name: string) =>
  process.env.NODE_ENV === "development"
    ? `/api/images/${name}`
    : `https://cdn.vicli.dev/blog/${name}`;

export async function POST(request: Request) {
  const denied = await denyNonAdmin(request);
  if (denied) return denied;

  const type = request.headers.get("content-type") ?? "";
  const extension = EXTENSIONS[type];
  if (!extension) return new Response(null, { status: 415 });

  const size = Number(request.headers.get("content-length"));
  if (!size || !request.body) return new Response(null, { status: 411 });
  const max = type.startsWith("video/") ? MAX_VIDEO_SIZE : MAX_IMAGE_SIZE;
  if (size > max) return new Response(null, { status: 413 });

  const name = `${crypto.randomUUID()}.${extension}`;
  await env.IMAGES.put(`blog/${name}`, request.body, {
    httpMetadata: {
      contentType: type,
      cacheControl: "public, max-age=31536000, immutable",
    },
  });
  return Response.json({ url: publicUrl(name) }, { status: 201 });
}
