import { Mic, Clock } from 'lucide-react';
import type { Episode } from '@/data/content';

export default function EpisodeCard({
  episode,
  featured = false,
}: {
  episode: Episode;
  featured?: boolean;
}) {
  return (
    <article
      className={`group relative overflow-hidden bg-charcoal-800 border border-charcoal-700 transition-all duration-500 hover:border-accent/50 ${
        featured ? 'lg:flex lg:items-center' : ''
      }`}
    >
      {/* Podcast Artwork */}

      <div
        className={`relative overflow-hidden bg-charcoal-900 ${
          featured
            ? 'aspect-[16/10] lg:aspect-[4/3] lg:w-1/2'
            : 'aspect-[16/10]'
        }`}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-charcoal-700 via-charcoal-800 to-charcoal-900" />

        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center">

          <Mic className="h-12 w-12 text-accent" />

          <span className="text-xs uppercase tracking-widest text-ivory-200">
            The Orphan's Masterclass
          </span>

        </div>
      </div>

      {/* Content */}

      <div className={featured ? 'p-8 lg:p-12 lg:w-1/2' : 'p-6'}>

        {/* Meta */}

        <div className="mb-3 flex items-center gap-4 text-xs text-charcoal-300">

          <span className="font-medium uppercase tracking-[0.2em] text-accent">
            {episode.number}
          </span>

          <span className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            {episode.duration}
          </span>

        </div>

        {/* Title */}

        <h3
          className={`mb-3 font-serif font-light text-ivory-50 transition-colors duration-300 group-hover:text-accent ${
            featured ? 'text-2xl md:text-3xl' : 'text-xl'
          }`}
        >
          {episode.title}
        </h3>

        {/* Description */}

        <p
          className={`mb-6 text-charcoal-300 leading-relaxed text-pretty ${
            featured ? 'text-base md:text-lg' : 'text-sm'
          }`}
        >
          {episode.description}
        </p>

        <p className="text-xs italic text-charcoal-400">
          Playback currently unavailable.
        </p>

      </div>
    </article>
  );
}