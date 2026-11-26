import fs from "node:fs/promises";
import path from "node:path";

export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

export const ALLOWED_MIME_TYPES = new Set([
  "video/mp4",
  "video/webm",
  "video/ogg",
  "video/quicktime",
]);

export const STORAGE_DIR = path.join(process.cwd(), "storage");

export function extensionForMime(mimeType: string): string {
  switch (mimeType) {
    case "video/webm":
      return "webm";
    case "video/ogg":
      return "ogv";
    case "video/quicktime":
      return "mov";
    default:
      return "mp4";
  }
}

export async function saveMedia(videoId: string, file: File): Promise<string> {
  await fs.mkdir(STORAGE_DIR, { recursive: true });
  const mediaName = `${videoId}.${extensionForMime(file.type)}`;
  await fs.writeFile(path.join(STORAGE_DIR, mediaName), Buffer.from(await file.arrayBuffer()));
  return mediaName;
}

export async function removeMedia(mediaName: string): Promise<void> {
  const safeName = path.basename(mediaName);
  try {
    await fs.unlink(path.join(STORAGE_DIR, safeName));
  } catch {
    return;
  }
}

export async function readMedia(mediaName: string): Promise<Buffer | null> {
  const safeName = path.basename(mediaName);
  try {
    return await fs.readFile(path.join(STORAGE_DIR, safeName));
  } catch {
    return null;
  }
}
