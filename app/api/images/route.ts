import { denyNonAdmin } from "@/lib/admin";
import { env } from "cloudflare:workers";

const EXTENSIONS: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/gif": "gif",
  "image/webp": "webp",
  "image/avif": "avif",
};

const MAX_SIZE = 10 * 1024 * 1024;

// O R2 do dev é simulado e não chega ao CDN; a rota [name] serve os arquivos dele.
const publicUrl = (name: string) =>
  process.env.NODE_ENV === "development"
    ? `/api/images/${name}`
    : `https://cdn.vicli.dev/blog/${name}`;

export async function POST(request: Request) {
  const denied = await denyNonAdmin(request);
  if (denied) return denied;

  const file = (await request.formData().catch(() => null))?.get("file");
  if (!(file instanceof File)) return new Response(null, { status: 400 });

  const extension = EXTENSIONS[file.type];
  if (!extension) return new Response(null, { status: 415 });
  if (file.size > MAX_SIZE) return new Response(null, { status: 413 });

  const name = `${crypto.randomUUID()}.${extension}`;
  await env.IMAGES.put(`blog/${name}`, file, {
    httpMetadata: {
      contentType: file.type,
      cacheControl: "public, max-age=31536000, immutable",
    },
  });
  return Response.json({ url: publicUrl(name) }, { status: 201 });
}
