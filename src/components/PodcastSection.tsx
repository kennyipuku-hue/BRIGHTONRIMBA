import { useState } from 'react';
import Reveal from '@/components/Reveal';
import YouTubeVideoCard from '@/components/YouTubeVideoCard';
import { useYouTubeVideos } from '@/hooks/useYouTubeVideos';
import { YOUTUBE_CHANNEL_URL } from '@/services/youtube';
import { ArrowRight, Search, X } from 'lucide-react';

function YouTubeEpisodes() {
  const { sortedVideos, status, error, retry } = useYouTubeVideos();
  const [searchTerm, setSearchTerm] = useState('');

  const query = searchTerm.trim().toLowerCase();
  const filteredVideos = sortedVideos.filter((video) =>
    video.title.toLowerCase().includes(query) ||
    video.description.toLowerCase().includes(query)
  );

  const featuredVideo = filteredVideos.find((video) => video.featured);
  const latestVideos = filteredVideos.filter(
    (video) => video.id !== featuredVideo?.id
  );

  if (status === 'idle' || status === 'loading') {
    return (
      <p role="status" className="py-12 text-center text-charcoal-500">
        Loading episodes...
      </p>
    );
  }

  if (status === 'error') {
    return (
      <div className="py-12 text-center">
        <p role="alert" className="mb-4 text-charcoal-500">
          {error || 'Unable to load episodes.'}
        </p>

        <button
          type="button"
          onClick={retry}
          className="btn-primary"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (sortedVideos.length === 0) {
    return (
      <Reveal>
        <div className="grid overflow-hidden border border-charcoal-900/10 bg-ivory-50 md:grid-cols-[1fr_1.2fr]">
          <div className="aspect-video overflow-hidden bg-charcoal-900 md:aspect-auto">
            <img
              src="/podcast-cover.jpeg"
              alt="The Orphan's Masterclass podcast artwork"
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="flex flex-col justify-center p-8 md:p-12">
            <h3 className="font-serif text-3xl font-light text-charcoal-900 md:text-4xl">
              Coming soon.
            </h3>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-charcoal-500 md:text-base">
              Our first conversations are on the way. Subscribe on YouTube
              to be notified when a new episode is released.
            </p>

            <div className="mt-7">
              <a
                href={`${YOUTUBE_CHANNEL_URL}?sub_confirmation=1`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                Subscribe on YouTube
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </Reveal>
    );
  }

  return (
    <>
      {/* Episode Search */}
      <div className="mb-8 max-w-xl">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-charcoal-400" />

          <input
            type="search"
            aria-label="Search podcast episodes"
            placeholder="Search for an episode..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full border border-charcoal-900/15 bg-ivory-50 py-4 pl-12 pr-12 text-sm text-charcoal-900 outline-none focus:border-earth-ochre"
          />

          {searchTerm && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearchTerm('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-charcoal-400 hover:text-charcoal-900"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <p aria-live="polite" className="mt-3 text-xs text-charcoal-500">
          {filteredVideos.length}{' '}
          {filteredVideos.length === 1 ? 'episode' : 'episodes'} found
        </p>
      </div>

      {/* Episode Results */}
      {filteredVideos.length > 0 ? (
        <>
          {featuredVideo && (
            <Reveal className="mb-12">
              <h3 className="mb-5 font-serif text-2xl font-light text-charcoal-900 md:text-3xl">
                Featured Episode
              </h3>
              <div className="max-w-3xl">
                <YouTubeVideoCard key={featuredVideo.id} video={featuredVideo} />
              </div>
            </Reveal>
          )}

          {latestVideos.length > 0 && (
            <>
              <Reveal className="mb-8">
                <h3 className="font-serif text-2xl font-light text-charcoal-900 md:text-3xl">
                  Latest Episodes
                </h3>
              </Reveal>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
                {latestVideos.map((video, i) => (
                  <Reveal
                    key={video.id}
                    delay={((i % 3) + 1) as 1 | 2 | 3}
                  >
                    <YouTubeVideoCard video={video} />
                  </Reveal>
                ))}
              </div>
            </>
          )}
        </>
      ) : (
        <div className="py-12 text-center">
          <Search className="mx-auto mb-4 h-10 w-10 text-charcoal-400" />

          <h4 className="font-serif text-xl text-charcoal-900">
            No episodes found
          </h4>

          <p className="mt-2 text-sm text-charcoal-500">
            Try searching for a different title or keyword.
          </p>

          <button
            type="button"
            onClick={() => setSearchTerm('')}
            className="mt-5 text-sm font-medium text-earth-ochre"
          >
            Clear search
          </button>
        </div>
      )}
    </>
  );
}

export default function PodcastSection() {
  return (
    <section
      id="masterclass"
      className="relative bg-ivory-100 py-24 md:py-32 lg:py-40 overflow-hidden"
    >
      <div className="container-wide">
        {/* Header */}
        <Reveal className="mb-16 md:mb-20">
          <div className="max-w-3xl">
            <p className="eyebrow mb-6">The Podcast</p>

            <h2 className="font-serif text-display font-light text-charcoal-900 text-balance">
              The Orphan's{' '}
              <span className="italic text-earth-terracotta">
                Masterclass
              </span>
            </h2>

            <p className="mt-4 font-serif text-xl italic text-charcoal-400">
              A masterclass in resilience.
            </p>

            <div className="mt-8 h-px w-32 bg-earth-ochre/40" />
          </div>
        </Reveal>

        {/* Description */}
        <Reveal delay={1} className="mb-16 md:mb-20">
          <div className="max-w-2xl space-y-5">
            <p className="font-serif text-lg leading-relaxed text-charcoal-500 md:text-xl text-pretty">
              "The Orphan's Masterclass is a podcast for
              anyone who has ever been counted out."
              Brighton shares real conversations around
              resilience, faith, adversity, humble beginnings
              and what it takes to rise again — no matter
              where you started.
            </p>

            <p className="font-serif text-lg leading-relaxed text-charcoal-500 md:text-xl text-pretty">
              Real stories of how orphans grow up and what
              it takes to rise, told by people who lived them.
            </p>
          </div>
        </Reveal>

        {/* Real episodes in both development and production */}
        <YouTubeEpisodes />

        {/* CTA */}
        <Reveal className="mt-16 text-center" delay={2}>
          <a
            href={YOUTUBE_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
          >
            Explore the Masterclass
            <ArrowRight className="h-4 w-4" />
          </a>
        </Reveal>
      </div>
    </section>
  );
}
