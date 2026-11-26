import { Types } from "mongoose";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { Video } from "@/models/Video";
import { WatchHistory } from "@/models/WatchHistory";
import { canWatch } from "@/lib/visibility";

const paramsSchema = z.object({
  id: z.string().refine((value) => Types.ObjectId.isValid(value), "Invalid video id"),
});

export async function POST(
  _request: Request,
  context: RouteContext<"/api/videos/[id]/view">,
) {
  try {
    const session = await getSession();
    const { id } = paramsSchema.parse(await context.params);
    await connectDB();

    const video = await Video.findById(id).select("visibility uploader").lean();
    if (!video) return fail("Video not found", 404);
    if (!canWatch(video, session?.userId ?? "")) return fail("Video not found", 404);

    await Video.updateOne({ _id: id }, { $inc: { viewsCount: 1 } });
    if (session) {
      await WatchHistory.updateOne(
        { user: session.userId, video: id },
        { $set: { watchedAt: new Date() }, $setOnInsert: { user: session.userId, video: new Types.ObjectId(id) } },
        { upsert: true },
      );
    }

    const updated = await Video.findById(id).select("viewsCount").lean();
    return ok({ viewsCount: updated?.viewsCount ?? 0 });
  } catch (error) {
    return handleError(error);
  }
}
