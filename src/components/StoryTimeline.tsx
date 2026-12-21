
import { useState } from 'react';
import Reveal from '@/components/Reveal';
import Portrait from '@/components/Portrait';
import {
  User,
  MapPin,
  Coins,
  GraduationCap,
  Wrench,
  Heart,
} from 'lucide-react';
import { storyPoints } from '@/data/content';

const pointIcons = [
  User,
  Heart,
  User,
  Heart,
  GraduationCap,
  MapPin,
  Coins,
  User,
  GraduationCap,
  Wrench,
];

const storyImages = [
  '/story-beginnings.jpg',
  '/story-mother.jpg',
  '/story-breadwinner.jpg',
  '/AnOrphan.jpg',
  '/UniversitytheDropOut.jpg',
  '/NewCountry.jpg',
];
export default function StoryTimeline() {
  const [showMore, setShowMore] = useState(false);

  const visibleStoryPoints = showMore
    ? storyPoints
    : storyPoints.slice(0, 3);

  return (
    <section
      id="story"
      className="relative bg-ivory-50 py-16 md:py-20 lg:py-24"
    >
      <div className="container-wide">

        {/* Headline */}
        <Reveal className="mb-10 md:mb-14 lg:mb-16">
          <div className="max-w-4xl">
            <p className="eyebrow mb-4">The Story</p>

            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-light leading-snug text-charcoal-900 text-balance">
              I am not just a storyteller.
              <br />
              <span className="italic text-earth-terracotta">
                I am the story.
              </span>
            </h2>

            <div className="mt-6 h-px w-24 bg-earth-ochre/40" />
          </div>
        </Reveal>

        {/* Story timeline */}
        <div className="space-y-12 md:space-y-16 lg:space-y-20">
          {visibleStoryPoints.map((point, i) => {
            const Icon = pointIcons[i] || User;
const isEven = i % 2 === 0;
const hasImage = Boolean(storyImages[i]);

            return (
              <Reveal key={point.year}>
                <div
  className={`grid grid-cols-1 items-center gap-6 md:gap-10 lg:gap-12 ${
    hasImage
      ? isEven
        ? 'lg:grid-cols-[1fr_1.2fr]'
        : 'lg:grid-cols-[1.2fr_1fr]'
      : 'mx-auto w-full max-w-3xl'
  }`}
>

                  {/* Image / Portrait */}
{hasImage && (
  <div className={isEven ? '' : 'lg:order-2'}>
    <div className="group relative mx-auto max-w-[440px] overflow-hidden">
      <Portrait
  label={point.title}
  sublabel={point.year}
  icon={Icon}
  aspect="landscape"
  dark={i % 3 === 0}
  image={storyImages[i]}
  cleanImage={true}
  className="transition-transform duration-700 group-hover:scale-[1.02]"
/>
    </div>
  </div>
)}

                  {/* Text */}
                  <div className={hasImage && !isEven ? 'lg:order-1' : ''}>

                    {/* Year tag */}
                    <div className="mb-3 flex items-center gap-4">
                      <span className="text-xs font-medium uppercase tracking-[0.3em] text-earth-ochre">
                        {point.year}
                      </span>

                      <span className="h-px flex-1 bg-charcoal-200" />

                      <span className="text-xs font-medium text-charcoal-300">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="mb-3 font-serif text-2xl font-light text-charcoal-900 md:text-3xl">
                      {point.title}
                    </h3>

                    {/* Text */}
                    <p className={`font-serif text-base leading-relaxed text-charcoal-500 md:text-lg text-pretty ${
  hasImage ? 'max-w-lg' : 'max-w-3xl'
}`}>
                      {point.text}
                    </p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* Read More / Read Less */}
        {storyPoints.length > 3 && (
          <Reveal className="mt-12 md:mt-16" delay={1}>
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setShowMore(!showMore)}
                aria-expanded={showMore}
                className="group inline-flex items-center gap-4 border-b border-earth-ochre/60 pb-3 text-xs font-medium uppercase tracking-[0.3em] text-charcoal-900 transition-colors duration-300 hover:border-earth-terracotta hover:text-earth-terracotta"
              >
                <span>
                  {showMore ? 'Read Less' : 'Read More'}
                </span>

                <span
                  className={`text-lg transition-transform duration-300 ${
                    showMore
                      ? 'rotate-180'
                      : 'group-hover:translate-y-1'
                  }`}
                >
                  ↓
                </span>
              </button>
            </div>
          </Reveal>
        )}

        {/* Closing statement */}
        <Reveal className="mt-16 md:mt-20 lg:mt-24" delay={2}>
          <div className="border-t border-charcoal-200 pt-10 text-center">
            <p className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-light italic leading-snug text-charcoal-900 text-balance">
              If I can rise,
              <br />
              <span className="text-earth-terracotta">
                so can you.
              </span>
            </p>
          </div>
        </Reveal>

      </div>
    </section>
  );
}
