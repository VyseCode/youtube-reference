import Link from "next/link";
import { VideoGrid } from "@/components/VideoCard";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { queryVideos } from "@/lib/queries";
import { Channel } from "@/models/Channel";

export const metadata = { title: "Home" };

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function HomeFeedPage({ searchParams }: PageProps<"/home">) {
  const params = await searchParams;
  const sort = one(params.sort) === "popular" ? "popular" : "new";
  const page = Number(one(params.page) ?? 1) || 1;

  const session = await getSession();
  await connectDB();
  const [result, channels] = await Promise.all([
    queryVideos({ viewerId: session?.userId ?? "", sort, page, limit: 12 }),
    Channel.find().sort({ subscribersCount: -1 }).limit(5).lean(),
  ]);

  const pageHref = (target: number) =>
    `/home?sort=${sort}&page=${target}`;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
      <section className="min-w-0">
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <Link
            href="/home"
            className={`rounded-full px-4 py-2 text-sm font-medium ${sort === "new" ? "bg-white text-black" : "bg-[#272727] hover:bg-[#3f3f3f]"}`}
          >
            New
          </Link>
          <Link
            href="/home?sort=popular"
            className={`rounded-full px-4 py-2 text-sm font-medium ${sort === "popular" ? "bg-white text-black" : "bg-[#272727] hover:bg-[#3f3f3f]"}`}
          >
            Popular
          </Link>
          <Link
            href="/subscriptions"
            className="ml-auto rounded-full bg-[#272727] px-4 py-2 text-sm font-medium hover:bg-[#3f3f3f]"
          >
            Subscriptions
          </Link>
        </div>

        {result.items.length === 0 ? (
          <div className="rounded-xl border border-[#303030] bg-[#181818] px-6 py-16 text-center">
            <h2 className="text-lg font-semibold">No videos yet</h2>
            <p className="mt-2 text-sm text-[#aaa]">
              Be the first to upload something worth watching.
            </p>
            <Link href="/upload" className="mt-4 inline-block rounded-full bg-[#ff0033] px-4 py-2 text-sm font-semibold hover:bg-[#ff4d6d]">
              Upload a video
            </Link>
          </div>
        ) : (
          <VideoGrid videos={result.items} />
        )}

        {result.total > result.limit && (
          <nav className="mt-10 flex items-center justify-center gap-3" aria-label="Pagination">
            {page > 1 ? (
              <Link href={pageHref(page - 1)} className="rounded-full bg-[#272727] px-4 py-2 text-sm hover:bg-[#3f3f3f]">
                Previous
              </Link>
            ) : (
              <span className="rounded-full bg-[#1a1a1a] px-4 py-2 text-sm text-[#666]">Previous</span>
            )}
            <span className="text-sm text-[#aaa]">
              Page {page} of {Math.ceil(result.total / result.limit)}
            </span>
            {result.hasMore ? (
              <Link href={pageHref(page + 1)} className="rounded-full bg-[#272727] px-4 py-2 text-sm hover:bg-[#3f3f3f]">
                Next
              </Link>
            ) : (
              <span className="rounded-full bg-[#1a1a1a] px-4 py-2 text-sm text-[#666]">Next</span>
            )}
          </nav>
        )}
      </section>

      <aside className="hidden space-y-4 lg:block">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-[#aaa]">Top channels</h2>
        {channels.map((channel) => (
          <Link
            key={channel._id.toString()}
            href={`/channel/${channel._id.toString()}`}
            className="flex items-center gap-3 rounded-lg p-2 hover:bg-[#212121]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#3f3f3f] text-xs font-semibold">
              {channel.name.slice(0, 2).toUpperCase()}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium">{channel.name}</span>
              <span className="block text-xs text-[#aaa]">
                {channel.subscribersCount ?? 0} subscribers
              </span>
            </span>
          </Link>
        ))}
      </aside>
    </div>
  );
}
