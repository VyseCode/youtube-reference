"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function CreatePlaylistForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim() || busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/playlists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = (await response.json()) as { playlist?: { id: string }; error?: string };
      if (!response.ok || !data.playlist) {
        setError(data.error ?? "Could not create playlist");
        return;
      }
      setName("");
      router.push(`/playlists/${data.playlist.id}`);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-wrap gap-2">
      <label htmlFor="playlist-name" className="sr-only">New playlist name</label>
      <input
        id="playlist-name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        maxLength={120}
        placeholder="New playlist name"
        className="min-w-0 flex-1 rounded-md border border-[#3f3f3f] bg-[#121212] px-3 py-2 text-sm outline-none focus:border-[#ff4d6d]"
      />
      <button type="submit" disabled={busy || !name.trim()}
        className="rounded-full bg-[#ff0033] px-4 py-2 text-sm font-semibold hover:bg-[#ff4d6d] disabled:opacity-50">
        {busy ? "Creating..." : "Create playlist"}
      </button>
      {error && <p role="alert" className="w-full text-xs text-[#ff8095]">{error}</p>}
    </form>
  );
}
