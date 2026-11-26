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

const updateSchema = z
  .object({
    name: z.string().trim().min(1).max(120).optional(),
    description: z.string().max(2000).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, "Provide at least one field");

export async function GET(
  _request: Request,
  context: RouteContext<"/api/playlists/[id]">,
) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);
    const { id } = paramsSchema.parse(await context.params);
    await connectDB();

    const playlist = await Playlist.findById(id);
    if (!playlist) return fail("Playlist not found", 404);
    if (playlist.owner.toString() !== session.userId) {
      return fail("You do not own this playlist", 403);
    }
    return ok({ playlist: await toPlaylistDTO(playlist, session.userId) });
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(
  request: Request,
  context: RouteContext<"/api/playlists/[id]">,
) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);
    const { id } = paramsSchema.parse(await context.params);
    const body = updateSchema.parse(await readJson(request));
    await connectDB();

    const playlist = await Playlist.findById(id);
    if (!playlist) return fail("Playlist not found", 404);
    if (playlist.owner.toString() !== session.userId) {
      return fail("You do not own this playlist", 403);
    }
    if (body.name !== undefined) playlist.name = body.name;
    if (body.description !== undefined) playlist.description = body.description;
    await playlist.save();
    return ok({ playlist: await toPlaylistDTO(playlist, session.userId) });
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(
  _request: Request,
  context: RouteContext<"/api/playlists/[id]">,
) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);
    const { id } = paramsSchema.parse(await context.params);
    await connectDB();

    const playlist = await Playlist.findById(id);
    if (!playlist) return fail("Playlist not found", 404);
    if (playlist.owner.toString() !== session.userId) {
      return fail("You do not own this playlist", 403);
    }
    await playlist.deleteOne();
    return ok({ ok: true });
  } catch (error) {
    return handleError(error);
  }
}
