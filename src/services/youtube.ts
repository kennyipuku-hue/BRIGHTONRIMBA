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
  // Demonstration videos for local development only

export const demoYouTubeVideos: YouTubeVideo[] =
  import.meta.env.DEV
    ? [
        {
          id: 'demo-video-001',
          title: 'Finding Hope After Loss',
          description:
            'A demonstration episode about resilience, hope and rebuilding your life after difficult circumstances.',
          thumbnailUrl: '',
          publishedAt: '2026-12-10T09:00:00Z',
          duration: '42:15',
          viewCount: 1250,
          likeCount: 98,
          commentCount: 24,
          videoUrl: '',
          embedUrl: '',
        },
        {
          id: 'demo-video-002',
          title: 'Beyond Your Circumstances',
          description:
            'A demonstration conversation about personal growth and overcoming limitations.',
          thumbnailUrl: '',
          publishedAt: '2026-12-15T09:00:00Z',
          duration: '38:20',
          viewCount: 3400,
          likeCount: 215,
          commentCount: 56,
          videoUrl: '',
          embedUrl: '',
        },
        {
          id: 'demo-video-003',
          title: 'The Power of Mentorship',
          description:
            'A demonstration episode about education, mentorship and creating opportunities.',
          thumbnailUrl: '',
          publishedAt: '2026-12-18T09:00:00Z',
          duration: '45:10',
          viewCount: 870,
          likeCount: 67,
          commentCount: 18,
          videoUrl: '',
          embedUrl: '',
        },
      ]
    : [];
    // YouTube video retrieval service

export async function fetchYouTubeVideos():
  Promise<YouTubeVideosResponse> {

  // Local development preview
  if (import.meta.env.DEV) {

    // Simulate a network request
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 800);
    });

    return {
      videos: demoYouTubeVideos.map((video) => ({
        ...video,
      })),
      totalResults: demoYouTubeVideos.length,
      nextPageToken: null,
    };
  }

  // Live API integration will be configured later
  throw new Error(
    'YouTube integration is not configured yet.'
  );
}

// YouTube video sorting service

export function sortYouTubeVideos(
  videos: YouTubeVideo[],
  sortBy: YouTubeSortOption = 'latest'
): YouTubeVideo[] {

  const sortedVideos = [...videos];

  switch (sortBy) {

    case 'popular':
      return sortedVideos.sort(
        (a, b) => b.viewCount - a.viewCount
      );

    case 'oldest':
      return sortedVideos.sort(
        (a, b) =>
          new Date(a.publishedAt).getTime() -
          new Date(b.publishedAt).getTime()
      );

    case 'latest':
    default:
      return sortedVideos.sort(
        (a, b) =>
          new Date(b.publishedAt).getTime() -
          new Date(a.publishedAt).getTime()
      );
  }
}