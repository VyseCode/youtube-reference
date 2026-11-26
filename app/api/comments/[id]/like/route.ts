import { Types } from "mongoose";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { Comment } from "@/models/Comment";
import { CommentLike } from "@/models/CommentLike";

const paramsSchema = z.object({
  id: z.string().refine((value) => Types.ObjectId.isValid(value), "Invalid comment id"),
});

export async function POST(
  _request: Request,
  context: RouteContext<"/api/comments/[id]/like">,
) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);

    const { id } = paramsSchema.parse(await context.params);
    await connectDB();

    const comment = await Comment.findById(id).select("_id").lean();
    if (!comment) return fail("Comment not found", 404);

    const existing = await CommentLike.findOne({ comment: id, user: session.userId });
    let liked: boolean;
    if (existing) {
      await existing.deleteOne();
      await Comment.updateOne(
        { _id: id, likesCount: { $gt: 0 } },
        { $inc: { likesCount: -1 } },
      );
      liked = false;
    } else {
      await CommentLike.create({ comment: id, user: session.userId });
      await Comment.updateOne({ _id: id }, { $inc: { likesCount: 1 } });
      liked = true;
    }

    const updated = await Comment.findById(id).select("likesCount").lean();
    return ok({ liked, likesCount: updated?.likesCount ?? 0 });
  } catch (error) {
    return handleError(error);
  }
}
