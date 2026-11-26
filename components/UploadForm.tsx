"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { UploadIcon } from "@/components/Icons";

const MAX_BYTES = 25 * 1024 * 1024;
const ALLOWED = ["video/mp4", "video/webm", "video/ogg", "video/quicktime"];

export function UploadForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const file = form.get("file");
    if (!(file instanceof File) || file.size === 0) {
      setError("Choose a video file.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("File is larger than 25 MB.");
      return;
    }
    if (!ALLOWED.includes(file.type)) {
      setError("Unsupported type. Use MP4, WebM, OGG or MOV.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/videos", { method: "POST", body: form });
      const data = (await response.json()) as {
        video?: { id: string };
        error?: string;
      };
      if (!response.ok || !data.video) {
        setError(data.error ?? "Upload failed");
        return;
      }
      router.push(`/watch/${data.video.id}`);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="space-y-5 rounded-xl border border-[#303030] bg-[#181818] p-6"
    >
      <div>
        <label htmlFor="title" className="mb-1 block text-sm font-medium">
          Title <span className="text-[#ff8095]">*</span>
        </label>
        <input
          id="title"
          name="title"
          required
          minLength={3}
          maxLength={200}
          placeholder="Give your video a title"
          className="w-full rounded-md border border-[#3f3f3f] bg-[#121212] px-3 py-2.5 text-sm outline-none focus:border-[#ff4d6d]"
        />
      </div>

      <div>
        <label htmlFor="description" className="mb-1 block text-sm font-medium">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          maxLength={10000}
          placeholder="Tell viewers about this video"
          className="w-full resize-none rounded-md border border-[#3f3f3f] bg-[#121212] px-3 py-2.5 text-sm outline-none focus:border-[#ff4d6d]"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="tags" className="mb-1 block text-sm font-medium">
            Tags <span className="font-normal text-[#888]">(comma separated)</span>
          </label>
          <input
            id="tags"
            name="tags"
            maxLength={500}
            placeholder="node, api, backend"
            className="w-full rounded-md border border-[#3f3f3f] bg-[#121212] px-3 py-2.5 text-sm outline-none focus:border-[#ff4d6d]"
          />
        </div>
        <div>
          <label htmlFor="visibility" className="mb-1 block text-sm font-medium">
            Visibility
          </label>
          <select
            id="visibility"
            name="visibility"
            defaultValue="public"
            className="w-full rounded-md border border-[#3f3f3f] bg-[#121212] px-3 py-2.5 text-sm outline-none focus:border-[#ff4d6d]"
          >
            <option value="public">Public — listed for everyone</option>
            <option value="unlisted">Unlisted — anyone with the link</option>
            <option value="private">Private — only you</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="file" className="mb-1 block text-sm font-medium">
          Video file <span className="text-[#ff8095]">*</span>
        </label>
        <input
          id="file"
          name="file"
          type="file"
          required
          accept="video/mp4,video/webm,video/ogg,video/quicktime"
          className="block w-full text-sm text-[#aaa] file:mr-3 file:rounded-full file:border-0 file:bg-[#303030] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-[#3f3f3f]"
        />
        <p className="mt-1 text-xs text-[#888]">MP4, WebM, OGG or MOV · up to 25 MB</p>
      </div>

      {error && (
        <p role="alert" className="rounded-md bg-[#ff0033]/10 px-3 py-2 text-sm text-[#ff8095]">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="flex items-center gap-2 rounded-full bg-[#ff0033] px-5 py-2.5 text-sm font-semibold hover:bg-[#ff4d6d] disabled:opacity-60"
      >
        <UploadIcon className="h-4 w-4" />
        {busy ? "Uploading..." : "Publish video"}
      </button>
    </form>
  );
}
