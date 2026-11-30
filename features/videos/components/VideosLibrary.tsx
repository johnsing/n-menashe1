"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import {
  VIDEO_CATEGORIES,
  thumbnailUrl,
  videoPath,
  type Video,
  type VideoCategory,
} from "../lib/video-data";
import { useVideoLibrary } from "../lib/use-video-library";

const FILTER_OPTIONS: { key: VideoCategory | "all"; label: string }[] = [
  { key: "all", label: "All" },
  ...VIDEO_CATEGORIES.map((category) => ({ key: category, label: category })),
];

function VideoPoster({
  video,
  eager = false,
  sizes,
}: {
  video: Video;
  eager?: boolean;
  sizes: string;
}) {
  return (
    <div className="video-frame video-poster">
      <Link
        className="video-poster-link"
        href={videoPath(video)}
        aria-label={`Watch ${video.title}`}
      >
        <Image
          className="video-poster-img"
          src={thumbnailUrl(video)}
          alt=""
          fill
          sizes={sizes}
          loading={eager ? "eager" : "lazy"}
        />
        <span className="video-poster-provider" aria-hidden="true">
          YouTube
        </span>
      </Link>
    </div>
  );
}

function VideoCard({
  video,
  eager,
}: {
  video: Video;
  eager: boolean;
}) {
  return (
    <article className="video-tile">
      <VideoPoster
        video={video}
        eager={eager}
        sizes="(max-width: 560px) 100vw, (max-width: 820px) 50vw, (max-width: 1100px) 33vw, 25vw"
      />

      <div className="video-tile-body">
        <div className="video-tile-copy">
          <Link className="video-tile-link" href={videoPath(video)}>
            <h2>{video.title}</h2>
          </Link>
          {video.speaker && (
            <p className="video-speaker">{video.speaker}</p>
          )}
          {video.category && (
            <span className="video-category-tag">{video.category}</span>
          )}
        </div>
      </div>
    </article>
  );
}

export default function VideosLibrary({
  initialVideos,
}: {
  initialVideos: Video[];
}) {
  const { videos, isLoading, loadError, isConfigured } =
    useVideoLibrary(initialVideos);

  const [activeCategory, setActiveCategory] = useState<
    VideoCategory | "all"
  >("all");

  const categoryCounts = useMemo(() => {
    const counts = {
      all: videos.length,
    } as Record<VideoCategory | "all", number>;

    for (const category of VIDEO_CATEGORIES) counts[category] = 0;
    for (const video of videos) {
      if (video.category) counts[video.category] += 1;
    }

    return counts;
  }, [videos]);

  const visibleVideos = useMemo(
    () =>
      activeCategory === "all"
        ? videos
        : videos.filter((video) => video.category === activeCategory),
    [activeCategory, videos],
  );

  return (
    <div className="container videos-page" lang="en" dir="ltr">
      <header className="videos-hero">
        <div className="videos-hero-copy">
          <p className="videos-kicker">Video library</p>
          <h1>Videos</h1>
          <p className="videos-sub">
            Torah &amp; holiday teachings — browse the lessons and open one to
            watch it in the full player. New lessons are added by the
            N-MENASHE team.
          </p>
        </div>
      </header>

      {loadError && (
        <p className="videos-load-error" role="alert">
          {loadError}
        </p>
      )}

      {videos.length > 0 && (
        <div
          className="video-filters"
          role="group"
          aria-label="Filter videos by category"
        >
          {FILTER_OPTIONS.map((option) => (
            <button
              key={option.key}
              type="button"
              className="video-filter"
              aria-pressed={activeCategory === option.key}
              onClick={() => setActiveCategory(option.key)}
            >
              {option.label}
              <span className="video-filter-count">
                {categoryCounts[option.key]}
              </span>
            </button>
          ))}
        </div>
      )}

      {isLoading && videos.length === 0 ? (
        <div className="videos-empty" role="status">
          <p className="videos-kicker">Loading videos</p>
          <p>Fetching the shared library…</p>
        </div>
      ) : videos.length === 0 ? (
        <div className="videos-empty">
          <p className="videos-kicker">No videos yet</p>
          <p>
            {isConfigured
              ? "The team is preparing the first lessons."
              : "Finish the Supabase setup to start the library."}
          </p>
        </div>
      ) : visibleVideos.length === 0 ? (
        <div className="videos-empty">
          <p className="videos-kicker">Nothing in {activeCategory}</p>
          <p>No videos have this category yet.</p>
          <button
            type="button"
            className="video-filter-reset"
            onClick={() => setActiveCategory("all")}
          >
            Show all videos
          </button>
        </div>
      ) : (
        <div className="videos-grid">
          {visibleVideos.map((video, index) => (
            <VideoCard
              key={video.id}
              video={video}
              eager={index === 0}
            />
          ))}
        </div>
      )}
    </div>
  );
}
