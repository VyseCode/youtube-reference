"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function CreateChannelForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/channels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(form.get("name") ?? ""),
          handle: String(form.get("handle") ?? ""),
          description: String(form.get("description") ?? ""),
        }),
      });
      const data = (await response.json()) as {
        channel?: { id: string };
        error?: string;
      };
      if (!response.ok || !data.channel) {
        setError(data.error ?? "Could not create channel");
        return;
      }
      router.push(`/channel/${data.channel.id}`);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5 rounded-xl border border-[#303030] bg-[#181818] p-6">
      <div>
        <label htmlFor="name" className="mb-1 block text-sm font-medium">Channel name *</label>
        <input id="name" name="name" required minLength={2} maxLength={100}
          className="w-full rounded-md border border-[#3f3f3f] bg-[#121212] px-3 py-2.5 text-sm outline-none focus:border-[#ff4d6d]" />
      </div>
      <div>
        <label htmlFor="handle" className="mb-1 block text-sm font-medium">Handle *</label>
        <div className="flex items-center rounded-md border border-[#3f3f3f] bg-[#121212] pl-3 focus-within:border-[#ff4d6d]">
          <span className="text-sm text-[#888]">@</span>
          <input id="handle" name="handle" required minLength={3} maxLength={30}
            pattern="[a-z0-9_]{3,30}" placeholder="mychannel"
            className="w-full bg-transparent px-1 py-2.5 text-sm outline-none" />
        </div>
        <p className="mt-1 text-xs text-[#888]">3-30 lowercase letters, numbers or underscores</p>
      </div>
      <div>
        <label htmlFor="description" className="mb-1 block text-sm font-medium">Description</label>
        <textarea id="description" name="description" rows={4} maxLength={2000}
          className="w-full resize-none rounded-md border border-[#3f3f3f] bg-[#121212] px-3 py-2.5 text-sm outline-none focus:border-[#ff4d6d]" />
      </div>
      {error && <p role="alert" className="rounded-md bg-[#ff0033]/10 px-3 py-2 text-sm text-[#ff8095]">{error}</p>}
      <button type="submit" disabled={busy}
        className="rounded-full bg-[#ff0033] px-5 py-2.5 text-sm font-semibold hover:bg-[#ff4d6d] disabled:opacity-60">
        {busy ? "Creating..." : "Create channel"}
      </button>
    </form>
  );
}
