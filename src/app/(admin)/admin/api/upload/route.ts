import { NextResponse, type NextRequest } from "next/server";
import { isAdmin } from "@/lib/auth";
import { MAX_UPLOAD_BYTES, imageUrl, newImageKey, normalizeImage, putImage } from "@/lib/storage";

const MAX_FILES_PER_REQUEST = 10;

// Admin-only image upload. Every file is decoded and re-encoded by sharp, so only real
// images are stored (as WebP), whatever the client claims in the filename or MIME type.
export async function POST(request: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Defence in depth on top of SameSite=Lax: reject cross-origin form posts.
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.nextUrl.host) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }

  const files = form.getAll("files").filter((f): f is File => f instanceof File);
  if (files.length === 0 || files.length > MAX_FILES_PER_REQUEST) {
    return NextResponse.json({ error: `Send 1-${MAX_FILES_PER_REQUEST} files` }, { status: 400 });
  }

  const uploaded: { key: string; url: string }[] = [];
  for (const file of files) {
    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: `${file.name}: файл больше 8 МБ` }, { status: 413 });
    }
    let processed: Buffer;
    try {
      processed = await normalizeImage(Buffer.from(await file.arrayBuffer()));
    } catch {
      return NextResponse.json({ error: `${file.name}: это не изображение` }, { status: 415 });
    }
    const key = newImageKey();
    try {
      await putImage(key, processed);
    } catch (error) {
      console.error("[admin] upload failed", error);
      return NextResponse.json({ error: "Не удалось сохранить файл" }, { status: 500 });
    }
    uploaded.push({ key, url: imageUrl(key) });
  }
  return NextResponse.json({ images: uploaded });
}
