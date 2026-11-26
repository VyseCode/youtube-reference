import { getSession } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { Channel } from "@/models/Channel";
import { getChannelDTO, getStudioStats, queryVideos } from "@/lib/queries";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);
    await connectDB();

    const channel = await Channel.findOne({ owner: session.userId }).select("_id").lean();
    const [stats, videos, channelDTO] = await Promise.all([
      getStudioStats(session.userId),
      queryVideos({
        viewerId: session.userId,
        uploaderId: session.userId,
        includePrivate: true,
        sort: "new",
        limit: 50,
      }),
      channel ? getChannelDTO(channel._id.toString(), session.userId) : Promise.resolve(null),
    ]);

    return ok({ channel: channelDTO, stats, videos });
  } catch (error) {
    return handleError(error);
  }
}
