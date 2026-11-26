"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckIcon } from "@/components/Icons";

type Props = {
  channelId: string;
  initialSubscribed: boolean;
  initialCount: number;
  isOwner?: boolean;
};

export function SubscribeButton({
  channelId,
  initialSubscribed,
  initialCount,
  isOwner = false,
}: Props) {
  const router = useRouter();
  const [subscribed, setSubscribed] = useState(initialSubscribed);
  const [count, setCount] = useState(initialCount);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function toggle() {
    if (busy || isOwner) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/channels/${channelId}/subscribe`, {
        method: "POST",
      });
      const data = (await response.json()) as {
        subscribed?: boolean;
        subscribersCount?: number;
        error?: string;
      };
      if (response.status === 401) {
        router.push("/login");
        return;
      }
      if (!response.ok) {
        setError(data.error ?? "Could not update subscription");
        return;
      }
      setSubscribed(data.subscribed ?? !subscribed);
      setCount(data.subscribersCount ?? count);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={toggle}
        disabled={busy || isOwner}
        aria-pressed={subscribed}
        className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
          subscribed ? "bg-[#272727] hover:bg-[#3f3f3f]" : "bg-[#ff0033] hover:bg-[#ff4d6d]"
        }`}
      >
        {subscribed && <CheckIcon className="h-4 w-4" />}
        {isOwner ? "Your channel" : subscribed ? "Subscribed" : "Subscribe"}
      </button>
      <span className="text-xs text-[#aaa]">
        {count.toLocaleString()} subscribers
      </span>
      {error && (
        <span role="alert" className="text-xs text-[#ff8095]">
          {error}
        </span>
      )}
    </div>
  );
}
