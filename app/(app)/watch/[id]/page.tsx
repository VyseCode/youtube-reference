import Link from "next/link";
import { notFound } from "next/navigation";
import { Comments } from "@/components/Comments";
import { ReactionBar } from "@/components/ReactionBar";
import { VideoCard } from "@/components/VideoCard";
import { ViewTracker } from "@/components/ViewTracker";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { formatCount, timeAgo } from "@/lib/format";
import { getCommentsTree, queryVideos, toVideoDTOs, type LeanVideo } from "@/lib/queries";
import { canWatch } from "@/lib/visibility";
import { User } from "@/models/User";
import { Video } from "@/models/Video";

export async function generateMetadata({ params }: PageProps<"/watch/[id]">) {
  const { id } = await params;
  return { title: `Watch ${id}` };
}

export default async function WatchPage({ params }: PageProps<"/watch/[id]">) {
  const { id } = await params;
  const session = await getSession();
  await connectDB();

  const video = await Video.findById(id)
    .populate("channel", "name handle avatarUrl")
    .lean();
  if (!video || !canWatch(video, session?.userId ?? "")) notFound();

  const [dto] = await toVideoDTOs([video as unknown as LeanVideo], session?.userId ?? "");
  const [related, comments, user] = await Promise.all([
    queryVideos({ viewerId: session?.userId ?? "", sort: "popular", limit: 12 }),
    getCommentsTree(id, session?.userId ?? ""),
    session ? User.findById(session.userId).select("name").lean() : Promise.resolve(null),
  ]);

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      <section className="min-w-0">
        <ViewTracker videoId={dto.id} />

        <div className="aspect-video overflow-hidden rounded-xl bg-black">
          {dto.hasMedia ? (
            <video
              controls
              preload="metadata"
              className="h-full w-full"
              aria-label={dto.title}
            >
              <source src={dto.mediaUrl} type="video/mp4" />
              Your browser does not support HTML5 video.
            </video>
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-[#aaa]">
              This video has no media file.
            </div>
          )}
        </div>

        <h1 className="mt-4 text-xl font-bold leading-snug sm:text-2xl">{dto.title}</h1>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <Link href={`/channel/${dto.channel.id}`} className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#3f3f3f] text-xs font-semibold">
              {dto.channel.name.slice(0, 2).toUpperCase()}
            </span>
            <span>
              <span className="block text-sm font-semibold">{dto.channel.name}</span>
              <span className="block text-xs text-[#aaa]">@{dto.channel.handle}</span>
            </span>
          </Link>
          <ReactionBar
            videoId={dto.id}
            initialReaction={dto.myReaction}
            initialLikes={dto.likesCount}
            initialDislikes={dto.dislikesCount}
          />
        </div>

        <div className="mt-4 rounded-lg bg-[#212121] p-3 text-sm">
          <p className="font-semibold">
            {formatCount(dto.viewsCount)} · {timeAgo(dto.createdAt)}
          </p>
          <p className="mt-2 whitespace-pre-wrap leading-relaxed text-[#ddd]">
            {dto.description || "No description provided."}
          </p>
          {dto.tags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {dto.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/search?q=${encodeURIComponent(tag)}`}
                  className="rounded-full bg-[#303030] px-3 py-1 text-xs text-[#ddd] hover:bg-[#3f3f3f]"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}
        </div>

        <Comments
          videoId={dto.id}
          initialComments={comments}
          userName={user?.name ?? "Guest"}
        />
      </section>

      <aside className="min-w-0">
        <h2 className="mb-4 text-base font-semibold">Up next</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-1">
          {related.items
            .filter((item) => item.id !== dto.id)
            .slice(0, 8)
            .map((item) => (
              <VideoCard key={item.id} video={item} />
            ))}
        </div>
      </aside>
    </div>
  );
}
