import { Types } from "mongoose";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { WatchHistory } from "@/models/WatchHistory";

const paramsSchema = z.object({
  videoId: z.string().refine((value) => Types.ObjectId.isValid(value), "Invalid video id"),
});

export async function DELETE(
  _request: Request,
  context: RouteContext<"/api/history/[videoId]">,
) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);
    const { videoId } = paramsSchema.parse(await context.params);
    await connectDB();
    await WatchHistory.deleteOne({ user: session.userId, video: videoId });
    return ok({ ok: true });
  } catch (error) {
    return handleError(error);
  }
}
