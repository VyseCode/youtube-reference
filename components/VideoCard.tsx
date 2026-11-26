import Link from "next/link";
import type { VideoDTO } from "@/lib/types";
import { formatCompact, timeAgo } from "@/lib/format";

const gradients = [
  "from-[#3b1d4e] via-[#7b2d5e] to-[#ff0033]",
  "from-[#0b3d41] via-[#146475] to-[#3bb4c1]",
  "from-[#1d2b64] via-[#3b5b9c] to-[#8fb8de]",
  "from-[#4a2511] via-[#8a4b1c] to-[#e0a44b]",
  "from-[#12233b] via-[#2d4a73] to-[#6d8fc0]",
];

function gradientFor(id: string) {
  const sum = id.split("").reduce((total, char) => total + char.charCodeAt(0), 0);
  return gradients[sum % gradients.length];
}

export function VideoCard({ video }: { video: VideoDTO }) {
  return (
    <article className="group">
      <Link
        href={`/watch/${video.id}`}
        className="block aspect-video overflow-hidden rounded-xl bg-[#212121]"
        aria-label={`Watch ${video.title}`}
      >
        <div className={`relative flex h-full w-full items-center justify-center bg-gradient-to-br ${gradientFor(video.id)}`}>
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black/45 text-white transition group-hover:scale-110 group-hover:bg-[#ff0033]">
            <svg viewBox="0 0 24 24" className="ml-0.5 h-6 w-6" fill="currentColor" aria-hidden="true">
              <path d="M8 5.5v13l11-6.5L8 5.5z" />
            </svg>
          </span>
          {video.visibility !== "public" && (
            <span className="absolute left-2 top-2 rounded bg-black/70 px-2 py-0.5 text-[11px] font-medium capitalize">
              {video.visibility}
            </span>
          )}
          <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-xs font-medium">
            0:01
          </span>
        </div>
      </Link>
      <div className="mt-3 flex gap-3">
        <Link href={`/channel/${video.channel.id}`} className="shrink-0" aria-label={video.channel.name}>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#3f3f3f] text-xs font-semibold">
            {video.channel.name.slice(0, 2).toUpperCase()}
          </span>
        </Link>
        <div className="min-w-0">
          <Link
            href={`/watch/${video.id}`}
            className="line-clamp-2 text-sm font-semibold leading-snug hover:text-white"
          >
            {video.title}
          </Link>
          <Link
            href={`/channel/${video.channel.id}`}
            className="mt-1 block truncate text-xs text-[#aaa] hover:text-white"
          >
            {video.channel.name}
          </Link>
          <p className="text-xs text-[#aaa]">
            {formatCompact(video.viewsCount)} • {timeAgo(video.createdAt)}
          </p>
        </div>
      </div>
    </article>
  );
}

export function VideoGrid({ videos }: { videos: VideoDTO[] }) {
  if (videos.length === 0) return null;
  return (
    <div className="grid grid-cols-1 gap-x-4 gap-y-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {videos.map((video) => (
        <VideoCard key={video.id} video={video} />
      ))}
    </div>
  );
}
