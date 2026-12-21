import { supabase } from '@/lib/supabase';

export const YOUTUBE_CHANNEL_ID =
  'UC7vzTrwDrkC92SNIi0FhJIg';

export const YOUTUBE_CHANNEL_URL =
  `https://www.youtube.com/channel/${YOUTUBE_CHANNEL_ID}`;

export interface YouTubeVideo {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  publishedAt: string;
  duration: string;
  viewCount: number;
  likeCount: number | null;
  commentCount: number | null;
  videoUrl: string;
  embedUrl: string;
  featured?: boolean;
}

export type YouTubeSortOption =
  | 'latest'
  | 'popular'
  | 'oldest';

export interface YouTubeVideosResponse {
  videos: YouTubeVideo[];
  totalResults: number;
  nextPageToken: string | null;
}

export type YouTubeLoadingStatus =
  | 'idle'
  | 'loading'
  | 'success'
  | 'error';

// Retained for compatibility with any other existing imports.
// Demo episodes are no longer used in either development or production.
export const demoYouTubeVideos: YouTubeVideo[] = [];

type PodcastEpisodeRow = {
  youtube_video_id: string | null;
  title: string;
  description: string;
  thumbnail_url: string | null;
  published_at: string | null;
  episode_date: string | null;
  duration_seconds: number | null;
  view_count: number | string | null;
  like_count: number | string | null;
  comment_count: number | string | null;
  is_embeddable: boolean;
  featured: boolean;
};

function formatDuration(seconds: number | null): string {
  if (
    seconds === null ||
    !Number.isSafeInteger(seconds) ||
    seconds < 0
  ) {
    return '';
  }

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainder = seconds % 60;
  const paddedSeconds = String(remainder).padStart(2, '0');

  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, '0')}:${paddedSeconds}`
    : `${minutes}:${paddedSeconds}`;
}

function formatCount(value: number | string | null): number | null {
  if (value === null || value === '') return null;

  const count = Number(value);
  return Number.isFinite(count) && count >= 0
    ? Math.trunc(count)
    : null;
}

function toYouTubeVideo(row: PodcastEpisodeRow): YouTubeVideo | null {
  const id = row.youtube_video_id;

  if (!id || !/^[A-Za-z0-9_-]{11}$/.test(id)) {
    return null;
  }

  const videoUrl = `https://www.youtube.com/watch?v=${id}`;

  return {
    id,
    title: row.title,
    description: row.description ?? '',
    thumbnailUrl: row.thumbnail_url ?? '',
    publishedAt: row.published_at ??
      (row.episode_date ? `${row.episode_date}T00:00:00Z` : ''),
    duration: formatDuration(row.duration_seconds),
    viewCount: formatCount(row.view_count) ?? 0,
    likeCount: formatCount(row.like_count),
    commentCount: formatCount(row.comment_count),
    videoUrl,
    // If embedding is disabled, the existing card offers Watch on YouTube.
    embedUrl: row.is_embeddable
      ? `https://www.youtube-nocookie.com/embed/${id}`
      : '',
    featured: row.featured === true,
  };
}

// Read the cached, verified public episodes. The browser never calls the
// Google Data API or the secret-protected YouTube synchronization function.
export async function fetchYouTubeVideos():
  Promise<YouTubeVideosResponse> {
  const { data, error } = await supabase
    .from('podcast_episodes')
    .select(
      'youtube_video_id,title,description,thumbnail_url,published_at,episode_date,duration_seconds,view_count,like_count,comment_count,is_embeddable,featured'
    )
    .eq('status', 'published')
    .eq('youtube_available', true)
    .order('published_at', { ascending: false, nullsFirst: false })
    .order('id', { ascending: true })
    .limit(500);

  if (error) {
    // Don't expose internal database error messages to public visitors.
    console.error('Unable to load public podcast episodes:', error.code);
    throw new Error('Unable to load podcast episodes. Please try again.');
  }

  const rows = (data ?? []) as PodcastEpisodeRow[];
  const videos = rows
    .map(toYouTubeVideo)
    .filter((video): video is YouTubeVideo => video !== null);

  return {
    videos,
    totalResults: videos.length,
    nextPageToken: null,
  };
}

function dateValue(value: string): number {
  const timestamp = Date.parse(value);
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

// Retain the hook's existing interface; the public site has no sort control.
export function sortYouTubeVideos(
  videos: YouTubeVideo[],
  sortBy: YouTubeSortOption = 'latest'
): YouTubeVideo[] {
  const sortedVideos = [...videos];

  switch (sortBy) {
    case 'popular':
      return sortedVideos.sort((a, b) => b.viewCount - a.viewCount);
    case 'oldest':
      return sortedVideos.sort((a, b) =>
        dateValue(a.publishedAt) - dateValue(b.publishedAt)
      );
    case 'latest':
    default:
      return sortedVideos.sort((a, b) =>
        dateValue(b.publishedAt) - dateValue(a.publishedAt)
      );
  }
}
