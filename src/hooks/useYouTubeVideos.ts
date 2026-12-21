import {
  useState,
  useEffect,
  useMemo,
  useCallback,
} from 'react'; 

import {
  fetchYouTubeVideos,
  sortYouTubeVideos,
} from '@/services/youtube';

import type {
  YouTubeVideo,
  YouTubeSortOption,
  YouTubeLoadingStatus,
} from '@/services/youtube';

export function useYouTubeVideos() {

  const [videos, setVideos] =
    useState<YouTubeVideo[]>([]);

  const [status, setStatus] =
    useState<YouTubeLoadingStatus>('idle');

  const [error, setError] =
    useState<string | null>(null);

  const [sortBy, setSortBy] =
    useState<YouTubeSortOption>('latest');

  const [totalResults, setTotalResults] =
    useState<number>(0);

  const [nextPageToken, setNextPageToken] =
    useState<string | null>(null);

    const [refreshKey, setRefreshKey] =
  useState<number>(0);

const refreshVideos = useCallback(() => {
  setRefreshKey((previousKey) => previousKey + 1);
}, []);

// Automatically retrieve YouTube videos

useEffect(() => {

  let isActive = true;

  const loadVideos = async () => {

    setStatus('loading');
    setError(null);

    try {

      const response = await fetchYouTubeVideos();

      if (!isActive) return;

      setVideos(response.videos);
      setTotalResults(response.totalResults);
      setNextPageToken(response.nextPageToken);

      setStatus('success');

    } catch (err) {

      if (!isActive) return;

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to retrieve podcast episodes.'
      );

      setStatus('error');

    }
  };

  void loadVideos();

    return () => {
    isActive = false;
  };

}, [refreshKey]);

// Automatically sort retrieved videos

const sortedVideos = useMemo(() => {
  return sortYouTubeVideos(videos, sortBy);
}, [videos, sortBy]);

  return {
  videos,
  sortedVideos,
  setVideos,
    status,
    setStatus,
    error,
    setError,
    sortBy,
    setSortBy,
    totalResults,
    setTotalResults,
    nextPageToken,
setNextPageToken,
refreshVideos,
retry: refreshVideos,
  };
}