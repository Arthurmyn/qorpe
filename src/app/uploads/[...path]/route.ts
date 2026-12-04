import { readLocalImage } from "@/lib/storage";

// Serves locally stored product images (STORAGE_DRIVER=local). Keys are validated
// against a strict pattern in readLocalImage, which also rules out path traversal.
export async function GET(
  _request: Request,
  ctx: RouteContext<"/uploads/[...path]">,
) {
  const { path } = await ctx.params;
  const data = await readLocalImage(path.join("/"));
  if (!data) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
