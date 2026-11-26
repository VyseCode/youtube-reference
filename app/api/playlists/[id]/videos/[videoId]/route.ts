import { Types } from "mongoose";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { Playlist } from "@/models/Playlist";
import { toPlaylistDTO } from "@/lib/queries";

const paramsSchema = z.object({
  id: z.string().refine((value) => Types.ObjectId.isValid(value), "Invalid playlist id"),
  videoId: z.string().refine((value) => Types.ObjectId.isValid(value), "Invalid video id"),
});

export async function DELETE(
  _request: Request,
  context: RouteContext<"/api/playlists/[id]/videos/[videoId]">,
) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);
    const { id, videoId } = paramsSchema.parse(await context.params);
    await connectDB();

    const playlist = await Playlist.findById(id);
    if (!playlist) return fail("Playlist not found", 404);
    if (playlist.owner.toString() !== session.userId) {
      return fail("You do not own this playlist", 403);
    }

    playlist.videos = playlist.videos.filter(
      (entry) => entry.video.toString() !== videoId,
    ) as typeof playlist.videos;
    await playlist.save();
    return ok({ playlist: await toPlaylistDTO(playlist, session.userId) });
  } catch (error) {
    return handleError(error);
  }
}
