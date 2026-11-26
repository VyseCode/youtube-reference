import { Types } from "mongoose";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { fail, handleError, ok, readJson } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { Playlist } from "@/models/Playlist";
import { toPlaylistDTO } from "@/lib/queries";

const paramsSchema = z.object({
  id: z.string().refine((value) => Types.ObjectId.isValid(value), "Invalid playlist id"),
});

const bodySchema = z.object({
  orderedIds: z
    .array(z.string().refine((value) => Types.ObjectId.isValid(value), "Invalid entry id"))
    .min(0)
    .max(500),
});

export async function PATCH(
  request: Request,
  context: RouteContext<"/api/playlists/[id]/reorder">,
) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);
    const { id } = paramsSchema.parse(await context.params);
    const { orderedIds } = bodySchema.parse(await readJson(request));
    await connectDB();

    const playlist = await Playlist.findById(id);
    if (!playlist) return fail("Playlist not found", 404);
    if (playlist.owner.toString() !== session.userId) {
      return fail("You do not own this playlist", 403);
    }

    const currentIds = playlist.videos.map((entry) => entry._id.toString());
    const unique = new Set(orderedIds);
    if (
      unique.size !== orderedIds.length ||
      orderedIds.length !== currentIds.length ||
      orderedIds.some((entryId) => !currentIds.includes(entryId))
    ) {
      return fail("orderedIds must contain every playlist entry exactly once", 400);
    }

    const byId = new Map(playlist.videos.map((entry) => [entry._id.toString(), entry]));
    playlist.set(
      "videos",
      orderedIds.map((entryId) => byId.get(entryId)),
    );
    await playlist.save();
    return ok({ playlist: await toPlaylistDTO(playlist, session.userId) });
  } catch (error) {
    return handleError(error);
  }
}
