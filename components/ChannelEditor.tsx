"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
  channelId: string | null;
  name: string;
  handle: string;
  description: string;
  handleLocked: boolean;
};

export function ChannelEditor({ channelId, name, handle, description, handleLocked }: Props) {
  const router = useRouter();
  const [nextName, setNextName] = useState(name);
  const [nextHandle, setNextHandle] = useState(handle);
  const [nextDescription, setNextDescription] = useState(description);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      const response = channelId
        ? await fetch(`/api/channels/${channelId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: nextName, description: nextDescription }),
          })
        : await fetch("/api/channels", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: nextName, handle: nextHandle, description: nextDescription }),
          });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Could not save channel");
        return;
      }
      setSaved(true);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-xl border border-[#303030] bg-[#181818] p-5">
      <h2 className="text-lg font-semibold">{channelId ? "Channel settings" : "Create your channel"}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="channel-name" className="mb-1 block text-sm text-[#aaa]">Name</label>
          <input id="channel-name" value={nextName} onChange={(event) => setNextName(event.target.value)} required minLength={2}
            className="w-full rounded-md border border-[#3f3f3f] bg-[#121212] px-3 py-2 text-sm outline-none focus:border-[#ff4d6d]" />
        </div>
        <div>
          <label htmlFor="channel-handle" className="mb-1 block text-sm text-[#aaa]">Handle</label>
          <input id="channel-handle" value={nextHandle} onChange={(event) => setNextHandle(event.target.value)} required minLength={3}
            disabled={handleLocked}
            className="w-full rounded-md border border-[#3f3f3f] bg-[#121212] px-3 py-2 text-sm outline-none focus:border-[#ff4d6d] disabled:opacity-60" />
        </div>
      </div>
      <div>
        <label htmlFor="channel-description" className="mb-1 block text-sm text-[#aaa]">Description</label>
        <textarea id="channel-description" value={nextDescription} onChange={(event) => setNextDescription(event.target.value)} rows={3}
          className="w-full resize-none rounded-md border border-[#3f3f3f] bg-[#121212] px-3 py-2 text-sm outline-none focus:border-[#ff4d6d]" />
      </div>
      <div className="flex items-center gap-3">
        <button type="submit" disabled={busy}
          className="rounded-full bg-[#ff0033] px-4 py-2 text-sm font-semibold hover:bg-[#ff4d6d] disabled:opacity-60">
          {busy ? "Saving..." : "Save"}
        </button>
        {saved && <span className="text-xs text-[#8ddc9a]">Saved</span>}
        {error && <span role="alert" className="text-xs text-[#ff8095]">{error}</span>}
      </div>
    </form>
  );
}
