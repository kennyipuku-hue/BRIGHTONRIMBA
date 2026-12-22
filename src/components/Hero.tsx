import { useEffect, useState } from 'react';
import BookingModal from '@/components/BookingModal';
import PartnershipModal from '@/components/PartnershipModal';
import { ArrowDown, Headphones } from 'lucide-react';
import { heroRoles } from '@/data/content';

const heroQuotes = [
  "No amount of humble beginnings can stop you from becoming all you were created to be.",

  "I'm not just a motivational speaker. I'm a chemical engineer who understands transformation, a pastor who understands the soul, and an orphan who understands the bottom.",
];

export default function Hero() {
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isPartnershipOpen, setIsPartnershipOpen] = useState(false);

  const [animationReady, setAnimationReady] = useState(false);
const [quoteIndex, setQuoteIndex] = useState(0);
const [displayedText, setDisplayedText] = useState('');

useEffect(() => {
  const startAnimation = () => {
    setAnimationReady(true);
  };

  window.addEventListener(
    'brighton-popup-closed',
    startAnimation
  );

  try {
    if (
      localStorage.getItem('brighton-youtube-popup-seen') &&
      !document.querySelector('dialog[open]')
    ) {
      startAnimation();
    }
  } catch {
    // Wait for the popup to close.
  }

  return () => {
    window.removeEventListener(
      'brighton-popup-closed',
      startAnimation
    );
  };
}, []);

useEffect(() => {
  if (!animationReady) return;

  const currentQuote = heroQuotes[quoteIndex];

  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  if (reducedMotion) {
    setDisplayedText(currentQuote);
    return;
  }

  let timer: number;

  if (displayedText.length < currentQuote.length) {
    timer = window.setTimeout(() => {
      setDisplayedText(
        currentQuote.slice(0, displayedText.length + 1)
      );
    }, 40);
  } else {
    timer = window.setTimeout(() => {
      setDisplayedText('');
      setQuoteIndex(
        (previous) => (previous + 1) % heroQuotes.length
      );
    }, 6000);
  }

  return () => window.clearTimeout(timer);
}, [animationReady, quoteIndex, displayedText]);

  return (

    <section
      id="hero"
      className="relative min-h-screen w-full overflow-hidden bg-charcoal-900"
    >
      {/* Background image */}
<div className="absolute inset-0">
  <img
    src="/newback.png"
    alt="Brighton Rimba — From humble beginnings to purpose"
    className="h-full w-full object-cover object-[75%_center] lg:object-center"
    fetchPriority="high"
  />

  {/* Gradient for text readability */}
  <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/30 to-transparent" />

  {/* Subtle bottom gradient */}
  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
</div>
    

      {/* Content */}
      <div className="container-wide relative z-10 flex min-h-screen flex-col justify-center pt-24 pb-16">
        {/* Roles */}
        <div className="animate-fade-in mb-8" style={{ animationDelay: '0.3s', opacity: 0 }}>
          <p className="text-xs font-medium uppercase tracking-[0.3em] text-accent">
            {heroRoles.map((role, i) => (
              <span key={role}>
                {role}
                {i < heroRoles.length - 1 ? ' ' : ''}
              </span>
            ))}
          </p>
        </div>

        {/* Name */}
        <h1 className="font-serif font-light text-ivory-50 text-[clamp(3rem,7.5vw,7rem)] leading-[0.95] tracking-tight">
          <span
            className="block animate-fade-up"
            style={{ animationDelay: '0.5s', opacity: 0 }}
          >
            BRIGHTON
          </span>
          <span
            className="block animate-fade-up italic text-accent"
            style={{ animationDelay: '0.7s', opacity: 0 }}
          >
            RIMBA
          </span>
        </h1>

        {/* Divider */}
        <div
          className="animate-draw-line mt-8 h-px w-24 origin-left bg-accent/60"
          style={{ opacity: 0, animationDelay: '1s' }}
        />

        {/* Animated main statement */}
<div className="relative mt-8 w-full max-w-2xl font-serif text-xl italic leading-relaxed text-ivory-200 md:text-2xl">

  {/* Reserve space to prevent buttons from jumping */}
  <p
    aria-hidden="true"
    className="invisible text-center"
  >
    "{heroQuotes[1]}"
  </p>

  {/* Animated quote */}
  <p
    aria-hidden="true"
    className="absolute inset-0 text-center"
  >
    {animationReady && (
      <>
        “{displayedText}
        {displayedText.length === heroQuotes[quoteIndex].length
          ? '”'
          : ''}

        <span className="ml-1 inline-block animate-pulse text-accent motion-reduce:hidden">
          |
        </span>
      </>
    )}
  </p>

  <span className="sr-only">
    {heroQuotes[quoteIndex]}
  </span>

</div>

        {/* CTAs */}
<div
  className="animate-fade-up mt-12 flex flex-col flex-wrap gap-4 sm:flex-row"
  style={{ animationDelay: '1.3s', opacity: 0 }}
>
  <a
    href="#story"
    className="btn-primary bg-ivory-100 text-charcoal-900 hover:bg-accent"
  >
    My Story
  </a>

  <button
    type="button"
    onClick={() => setIsBookingOpen(true)}
    className="btn-light"
  >
    Book Brighton
  </button>

  <button
    type="button"
    onClick={() => setIsPartnershipOpen(true)}
    className="btn-primary bg-earth-ochre text-charcoal-900 hover:bg-ivory-100"
  >
    Become a Partner
  </button>
</div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-fade-in" style={{ animationDelay: '1.8s', opacity: 0 }}>
        <div className="flex flex-col items-center gap-2 text-ivory-300/50">
          <span className="text-[10px] uppercase tracking-[0.3em]">Scroll</span>
          <ArrowDown className="h-4 w-4 animate-bounce" strokeWidth={1.5} />
        </div>
      </div>

            {/* Side label */}
      <div className="absolute bottom-8 right-6 hidden lg:block">
        <a
          href="#masterclass"
          className="flex items-center gap-3 text-ivory-300/60 hover:text-accent transition-colors duration-500 group"
        >
          <Headphones className="h-5 w-5" strokeWidth={1.5} />
          <span className="text-[10px] uppercase tracking-[0.3em]">
            The Orphan's Masterclass
          </span>
        </a>
      </div>

      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
      />
      <PartnershipModal
  isOpen={isPartnershipOpen}
  onClose={() => setIsPartnershipOpen(false)}
/>
    </section>
  );
}