import Link from "next/link";
import { CreatePlaylistForm } from "@/components/CreatePlaylistForm";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getPlaylistDTOs } from "@/lib/queries";

export const metadata = { title: "Playlists" };

export default async function PlaylistsPage() {
  const session = await getSession();
  await connectDB();
  const playlists = await getPlaylistDTOs(session?.userId ?? "", session?.userId ?? "");

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-bold">Your playlists</h1>
      <p className="mt-1 text-sm text-[#aaa]">Organize videos into collections.</p>

      <div className="mt-6 rounded-xl border border-[#303030] bg-[#181818] p-4">
        <CreatePlaylistForm />
      </div>

      <div className="mt-6">
        {playlists.length === 0 ? (
          <div className="rounded-xl border border-[#303030] bg-[#181818] px-6 py-16 text-center">
            <h2 className="text-lg font-semibold">No playlists yet</h2>
            <p className="mt-2 text-sm text-[#aaa]">Create one above to get started.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {playlists.map((playlist) => (
              <Link key={playlist.id} href={`/playlists/${playlist.id}`} className="rounded-xl border border-[#303030] bg-[#181818] p-4 hover:border-[#555]">
                <h2 className="font-semibold">{playlist.name}</h2>
                <p className="mt-1 line-clamp-2 text-xs text-[#aaa]">{playlist.description || "No description"}</p>
                <p className="mt-3 text-xs text-[#aaa]">{playlist.videoCount} videos</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
