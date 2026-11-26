"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Visibility } from "@/lib/types";

type Props = {
  videoId: string;
  title: string;
  visibility: Visibility;
  views: number;
  likes: number;
};

export function StudioVideoRow({ videoId, title, visibility, views, likes }: Props) {
  const router = useRouter();
  const [value, setValue] = useState<Visibility>(visibility);
  const [busy, setBusy] = useState(false);

  async function change(next: Visibility) {
    if (next === value || busy) return;
    setBusy(true);
    const previous = value;
    setValue(next);
    try {
      const response = await fetch(`/api/videos/${videoId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visibility: next }),
      });
      if (!response.ok) setValue(previous);
      else router.refresh();
    } catch {
      setValue(previous);
    } finally {
      setBusy(false);
    }
  }

  return (
    <tr className="border-t border-[#272727]">
      <td className="py-3 pr-3">
        <Link href={`/watch/${videoId}`} className="font-medium hover:underline">{title}</Link>
      </td>
      <td className="py-3 pr-3 text-sm text-[#aaa]">{views.toLocaleString()}</td>
      <td className="py-3 pr-3 text-sm text-[#aaa]">{likes.toLocaleString()}</td>
      <td className="py-3">
        <label htmlFor={`visibility-${videoId}`} className="sr-only">Visibility for {title}</label>
        <select id={`visibility-${videoId}`} value={value} onChange={(event) => change(event.target.value as Visibility)} disabled={busy}
          className="rounded-md border border-[#3f3f3f] bg-[#121212] px-2 py-1 text-xs outline-none focus:border-[#ff4d6d] disabled:opacity-50">
          <option value="public">Public</option>
          <option value="unlisted">Unlisted</option>
          <option value="private">Private</option>
        </select>
      </td>
    </tr>
  );
}
