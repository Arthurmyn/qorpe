import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { del as blobDelete, put as blobPut } from "@vercel/blob";
import sharp from "sharp";

/**
 * Image storage with two drivers, chosen by STORAGE_DRIVER:
 *  - "local" (default): files in UPLOADS_DIR, served by /uploads/[...path]. Dev / single VPS with a persistent disk.
 *  - "blob": Vercel Blob (BLOB_READ_WRITE_TOKEN, set automatically when a Blob store is connected to the project).
 *  - "s3": any S3-compatible bucket (AWS S3, Cloudflare R2, ...). The other option on serverless hosts.
 * Without STORAGE_DRIVER, a BLOB_READ_WRITE_TOKEN selects "blob".
 */

import { IMAGE_KEY_PATTERN } from "@/lib/storage-keys";

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

const driver: "local" | "s3" | "blob" =
  process.env.STORAGE_DRIVER === "s3"
    ? "s3"
    : process.env.STORAGE_DRIVER === "blob" || (!process.env.STORAGE_DRIVER && process.env.BLOB_READ_WRITE_TOKEN)
      ? "blob"
      : "local";

/** Public base URL of the Blob store: BLOB_PUBLIC_URL, else derived from the token (vercel_blob_rw_<storeId>_...). */
function blobBase(): string {
  const explicit = process.env.BLOB_PUBLIC_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  const storeId = process.env.BLOB_READ_WRITE_TOKEN?.split("_")[3];
  if (!storeId) throw new Error("Set BLOB_PUBLIC_URL or a valid BLOB_READ_WRITE_TOKEN");
  return `https://${storeId.toLowerCase()}.public.blob.vercel-storage.com`;
}

export function uploadsRoot(): string {
  return path.resolve(/*turbopackIgnore: true*/ process.env.UPLOADS_DIR ?? path.join(/*turbopackIgnore: true*/ process.cwd(), "uploads"));
}

let s3Client: S3Client | undefined;
function s3(): S3Client {
  if (!s3Client) {
    s3Client = new S3Client({
      region: process.env.S3_REGION ?? "auto",
      endpoint: process.env.S3_ENDPOINT || undefined,
      credentials: {
        accessKeyId: required("S3_ACCESS_KEY_ID"),
        secretAccessKey: required("S3_SECRET_ACCESS_KEY"),
      },
    });
  }
  return s3Client;
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable ${name}`);
  return value;
}

export function newImageKey(): string {
  return `products/${randomBytes(16).toString("hex")}.webp`;
}

/** Public URL of a stored image. */
export function imageUrl(key: string): string {
  if (driver === "blob") return `${blobBase()}/${key}`;
  if (driver === "s3") {
    return `${required("S3_PUBLIC_URL").replace(/\/$/, "")}/${key}`;
  }
  return `/uploads/${key}`;
}

/** Decode, auto-rotate, downscale and re-encode as WebP. Throws if the input is not a valid image. */
export async function normalizeImage(input: Buffer): Promise<Buffer> {
  return sharp(input, { limitInputPixels: 50_000_000 })
    .rotate()
    .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();
}

export async function putImage(key: string, data: Buffer): Promise<void> {
  if (!IMAGE_KEY_PATTERN.test(key)) throw new Error("Invalid image key");
  if (driver === "blob") {
    await blobPut(key, data, {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "image/webp",
      cacheControlMaxAge: 31536000,
    });
    return;
  }
  if (driver === "s3") {
    await s3().send(
      new PutObjectCommand({
        Bucket: required("S3_BUCKET"),
        Key: key,
        Body: data,
        ContentType: "image/webp",
        CacheControl: "public, max-age=31536000, immutable",
      }),
    );
    return;
  }
  const target = path.join(/*turbopackIgnore: true*/ uploadsRoot(), key);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, data);
}

export async function readLocalImage(key: string): Promise<Buffer | null> {
  if (!IMAGE_KEY_PATTERN.test(key)) return null;
  try {
    return await readFile(path.join(/*turbopackIgnore: true*/ uploadsRoot(), key));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

/** Best-effort removal; failures are logged, never thrown (a leaked file must not block a save). */
export async function deleteImage(key: string): Promise<void> {
  if (!IMAGE_KEY_PATTERN.test(key)) return;
  try {
    if (driver === "blob") {
      await blobDelete(`${blobBase()}/${key}`);
    } else if (driver === "s3") {
      await s3().send(new DeleteObjectCommand({ Bucket: required("S3_BUCKET"), Key: key }));
    } else {
      await unlink(path.join(/*turbopackIgnore: true*/ uploadsRoot(), key));
    }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return;
    console.error(`[storage] failed to delete ${key}:`, error);
  }
}
