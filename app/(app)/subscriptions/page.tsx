import Link from "next/link";
import { VideoGrid } from "@/components/VideoCard";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { queryVideos } from "@/lib/queries";
import { Subscription } from "@/models/Subscription";

export const metadata = { title: "Subscriptions" };

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function SubscriptionsPage({ searchParams }: PageProps<"/subscriptions">) {
  const params = await searchParams;
  const sort = one(params.sort) === "popular" ? "popular" : "new";
  const page = Number(one(params.page) ?? 1) || 1;

  const session = await getSession();
  await connectDB();

  const subs = session
    ? await Subscription.find({ subscriber: session.userId }).select("channel").lean()
    : [];
  const result = await queryVideos({
    viewerId: session?.userId ?? "",
    channelIds: subs.map((sub) => sub.channel.toString()),
    sort,
    page,
    limit: 12,
  });

  return (
    <div>
      <h1 className="text-2xl font-bold">Subscriptions</h1>
      <p className="mt-1 text-sm text-[#aaa]">
        New videos from {subs.length} subscribed {subs.length === 1 ? "channel" : "channels"}
      </p>

      <div className="mt-5 flex gap-2">
        <Link href="/subscriptions" className={`rounded-full px-4 py-2 text-sm font-medium ${sort === "new" ? "bg-white text-black" : "bg-[#272727]"}`}>New</Link>
        <Link href="/subscriptions?sort=popular" className={`rounded-full px-4 py-2 text-sm font-medium ${sort === "popular" ? "bg-white text-black" : "bg-[#272727]"}`}>Popular</Link>
      </div>

      <div className="mt-6">
        {subs.length === 0 ? (
          <div className="rounded-xl border border-[#303030] bg-[#181818] px-6 py-16 text-center">
            <h2 className="text-lg font-semibold">Subscribe to a channel</h2>
            <p className="mt-2 text-sm text-[#aaa]">Videos from channels you follow will appear here.</p>
            <Link href="/search?tab=channels" className="mt-4 inline-block rounded-full bg-[#ff0033] px-4 py-2 text-sm font-semibold">Browse channels</Link>
          </div>
        ) : result.items.length === 0 ? (
          <div className="rounded-xl border border-[#303030] bg-[#181818] px-6 py-16 text-center">
            <h2 className="text-lg font-semibold">Nothing new here</h2>
            <p className="mt-2 text-sm text-[#aaa]">No public videos from your subscriptions yet.</p>
          </div>
        ) : (
          <VideoGrid videos={result.items} />
        )}
      </div>

      {result.hasMore && (
        <nav className="mt-10 flex justify-center" aria-label="Pagination">
          <Link href={`/subscriptions?sort=${sort}&page=${page + 1}`} className="rounded-full bg-[#272727] px-4 py-2 text-sm">Next</Link>
        </nav>
      )}
    </div>
  );
}
