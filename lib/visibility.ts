export function canWatch(
  video: { visibility: string; uploader: { toString(): string } },
  viewerId: string,
): boolean {
  if (video.visibility === "public" || video.visibility === "unlisted") return true;
  return Boolean(viewerId && video.uploader.toString() === viewerId);
}
