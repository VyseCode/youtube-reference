"use client";

import { useEffect, useRef } from "react";

export function ViewTracker({ videoId }: { videoId: string }) {
  const tracked = useRef(false);

  useEffect(() => {
    if (tracked.current) return;
    tracked.current = true;
    void fetch(`/api/videos/${videoId}/view`, { method: "POST" }).catch(() => undefined);
  }, [videoId]);

  return null;
}
