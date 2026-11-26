import Link from "next/link";
import { ChannelEditor } from "@/components/ChannelEditor";
import { StudioVideoRow } from "@/components/StudioVideoRow";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getStudioStats, queryVideos } from "@/lib/queries";
import { Channel } from "@/models/Channel";

export const metadata = { title: "Creator studio" };

export default async function StudioPage() {
  const session = await getSession();
  await connectDB();

  const channel = session ? await Channel.findOne({ owner: session.userId }).lean() : null;
  const [stats, videos] = await Promise.all([
    getStudioStats(session?.userId ?? ""),
    queryVideos({
      viewerId: session?.userId ?? "",
      uploaderId: session?.userId ?? "",
      includePrivate: true,
      sort: "new",
      limit: 50,
    }),
  ]);

  const cards = [
    { label: "Views", value: stats.views.toLocaleString() },
    { label: "Subscribers", value: stats.subscribers.toLocaleString() },
    { label: "Est. revenue", value: `$${stats.revenueEstimate.toFixed(2)}` },
    { label: "Videos", value: String(stats.videos) },
    { label: "Likes", value: stats.likes.toLocaleString() },
    { label: "Comments", value: stats.comments.toLocaleString() },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Creator studio</h1>
          <p className="mt-1 text-sm text-[#aaa]">Your channel at a glance.</p>
        </div>
        <Link href="/upload" className="rounded-full bg-[#ff0033] px-4 py-2 text-sm font-semibold hover:bg-[#ff4d6d]">Upload video</Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {cards.map((card) => (
          <div key={card.label} className="rounded-xl border border-[#303030] bg-[#181818] p-4">
            <p className="text-xs uppercase tracking-wide text-[#888]">{card.label}</p>
            <p className="mt-2 text-xl font-bold">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8">
        <ChannelEditor
          channelId={channel ? channel._id.toString() : null}
          name={channel?.name ?? ""}
          handle={channel?.handle ?? ""}
          description={channel?.description ?? ""}
          handleLocked={Boolean(channel)}
        />
      </div>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-semibold">Your videos</h2>
        {videos.items.length === 0 ? (
          <div className="rounded-xl border border-[#303030] bg-[#181818] px-6 py-12 text-center">
            <p className="text-sm text-[#aaa]">You have not uploaded any videos yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-[#303030] bg-[#181818] p-4">
            <table className="w-full min-w-[560px] text-left">
              <thead>
                <tr className="text-xs uppercase tracking-wide text-[#888]">
                  <th className="pb-2 pr-3">Title</th>
                  <th className="pb-2 pr-3">Views</th>
                  <th className="pb-2 pr-3">Likes</th>
                  <th className="pb-2">Visibility</th>
                </tr>
              </thead>
              <tbody>
                {videos.items.map((video) => (
                  <StudioVideoRow key={video.id} videoId={video.id} title={video.title} visibility={video.visibility} views={video.viewsCount} likes={video.likesCount} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
