import { Types } from "mongoose";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { fail, handleError, ok, readJson } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { Video } from "@/models/Video";
import { VideoReaction } from "@/models/VideoReaction";
import { canWatch } from "@/lib/visibility";
import type { ReactionValue } from "@/lib/types";

const paramsSchema = z.object({
  id: z.string().refine((value) => Types.ObjectId.isValid(value), "Invalid video id"),
});

const bodySchema = z.object({
  value: z.enum(["like", "dislike"]),
});

export async function POST(
  request: Request,
  context: RouteContext<"/api/videos/[id]/reaction">,
) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);

    const { id } = paramsSchema.parse(await context.params);
    const { value } = bodySchema.parse(await readJson(request));
    await connectDB();

    const video = await Video.findById(id).select("visibility uploader").lean();
    if (!video) return fail("Video not found", 404);
    if (!canWatch(video, session?.userId ?? "")) return fail("Video not found", 404);

    const existing = await VideoReaction.findOne({ video: id, user: session.userId });
    let reaction: ReactionValue | null;

    if (!existing) {
      await VideoReaction.create({ video: id, user: session.userId, value });
      await Video.updateOne({ _id: id }, { $inc: { [`${value}sCount`]: 1 } });
      reaction = value;
    } else if (existing.value === value) {
      await existing.deleteOne();
      await Video.updateOne(
        { _id: id, [`${value}sCount`]: { $gt: 0 } },
        { $inc: { [`${value}sCount`]: -1 } },
      );
      reaction = null;
    } else {
      const oldValue = existing.value;
      existing.value = value;
      await existing.save();
      await Video.updateOne(
        { _id: id, [`${oldValue}sCount`]: { $gt: 0 } },
        { $inc: { [`${oldValue}sCount`]: -1, [`${value}sCount`]: 1 } },
      );
      reaction = value;
    }

    const updated = await Video.findById(id).select("likesCount dislikesCount").lean();
    return ok({
      reaction,
      likesCount: updated?.likesCount ?? 0,
      dislikesCount: updated?.dislikesCount ?? 0,
    });
  } catch (error) {
    return handleError(error);
  }
}
