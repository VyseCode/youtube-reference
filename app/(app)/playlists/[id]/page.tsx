import Link from "next/link";
import { notFound } from "next/navigation";
import { PlaylistControls } from "@/components/PlaylistControls";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { toPlaylistDTO } from "@/lib/queries";
import { Playlist } from "@/models/Playlist";

export async function generateMetadata({ params }: PageProps<"/playlists/[id]">) {
  const { id } = await params;
  return { title: `Playlist ${id}` };
}

export default async function PlaylistPage({ params }: PageProps<"/playlists/[id]">) {
  const { id } = await params;
  const session = await getSession();
  await connectDB();

  const doc = await Playlist.findById(id);
  if (!doc) notFound();
  if (doc.owner.toString() !== session?.userId) notFound();

  const playlist = await toPlaylistDTO(doc, session.userId);
  const entries = playlist.videos.map((entry) => ({
    id: entry.id,
    videoId: entry.video?.id ?? "",
    title: entry.video?.title ?? "Deleted video",
  }));

  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/playlists" className="text-sm text-[#aaa] hover:text-white">← All playlists</Link>
      <h1 className="mt-3 text-2xl font-bold">{playlist.name}</h1>
      <p className="mt-1 text-sm text-[#aaa]">{playlist.description || "No description"}</p>
      <p className="mt-2 text-xs text-[#aaa]">{playlist.videoCount} videos</p>

      {playlist.videoCount === 0 ? (
        <div className="mt-6 rounded-xl border border-[#303030] bg-[#181818] px-6 py-12 text-center">
          <h2 className="text-lg font-semibold">This playlist is empty</h2>
          <p className="mt-2 text-sm text-[#aaa]">Add a video using the field below.</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {playlist.videos.map((entry) => (
            <div key={entry.id} className="rounded-lg border border-[#303030] bg-[#181818] p-3">
              {entry.video ? (
                <Link href={`/watch/${entry.video.id}`} className="text-sm font-medium hover:underline">
                  {entry.video.title}
                </Link>
              ) : (
                <span className="text-sm text-[#888]">Deleted video</span>
              )}
              <p className="mt-1 text-xs text-[#aaa]">{entry.video?.channel.name ?? "Unavailable"}</p>
            </div>
          ))}
        </div>
      )}

      <PlaylistControls
        playlistId={playlist.id}
        name={playlist.name}
        description={playlist.description}
        entries={entries}
      />
    </div>
  );
}
