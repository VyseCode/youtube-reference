import Link from "next/link";
import { notFound } from "next/navigation";
import { SubscribeButton } from "@/components/SubscribeButton";
import { VideoGrid } from "@/components/VideoCard";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getChannelDTO, queryVideos } from "@/lib/queries";

export async function generateMetadata({ params }: PageProps<"/channel/[id]">) {
  const { id } = await params;
  return { title: `Channel ${id}` };
}

export default async function ChannelPage({ params }: PageProps<"/channel/[id]">) {
  const { id } = await params;
  const session = await getSession();
  await connectDB();

  const channel = await getChannelDTO(id, session?.userId ?? "");
  if (!channel) notFound();

  const videos = await queryVideos({
    viewerId: session?.userId ?? "",
    channelIds: [channel.id],
    sort: "new",
    limit: 24,
  });
  const isOwner = session?.userId === channel.ownerId;

  return (
    <div>
      <div className="mb-6 h-32 overflow-hidden rounded-xl bg-gradient-to-r from-[#3b1d4e] via-[#7b2d5e] to-[#ff0033] sm:h-44" />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[#3f3f3f] text-2xl font-bold">
          {channel.name.slice(0, 2).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold">{channel.name}</h1>
          <p className="text-sm text-[#aaa]">@{channel.handle}</p>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#ddd]">
            {channel.description || "This channel has no description yet."}
          </p>
          <p className="mt-2 text-xs text-[#aaa]">
            {channel.videosCount} videos · Joined {new Date(channel.createdAt).getFullYear()}
          </p>
        </div>
        <SubscribeButton
          channelId={channel.id}
          initialSubscribed={channel.subscribedByMe}
          initialCount={channel.subscribersCount}
          isOwner={isOwner}
        />
      </div>

      <div className="mt-8 border-b border-[#303030]">
        <span className="inline-block border-b-2 border-[#ff0033] px-1 pb-3 text-sm font-semibold">
          Videos
        </span>
      </div>

      <div className="mt-6">
        {videos.items.length === 0 ? (
          <div className="rounded-xl border border-[#303030] bg-[#181818] px-6 py-16 text-center">
            <h2 className="text-lg font-semibold">No public videos yet</h2>
            <p className="mt-2 text-sm text-[#aaa]">This channel has not uploaded a public video.</p>
            {isOwner && (
              <Link href="/upload" className="mt-4 inline-block rounded-full bg-[#ff0033] px-4 py-2 text-sm font-semibold">
                Upload a video
              </Link>
            )}
          </div>
        ) : (
          <VideoGrid videos={videos.items} />
        )}
      </div>
    </div>
  );
}
