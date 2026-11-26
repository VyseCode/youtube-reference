import Link from "next/link";
import { ClearHistoryButton, HistoryControls } from "@/components/HistoryControls";
import { VideoCard } from "@/components/VideoCard";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { timeAgo } from "@/lib/format";
import { toVideoDTOs, type LeanVideo } from "@/lib/queries";
import { WatchHistory } from "@/models/WatchHistory";
import { Video } from "@/models/Video";

export const metadata = { title: "History" };

export default async function HistoryPage() {
  const session = await getSession();
  await connectDB();

  const history = session
    ? await WatchHistory.find({ user: session.userId })
        .sort({ watchedAt: -1 })
        .limit(50)
        .lean()
    : [];
  const ids = history.map((entry) => entry.video.toString());
  const videoDocs = ids.length
    ? await Video.find({ _id: { $in: ids } })
        .populate("channel", "name handle avatarUrl")
        .lean()
    : [];
  const videos = await toVideoDTOs(videoDocs as unknown as LeanVideo[], session?.userId ?? "");
  const byId = new Map(videos.map((video) => [video.id, video]));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Watch history</h1>
          <p className="mt-1 text-sm text-[#aaa]">{history.length} recently watched videos</p>
        </div>
        {history.length > 0 && <ClearHistoryButton />}
      </div>

      <div className="mt-6">
        {history.length === 0 ? (
          <div className="rounded-xl border border-[#303030] bg-[#181818] px-6 py-16 text-center">
            <h2 className="text-lg font-semibold">Nothing here yet</h2>
            <p className="mt-2 text-sm text-[#aaa]">Videos you watch will show up here.</p>
            <Link href="/home" className="mt-4 inline-block rounded-full bg-[#ff0033] px-4 py-2 text-sm font-semibold">Browse videos</Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {history.map((entry) => {
              const video = byId.get(entry.video.toString());
              if (!video) return null;
              return (
                <div key={entry._id.toString()}>
                  <VideoCard video={video} />
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="text-xs text-[#888]">Watched {timeAgo(entry.watchedAt.toISOString())}</span>
                    <HistoryControls videoId={video.id} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
