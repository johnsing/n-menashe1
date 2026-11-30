"use client";

import { useEffect, useMemo, useState } from "react";

import type { Video } from "./video-data";
import { isCloudLibraryEnabled } from "./supabase";
import { fetchSharedVideos } from "./video-store";

export type VideoLibraryStatus = "loading" | "ready" | "error";

const CONFIG_ERROR =
  "Video storage is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY) to .env.local, then restart the server.";

export function useVideoLibrary(initialVideos: Video[]) {
  // Start empty so the server and first client render match.
  const [storedVideos, setStoredVideos] = useState<Video[]>([]);
  const [status, setStatus] = useState<VideoLibraryStatus>(
    isCloudLibraryEnabled ? "loading" : "error",
  );
  const [loadError, setLoadError] = useState(
    isCloudLibraryEnabled ? "" : CONFIG_ERROR,
  );

  useEffect(() => {
    if (!isCloudLibraryEnabled) return;

    let cancelled = false;

    async function loadSharedVideos() {
      try {
        const sharedVideos = await fetchSharedVideos();
        if (cancelled) return;

        setStoredVideos(sharedVideos);
        setStatus("ready");
      } catch {
        if (cancelled) return;

        setStoredVideos([]);
        setStatus("error");
        setLoadError(
          "Could not load the shared video library. Check your connection and reload the page.",
        );
      }
    }

    void loadSharedVideos();
    return () => {
      cancelled = true;
    };
  }, []);

  const videos = useMemo(() => {
    const seedIds = new Set(initialVideos.map((video) => video.id));
    const storedOnlyVideos = storedVideos.filter(
      (video) => !seedIds.has(video.id),
    );

    return [...initialVideos, ...storedOnlyVideos];
  }, [initialVideos, storedVideos]);

  return {
    videos,
    isLoading: status === "loading",
    loadError,
    isConfigured: isCloudLibraryEnabled,
  };
}
