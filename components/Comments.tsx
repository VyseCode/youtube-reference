"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CommentDTO } from "@/lib/types";
import { formatCompact, timeAgo } from "@/lib/format";

function initials(name: string) {
  return name.slice(0, 2).toUpperCase();
}

type Props = {
  videoId: string;
  initialComments: CommentDTO[];
  userName: string;
};

export function Comments({ videoId, initialComments, userName }: Props) {
  const router = useRouter();
  const [comments, setComments] = useState(initialComments);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(parentId?: string) {
    const value = text.trim();
    if (!value || busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/videos/${videoId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: value, parentId }),
      });
      if (response.status === 401) {
        router.push("/login");
        return;
      }
      const data = (await response.json()) as {
        comment?: { id: string; content: string; createdAt: string; parentId: string | null };
        error?: string;
      };
      if (!response.ok || !data.comment) {
        setError(data.error ?? "Could not post comment");
        return;
      }
      const fresh = await fetch(`/api/videos/${videoId}/comments`);
      if (fresh.ok) {
        const payload = (await fresh.json()) as { comments: CommentDTO[] };
        setComments(payload.comments);
      }
      setText("");
    } finally {
      setBusy(false);
    }
  }

  async function toggleLike(comment: CommentDTO) {
    try {
      const response = await fetch(`/api/comments/${comment.id}/like`, { method: "POST" });
      if (response.status === 401) {
        router.push("/login");
        return;
      }
      if (!response.ok) return;
      const data = (await response.json()) as { liked: boolean; likesCount: number };
      const apply = (list: CommentDTO[]): CommentDTO[] =>
        list.map((item) =>
          item.id === comment.id
            ? { ...item, likedByMe: data.liked, likesCount: data.likesCount }
            : { ...item, replies: apply(item.replies) },
        );
      setComments((current) => apply(current));
    } catch {
      setError("Network error. Please try again.");
    }
  }

  const renderComment = (comment: CommentDTO, depth = 0): React.ReactNode => (
    <div key={comment.id} className={depth > 0 ? "ml-6 border-l border-[#303030] pl-4" : ""}>
      <div className="flex gap-3 py-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#3f3f3f] text-xs font-semibold">
          {initials(comment.author.name)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold">
            {comment.author.name}
            <span className="ml-2 font-normal text-[#888]">{timeAgo(comment.createdAt)}</span>
          </p>
          <p className="mt-1 whitespace-pre-wrap text-sm text-[#ddd]">{comment.content}</p>
          <div className="mt-2 flex items-center gap-4 text-xs text-[#aaa]">
            <button
              type="button"
              onClick={() => toggleLike(comment)}
              aria-pressed={comment.likedByMe}
              className={comment.likedByMe ? "text-[#ff4d6d]" : "hover:text-white"}
            >
              ♥ {formatCompact(comment.likesCount).replace(" views", "")}
            </button>
            {depth === 0 && (
              <button
                type="button"
                onClick={() => {
                  setText(`@${comment.author.name} `);
                  document.getElementById("new-comment")?.focus();
                }}
                className="hover:text-white"
              >
                Reply
              </button>
            )}
          </div>
        </div>
      </div>
      {comment.replies.map((reply) => renderComment(reply, depth + 1))}
    </div>
  );

  return (
    <section className="mt-8" aria-label="Comments">
      <h2 className="mb-4 text-lg font-semibold">
        {comments.reduce((total, comment) => total + 1 + comment.replies.length, 0)} Comments
      </h2>

      <div className="mb-6 flex gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#3f3f3f] text-xs font-semibold">
          {initials(userName || "You")}
        </span>
        <div className="flex-1">
          <label htmlFor="new-comment" className="sr-only">
            Add a comment
          </label>
          <textarea
            id="new-comment"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Add a comment..."
            rows={2}
            className="w-full resize-none rounded-lg border border-[#303030] bg-[#121212] px-3 py-2 text-sm outline-none focus:border-[#ff4d6d]"
          />
          <div className="mt-2 flex items-center gap-3">
            <button
              type="button"
              onClick={() => submit()}
              disabled={!text.trim() || busy}
              className="rounded-full bg-[#ff0033] px-4 py-2 text-sm font-semibold hover:bg-[#ff4d6d] disabled:opacity-50"
            >
              Comment
            </button>
            <span className="text-xs text-[#888]">Posting as {userName}</span>
          </div>
          {error && (
            <p role="alert" className="mt-2 text-xs text-[#ff8095]">{error}</p>
          )}
        </div>
      </div>

      {comments.length === 0 ? (
        <p className="rounded-lg border border-[#303030] bg-[#181818] px-4 py-8 text-center text-sm text-[#aaa]">
          No comments yet. Start the conversation.
        </p>
      ) : (
        <div className="divide-y divide-[#272727]">{comments.map((comment) => renderComment(comment))}</div>
      )}
    </section>
  );
}
