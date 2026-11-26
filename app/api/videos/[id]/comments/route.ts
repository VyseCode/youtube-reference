import { Types } from "mongoose";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { fail, handleError, ok, readJson } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { Video } from "@/models/Video";
import { Comment } from "@/models/Comment";
import { getCommentsTree } from "@/lib/queries";
import { canWatch } from "@/lib/visibility";

const paramsSchema = z.object({
  id: z.string().refine((value) => Types.ObjectId.isValid(value), "Invalid video id"),
});

const bodySchema = z.object({
  content: z.string().trim().min(1, "Write a comment first").max(3000),
  parentId: z.string().regex(/^[a-f0-9]{24}$/i, "Invalid parent comment").optional(),
});

export async function GET(
  _request: Request,
  context: RouteContext<"/api/videos/[id]/comments">,
) {
  try {
    const session = await getSession();
    const { id } = paramsSchema.parse(await context.params);
    await connectDB();
    const video = await Video.findById(id).select("visibility uploader").lean();
    if (!video) return fail("Video not found", 404);
    if (!canWatch(video, session?.userId ?? "")) return fail("Video not found", 404);
    return ok({ comments: await getCommentsTree(id, session?.userId ?? "") });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(
  request: Request,
  context: RouteContext<"/api/videos/[id]/comments">,
) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);

    const { id } = paramsSchema.parse(await context.params);
    const body = bodySchema.parse(await readJson(request));
    await connectDB();

    const video = await Video.findById(id).select("visibility uploader").lean();
    if (!video) return fail("Video not found", 404);
    if (!canWatch(video, session?.userId ?? "")) return fail("Video not found", 404);

    if (body.parentId) {
      const parent = await Comment.findOne({ _id: body.parentId, video: id }).select("_id").lean();
      if (!parent) return fail("Parent comment not found", 404);
    }

    const comment = await Comment.create({
      video: id,
      author: session.userId,
      content: body.content,
      parent: body.parentId ? new Types.ObjectId(body.parentId) : null,
    });
    await Video.updateOne({ _id: id }, { $inc: { commentsCount: 1 } });

    return ok(
      {
        comment: {
          id: comment._id.toString(),
          content: comment.content,
          createdAt: comment.createdAt.toISOString(),
          parentId: comment.parent?.toString() ?? null,
        },
      },
      201,
    );
  } catch (error) {
    return handleError(error);
  }
}
