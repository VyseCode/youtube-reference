import { z } from "zod";
import { getSession } from "@/lib/auth";
import { fail, handleError, ok, readJson } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { Playlist } from "@/models/Playlist";
import { getPlaylistDTOs } from "@/lib/queries";

const createSchema = z.object({
  name: z.string().trim().min(1, "Give the playlist a name").max(120),
  description: z.string().max(2000).optional().default(""),
});

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);
    await connectDB();
    return ok({ playlists: await getPlaylistDTOs(session.userId, session.userId) });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);
    const body = createSchema.parse(await readJson(request));
    await connectDB();

    const playlist = await Playlist.create({
      owner: session.userId,
      name: body.name,
      description: body.description,
      videos: [],
    });
    return ok(
      {
        playlist: {
          id: playlist._id.toString(),
          name: playlist.name,
          description: playlist.description,
          createdAt: playlist.createdAt.toISOString(),
          videoCount: 0,
          videos: [],
        },
      },
      201,
    );
  } catch (error) {
    return handleError(error);
  }
}
