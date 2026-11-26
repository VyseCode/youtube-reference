import { Types } from "mongoose";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { fail, handleError, ok, readJson } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { Playlist } from "@/models/Playlist";
import { Video } from "@/models/Video";
import { canWatch } from "@/lib/visibility";
import { toPlaylistDTO } from "@/lib/queries";

const paramsSchema = z.object({
  id: z.string().refine((value) => Types.ObjectId.isValid(value), "Invalid playlist id"),
});

const bodySchema = z.object({
  videoId: z.string().refine((value) => Types.ObjectId.isValid(value), "Invalid video id"),
});

export async function POST(
  request: Request,
  context: RouteContext<"/api/playlists/[id]/videos">,
) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);
    const { id } = paramsSchema.parse(await context.params);
    const { videoId } = bodySchema.parse(await readJson(request));
    await connectDB();

    const playlist = await Playlist.findById(id);
    if (!playlist) return fail("Playlist not found", 404);
    if (playlist.owner.toString() !== session.userId) {
      return fail("You do not own this playlist", 403);
    }

    const video = await Video.findById(videoId).select("visibility uploader").lean();
    if (!video || !canWatch(video, session.userId)) return fail("Video not found", 404);
    if (playlist.videos.some((entry) => entry.video.toString() === videoId)) {
      return fail("Video is already in this playlist", 409);
    }

    playlist.set("videos", [
      ...playlist.videos,
      { video: new Types.ObjectId(videoId), addedAt: new Date() },
    ]);
    await playlist.save();
    return ok({ playlist: await toPlaylistDTO(playlist, session.userId) }, 201);
  } catch (error) {
    return handleError(error);
  }
}
