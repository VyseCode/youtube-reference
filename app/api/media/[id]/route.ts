import { Types } from "mongoose";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { fail, handleError } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { Video } from "@/models/Video";
import { canWatch } from "@/lib/visibility";
import { readMedia } from "@/lib/media";

const paramsSchema = z.object({
  id: z.string().refine((value) => Types.ObjectId.isValid(value), "Invalid media id"),
});

export async function GET(
  request: Request,
  context: RouteContext<"/api/media/[id]">,
) {
  try {
    const { id } = paramsSchema.parse(await context.params);
    const session = await getSession();
    await connectDB();

    const video = await Video.findById(id)
      .select("visibility uploader mediaName mimeType sizeBytes")
      .lean();
    if (!video) return fail("Media not found", 404);
    if (!canWatch(video, session?.userId ?? "")) return fail("Media not found", 404);

    const bytes = await readMedia(video.mediaName ?? "");
    if (!bytes) return fail("Media file is missing", 404);

    const mimeType = video.mimeType || "video/mp4";
    const headers = new Headers({
      "Content-Type": mimeType,
      "Accept-Ranges": "bytes",
      "Cache-Control": "private, max-age=3600",
      "Content-Disposition": `inline; filename="${video.mediaName}"`,
    });

    const rangeHeader = request.headers.get("range");
    if (rangeHeader) {
      const match = /bytes=(\d*)-(\d*)/.exec(rangeHeader);
      if (!match || (!match[1] && !match[2])) {
        headers.set("Content-Range", `bytes */${bytes.length}`);
        return new Response(null, { status: 416, headers });
      }
      const start = match[1] ? Number(match[1]) : 0;
      const end = match[2] ? Number(match[2]) : bytes.length - 1;
      if (start >= bytes.length || end < start) {
        headers.set("Content-Range", `bytes */${bytes.length}`);
        return new Response(null, { status: 416, headers });
      }
      const safeEnd = Math.min(end, bytes.length - 1);
      const chunk = new Uint8Array(bytes.subarray(start, safeEnd + 1));
      headers.set("Content-Length", String(chunk.length));
      headers.set("Content-Range", `bytes ${start}-${safeEnd}/${bytes.length}`);
      return new Response(chunk, { status: 206, headers });
    }

    headers.set("Content-Length", String(bytes.length));
    return new Response(new Uint8Array(bytes), { status: 200, headers });
  } catch (error) {
    return handleError(error);
  }
}
