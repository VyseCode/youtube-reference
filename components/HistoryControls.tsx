"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function HistoryControls({ videoId }: { videoId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function remove() {
    if (busy) return;
    setBusy(true);
    try {
      await fetch(`/api/history/${videoId}`, { method: "DELETE" });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button type="button" onClick={remove} disabled={busy}
      aria-label={`Remove from history`}
      className="rounded-full bg-[#272727] px-3 py-1.5 text-xs text-[#ddd] hover:bg-[#3f3f3f] disabled:opacity-50">
      Remove
    </button>
  );
}

export function ClearHistoryButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function clear() {
    if (busy) return;
    setBusy(true);
    try {
      await fetch("/api/history", { method: "DELETE" });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button type="button" onClick={clear} disabled={busy}
      className="rounded-full bg-[#ff0033]/15 px-4 py-2 text-sm text-[#ff8095] hover:bg-[#ff0033]/25 disabled:opacity-50">
      {busy ? "Clearing..." : "Clear history"}
    </button>
  );
}
