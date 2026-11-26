import { getSession } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { WatchHistory } from "@/models/WatchHistory";
import { toVideoDTOs, type LeanVideo } from "@/lib/queries";
import { Video } from "@/models/Video";

export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number(searchParams.get("page") ?? 1) || 1);
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") ?? 12) || 12));
    await connectDB();

    const [total, history] = await Promise.all([
      WatchHistory.countDocuments({ user: session.userId }),
      WatchHistory.find({ user: session.userId })
        .sort({ watchedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
    ]);

    const ids = history.map((entry) => entry.video.toString());
    const videoDocs = ids.length
      ? await Video.find({ _id: { $in: ids } })
          .populate("channel", "name handle avatarUrl")
          .lean()
      : [];
    const byId = new Map((await toVideoDTOs(videoDocs as unknown as LeanVideo[], session.userId)).map((dto) => [dto.id, dto]));

    return ok({
      items: ids
        .map((id) => ({
          watchedAt: history.find((entry) => entry.video.toString() === id)?.watchedAt.toISOString() ?? "",
          video: byId.get(id) ?? null,
        }))
        .filter((entry) => entry.video !== null),
      page,
      limit,
      total,
      hasMore: page * limit < total,
    });
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE() {
  try {
    const session = await getSession();
    if (!session) return fail("You must be signed in", 401);
    await connectDB();
    await WatchHistory.deleteMany({ user: session.userId });
    return ok({ ok: true });
  } catch (error) {
    return handleError(error);
  }
}
