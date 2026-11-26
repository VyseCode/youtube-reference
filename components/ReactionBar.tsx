"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { DislikeIcon, LikeIcon } from "@/components/Icons";
import { formatCompact } from "@/lib/format";
import type { ReactionValue } from "@/lib/types";

type Props = {
  videoId: string;
  initialReaction: ReactionValue | null;
  initialLikes: number;
  initialDislikes: number;
};

export function ReactionBar({
  videoId,
  initialReaction,
  initialLikes,
  initialDislikes,
}: Props) {
  const router = useRouter();
  const [reaction, setReaction] = useState<ReactionValue | null>(initialReaction);
  const [likes, setLikes] = useState(initialLikes);
  const [dislikes, setDislikes] = useState(initialDislikes);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  async function react(value: ReactionValue) {
    if (busy) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/videos/${videoId}/reaction`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value }),
      });
      if (response.status === 401) {
        router.push("/login");
        return;
      }
      if (!response.ok) return;
      const data = (await response.json()) as {
        reaction: ReactionValue | null;
        likesCount: number;
        dislikesCount: number;
      };
      setReaction(data.reaction);
      setLikes(data.likesCount);
      setDislikes(data.dislikesCount);
    } finally {
      setBusy(false);
    }
  }

  async function share() {
    try {
      await navigator.clipboard?.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => react("like")}
        disabled={busy}
        aria-pressed={reaction === "like"}
        aria-label="Like this video"
        className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition disabled:opacity-60 ${
          reaction === "like" ? "bg-white text-black" : "bg-[#272727] hover:bg-[#3f3f3f]"
        }`}
      >
        <LikeIcon className="h-4 w-4" />
        {formatCompact(likes)}
      </button>
      <button
        type="button"
        onClick={() => react("dislike")}
        disabled={busy}
        aria-pressed={reaction === "dislike"}
        aria-label="Dislike this video"
        className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition disabled:opacity-60 ${
          reaction === "dislike" ? "bg-white text-black" : "bg-[#272727] hover:bg-[#3f3f3f]"
        }`}
      >
        <DislikeIcon className="h-4 w-4" />
        {formatCompact(dislikes)}
      </button>
      <button
        type="button"
        onClick={share}
        className="flex items-center gap-2 rounded-full bg-[#272727] px-4 py-2 text-sm font-medium hover:bg-[#3f3f3f]"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true">
          <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M12 16V3m0 0L7 8m5-5 5 5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {copied ? "Copied" : "Share"}
      </button>
    </div>
  );
}
