import Link from "next/link";
import { VideoGrid } from "@/components/VideoCard";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { queryChannels, queryVideos } from "@/lib/queries";

export const metadata = { title: "Search" };

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const params = await searchParams;
  const q = one(params.q) ?? "";
  const tab = one(params.tab) === "channels" ? "channels" : "videos";
  const sort = one(params.sort) === "popular" ? "popular" : "new";
  const page = Number(one(params.page) ?? 1) || 1;

  const session = await getSession();
  await connectDB();

  const [videos, channels] = await Promise.all([
    queryVideos({ viewerId: session?.userId ?? "", q, sort, page, limit: 12 }),
    queryChannels({ viewerId: session?.userId ?? "", q, page, limit: 12 }),
  ]);

  const href = (next: Record<string, string>) => {
    const query = new URLSearchParams({ q, tab, sort, page: "1", ...next });
    return `/search?${query.toString()}`;
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">
        {q ? `Results for “${q}”` : "Search"}
      </h1>
      <p className="mt-1 text-sm text-[#aaa]">
        {videos.total} videos · {channels.total} channels
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        <Link href={href({ tab: "videos" })} className={`rounded-full px-4 py-2 text-sm font-medium ${tab === "videos" ? "bg-white text-black" : "bg-[#272727] hover:bg-[#3f3f3f]"}`}>
          Videos
        </Link>
        <Link href={href({ tab: "channels" })} className={`rounded-full px-4 py-2 text-sm font-medium ${tab === "channels" ? "bg-white text-black" : "bg-[#272727] hover:bg-[#3f3f3f]"}`}>
          Channels
        </Link>
        {tab === "videos" && (
          <>
            <Link href={href({ sort: "new" })} className={`rounded-full px-4 py-2 text-sm ${sort === "new" ? "bg-[#ff0033] text-white" : "bg-[#272727]"}`}>New</Link>
            <Link href={href({ sort: "popular" })} className={`rounded-full px-4 py-2 text-sm ${sort === "popular" ? "bg-[#ff0033] text-white" : "bg-[#272727]"}`}>Popular</Link>
          </>
        )}
      </div>

      <div className="mt-6">
        {tab === "videos" ? (
          videos.items.length === 0 ? (
            <div className="rounded-xl border border-[#303030] bg-[#181818] px-6 py-16 text-center">
              <h2 className="text-lg font-semibold">No videos found</h2>
              <p className="mt-2 text-sm text-[#aaa]">Try a different title, tag or keyword.</p>
            </div>
          ) : (
            <VideoGrid videos={videos.items} />
          )
        ) : channels.items.length === 0 ? (
          <div className="rounded-xl border border-[#303030] bg-[#181818] px-6 py-16 text-center">
            <h2 className="text-lg font-semibold">No channels found</h2>
            <p className="mt-2 text-sm text-[#aaa]">Try another name or handle.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {channels.items.map((channel) => (
              <Link key={channel.id} href={`/channel/${channel.id}`} className="flex gap-3 rounded-xl border border-[#303030] bg-[#181818] p-4 hover:border-[#555]">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#3f3f3f] text-sm font-semibold">
                  {channel.name.slice(0, 2).toUpperCase()}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{channel.name}</span>
                  <span className="block text-xs text-[#aaa]">@{channel.handle}</span>
                  <span className="mt-1 block text-xs text-[#aaa]">{channel.subscribersCount} subscribers</span>
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>

      {((tab === "videos" && videos.total > videos.limit) || (tab === "channels" && channels.total > channels.limit)) && (
        <nav className="mt-10 flex items-center justify-center gap-3" aria-label="Pagination">
          {page > 1 ? (
            <Link href={href({ page: String(page - 1) })} className="rounded-full bg-[#272727] px-4 py-2 text-sm">Previous</Link>
          ) : (
            <span className="rounded-full bg-[#1a1a1a] px-4 py-2 text-sm text-[#666]">Previous</span>
          )}
          <span className="text-sm text-[#aaa]">Page {page}</span>
          {(tab === "videos" ? videos.hasMore : channels.hasMore) ? (
            <Link href={href({ page: String(page + 1) })} className="rounded-full bg-[#272727] px-4 py-2 text-sm">Next</Link>
          ) : (
            <span className="rounded-full bg-[#1a1a1a] px-4 py-2 text-sm text-[#666]">Next</span>
          )}
        </nav>
      )}
    </div>
  );
}
