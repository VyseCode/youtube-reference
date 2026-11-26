import { Types } from "mongoose";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { fail, handleError, ok, readJson } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { Video } from "@/models/Video";
import { Channel } from "@/models/Channel";
import { toVideoDTOs, type LeanVideo } from "@/lib/queries";
import { canWatch } from "@/lib/visibility";
import { removeMedia } from "@/lib/media";
import { Comment } from "@/models/Comment";
import { CommentLike } from "@/models/CommentLike";
import { Playlist } from "@/models/Playlist";
import { VideoReaction } from "@/models/VideoReaction";
import { WatchHistory } from "@/models/WatchHistory";

const paramsSchema = z.object({
  id: z.string().refine((value) => Types.ObjectId.isValid(value), "Invalid video id"),
});

const updateSchema = z
  .object({
    title: z.string().trim().min(3).max(200).optional(),
    description: z.string().max(10000).optional(),
    tags: z.string().max(500).optional(),
    visibility: z.enum(["public", "unlisted", "private"]).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, "Provide at least one field");

export async function GET(
  _request: Request,
  context: RouteContext<"/api/videos/[id]">,
) {
  try {
    const session = await getSession();
    const { id } = paramsSchema.parse(await context.params);
    await connectDB();
    const video = await Video.findById(id)
      .populate("channel", "name handle avatarUrl")
      .lean();
    if (!video) return fail("Video not found", 404);
    if (!canWatch(video, session?.userId ?? "")) return fail("Video not found", 404);

    const [dto] = await toVideoDTOs([video as unknown as LeanVideo], session?.userId ?? "");
    return ok({ video: dto });
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(
  request: Request,
  context: RouteContext<"/api/videos/[id]">,
) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);

    const { id } = paramsSchema.parse(await context.params);
    const body = updateSchema.parse(await readJson(request));
    await connectDB();

    const video = await Video.findById(id);
    if (!video) return fail("Video not found", 404);
    if (video.uploader.toString() !== session.userId) {
      return fail("You do not own this video", 403);
    }

    if (body.title !== undefined) video.title = body.title;
    if (body.description !== undefined) video.description = body.description;
    if (body.visibility !== undefined) video.visibility = body.visibility;
    if (body.tags !== undefined) {
      video.tags = body.tags
        .split(",")
        .map((tag) => tag.trim().toLowerCase())
        .filter(Boolean)
        .slice(0, 12);
    }
    await video.save();

    const updated = await Video.findById(id)
      .populate("channel", "name handle avatarUrl")
      .lean();
    const [dto] = await toVideoDTOs([updated as unknown as LeanVideo], session.userId);
    return ok({ video: dto });
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(
  _request: Request,
  context: RouteContext<"/api/videos/[id]">,
) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);

    const { id } = paramsSchema.parse(await context.params);
    await connectDB();

    const video = await Video.findById(id);
    if (!video) return fail("Video not found", 404);
    if (video.uploader.toString() !== session.userId) {
      return fail("You do not own this video", 403);
    }

    const commentIds = (await Comment.find({ video: id }).select("_id").lean()).map(
      (comment) => comment._id,
    );
    await Promise.all([
      Comment.deleteMany({ video: id }),
      CommentLike.deleteMany({ comment: { $in: commentIds } }),
      VideoReaction.deleteMany({ video: id }),
      WatchHistory.deleteMany({ video: id }),
      Playlist.updateMany({ videos: { $elemMatch: { video: video._id } } }, { $pull: { videos: { video: video._id } } }),
      Channel.updateOne(
        { _id: video.channel },
        { $inc: { videosCount: -1 } },
      ),
    ]);
    await Video.deleteOne({ _id: id });
    if (video.mediaName) await removeMedia(video.mediaName);

    return ok({ ok: true });
  } catch (error) {
    return handleError(error);
  }
}
