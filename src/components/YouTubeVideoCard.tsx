import {
  Mic,
  Eye,
  ThumbsUp,
  MessageCircle,
  CalendarDays,
  Play,
  Youtube,
  X,
} from 'lucide-react';

import type { YouTubeVideo } from '@/services/youtube';
import { useState } from 'react';

interface YouTubeVideoCardProps {
  video: YouTubeVideo;
}

export default function YouTubeVideoCard({
  video,
}: YouTubeVideoCardProps) {

  const [failedThumbnail, setFailedThumbnail] =
    useState<string | null>(null);

  const showThumbnail =
    Boolean(video.thumbnailUrl) &&
    failedThumbnail !== video.thumbnailUrl;
const [isPlaying, setIsPlaying] = useState(false);

const canPlayVideo = Boolean(video.embedUrl);

const canOpenYouTube = Boolean(video.videoUrl);


    // Format publication date

const publishedDate = new Date(video.publishedAt);

const formattedDate = Number.isNaN(publishedDate.getTime())
  ? 'Date unavailable'
  : publishedDate.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    });

// Format video statistics

const formatNumber = (value: number) => {
  return new Intl.NumberFormat('en-GB').format(value);
};

  return (
    <article className="overflow-hidden border border-charcoal-900/10 bg-ivory-50">

      {/* Video Thumbnail */}

      <div className="relative aspect-video overflow-hidden bg-charcoal-900">

        {isPlaying && canPlayVideo ? (

  <iframe
    src={video.embedUrl}
    title={video.title}
    className="h-full w-full border-0"
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
    allowFullScreen
    referrerPolicy="strict-origin-when-cross-origin"
  />

) : showThumbnail ? (

          <img
            src={video.thumbnailUrl}
            alt={video.title}
            loading="lazy"
            onError={() =>
              setFailedThumbnail(video.thumbnailUrl)
            }
            className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
          />

        ) : (

          <div className="flex h-full w-full flex-col items-center justify-center gap-4 px-6 text-center">

            <Mic className="h-12 w-12 text-earth-ochre" />

            <span className="text-xs uppercase tracking-widest text-ivory-100/70">
              The Orphan's Masterclass
            </span>

          </div>

                )}

        {/* Video Duration */}

        {!isPlaying && video.duration && (
          <span className="absolute bottom-3 right-3 rounded-sm bg-black/80 px-2 py-1 text-xs font-medium text-white">
            {video.duration}
          </span>
        )}

      </div>

      {/* Video Information */}

<div className="space-y-4 p-6">

  <div className="flex flex-wrap items-center justify-between gap-2">

  <span className="text-xs font-medium uppercase tracking-widest text-earth-ochre">
    Podcast Episode
  </span>

  <span className="flex items-center gap-1.5 text-xs text-charcoal-900/50">
    <CalendarDays className="h-3.5 w-3.5" />
    {formattedDate}
  </span>

</div>
  {/* Video Title */}

  <h3 className="line-clamp-2 font-serif text-2xl leading-tight text-charcoal-900">
    {video.title}
  </h3>

  {/* Video Description */}

  <p className="line-clamp-3 text-sm leading-relaxed text-charcoal-900/60">
    {video.description.trim() ||
      'Explore this episode of The Orphan’s Masterclass.'}
  </p>
{/* Video Statistics */}

<div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-charcoal-900/10 pt-4 text-xs text-charcoal-900/60">

  <span className="flex items-center gap-1.5">
    <Eye className="h-4 w-4" />
    {formatNumber(video.viewCount)} views
  </span>

  {video.likeCount !== null && (
    <span className="flex items-center gap-1.5">
      <ThumbsUp className="h-4 w-4" />
      {formatNumber(video.likeCount)} likes
    </span>
  )}

  {video.commentCount !== null && (
    <span className="flex items-center gap-1.5">
      <MessageCircle className="h-4 w-4" />
      {formatNumber(video.commentCount)} comments
    </span>
  )}

</div>
{/* Video Playback Actions */}

<div className="flex flex-wrap items-center gap-3 border-t border-charcoal-900/10 pt-4">

  <button
    type="button"
    disabled={!canPlayVideo}
    onClick={() => setIsPlaying((previous) => !previous)}
    className="inline-flex items-center justify-center gap-2 bg-charcoal-900 px-4 py-3 text-xs font-medium text-white transition-colors hover:bg-charcoal-900/80 disabled:cursor-not-allowed disabled:opacity-40"
  >
    {isPlaying ? (
      <X className="h-4 w-4" />
    ) : (
      <Play className="h-4 w-4" />
    )}

    {isPlaying ? 'Close Player' : 'Watch Episode'}

  </button>

  {canOpenYouTube ? (

    <a
      href={video.videoUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 text-xs font-medium text-earth-ochre transition-opacity hover:opacity-70"
    >
      <Youtube className="h-5 w-5" />
      Watch on YouTube
    </a>

  ) : (

    <button
      type="button"
      disabled
      className="inline-flex cursor-not-allowed items-center gap-2 text-xs font-medium text-charcoal-900/40"
    >
      <Youtube className="h-5 w-5" />
      Watch on YouTube
    </button>

  )}

</div>

{!canPlayVideo && !canOpenYouTube && (
  <p className="text-xs italic text-charcoal-900/50">
    Demonstration episode — playback unavailable.
  </p>
)}
</div>
    </article>

    
  );
}