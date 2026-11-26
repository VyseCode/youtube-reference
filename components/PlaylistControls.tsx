"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Entry = { id: string; videoId: string; title: string };

type Props = {
  playlistId: string;
  name: string;
  description: string;
  entries: Entry[];
};

export function PlaylistControls({ playlistId, name, description, entries }: Props) {
  const router = useRouter();
  const [videoId, setVideoId] = useState("");
  const [newName, setNewName] = useState(name);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    router.refresh();
  }

  async function addVideo(event: React.FormEvent) {
    event.preventDefault();
    const id = videoId.trim();
    if (!id || busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/playlists/${playlistId}/videos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoId: id }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Could not add video");
        return;
      }
      setVideoId("");
      refresh();
    } finally {
      setBusy(false);
    }
  }

  async function remove(videoIdToRemove: string) {
    if (busy) return;
    setBusy(true);
    try {
      await fetch(`/api/playlists/${playlistId}/videos/${videoIdToRemove}`, { method: "DELETE" });
      refresh();
    } finally {
      setBusy(false);
    }
  }

  async function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= entries.length || busy) return;
    const orderedIds = entries.map((entry) => entry.id);
    [orderedIds[index], orderedIds[target]] = [orderedIds[target], orderedIds[index]];
    setBusy(true);
    try {
      const response = await fetch(`/api/playlists/${playlistId}/reorder`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds }),
      });
      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        setError(data.error ?? "Could not reorder");
        return;
      }
      refresh();
    } finally {
      setBusy(false);
    }
  }

  async function rename(event: React.FormEvent) {
    event.preventDefault();
    if (!newName.trim() || busy) return;
    setBusy(true);
    try {
      await fetch(`/api/playlists/${playlistId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName, description }),
      });
      refresh();
    } finally {
      setBusy(false);
    }
  }

  async function removePlaylist() {
    if (busy) return;
    setBusy(true);
    try {
      await fetch(`/api/playlists/${playlistId}`, { method: "DELETE" });
      router.push("/playlists");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-8 space-y-6">
      <form onSubmit={rename} className="flex flex-wrap gap-2">
        <label htmlFor="rename-playlist" className="sr-only">Playlist name</label>
        <input id="rename-playlist" value={newName} onChange={(event) => setNewName(event.target.value)} maxLength={120}
          className="min-w-0 flex-1 rounded-md border border-[#3f3f3f] bg-[#121212] px-3 py-2 text-sm outline-none focus:border-[#ff4d6d]" />
        <button type="submit" disabled={busy} className="rounded-full bg-[#272727] px-4 py-2 text-sm hover:bg-[#3f3f3f]">Rename</button>
        <button type="button" onClick={removePlaylist} disabled={busy} className="rounded-full bg-[#ff0033]/15 px-4 py-2 text-sm text-[#ff8095] hover:bg-[#ff0033]/25">Delete playlist</button>
      </form>

      <form onSubmit={addVideo} className="flex flex-wrap gap-2">
        <label htmlFor="add-video-id" className="sr-only">Video ID to add</label>
        <input id="add-video-id" value={videoId} onChange={(event) => setVideoId(event.target.value)}
          placeholder="Paste a video ID to add"
          className="min-w-0 flex-1 rounded-md border border-[#3f3f3f] bg-[#121212] px-3 py-2 text-sm outline-none focus:border-[#ff4d6d]" />
        <button type="submit" disabled={busy || !videoId.trim()} className="rounded-full bg-[#ff0033] px-4 py-2 text-sm font-semibold hover:bg-[#ff4d6d] disabled:opacity-50">Add video</button>
      </form>

      {error && <p role="alert" className="text-sm text-[#ff8095]">{error}</p>}

      {entries.length > 0 && (
        <ol className="divide-y divide-[#272727] rounded-xl border border-[#303030] bg-[#181818]">
          {entries.map((entry, index) => (
            <li key={entry.id} className="flex items-center gap-3 p-3">
              <span className="w-6 text-center text-sm text-[#888]">{index + 1}</span>
              <a href={`/watch/${entry.videoId}`} className="min-w-0 flex-1 truncate text-sm hover:underline">{entry.title}</a>
              <button type="button" onClick={() => move(index, -1)} disabled={busy || index === 0} aria-label={`Move ${entry.title} up`}
                className="rounded bg-[#272727] px-2 py-1 text-xs hover:bg-[#3f3f3f] disabled:opacity-40">↑</button>
              <button type="button" onClick={() => move(index, 1)} disabled={busy || index === entries.length - 1} aria-label={`Move ${entry.title} down`}
                className="rounded bg-[#272727] px-2 py-1 text-xs hover:bg-[#3f3f3f] disabled:opacity-40">↓</button>
              <button type="button" onClick={() => remove(entry.videoId)} disabled={busy} aria-label={`Remove ${entry.title}`}
                className="rounded bg-[#272727] px-2 py-1 text-xs text-[#ff8095] hover:bg-[#3f3f3f]">Remove</button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
