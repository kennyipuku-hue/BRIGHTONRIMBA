
import { useEffect, useRef, useState } from 'react';
import { X, Youtube, ArrowUpRight } from 'lucide-react';
import { YOUTUBE_CHANNEL_URL } from '@/services/youtube';

const STORAGE_KEY = 'brighton-youtube-popup-seen';

export default function YouTubeSubscribeModal() {
  const [isOpen, setIsOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY)) {
        return;
      }
    } catch {
      // Continue if browser storage is unavailable.
    }

    const timer = window.setTimeout(() => {
      setIsOpen(true);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const dialog = dialogRef.current;

    if (!dialog || dialog.open) return;

    dialog.showModal();

    try {
      localStorage.setItem(STORAGE_KEY, 'true');
    } catch {
      // The popup can still work without browser storage.
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;

      if (dialog.open) {
        dialog.close();
      }
    };
  }, [isOpen]);

  const closeModal = () => {
  setIsOpen(false);

  window.dispatchEvent(
    new Event('brighton-popup-closed')
  );
};

  if (!isOpen) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="youtube-popup-title"
      onCancel={(event) => {
        event.preventDefault();
        closeModal();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          closeModal();
        }
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[94%] max-w-5xl overflow-y-auto rounded-2xl border border-[#bca36d]/60 bg-[#080808] p-0 text-ivory-100 shadow-2xl backdrop:bg-black/80 backdrop:backdrop-blur-sm"
    >
      <div className="relative overflow-hidden px-6 py-10 md:px-12 md:py-14">

        {/* Decorative background */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-earth-ochre/10 via-transparent to-earth-ochre/5" />

        {/* Close button */}
        <button
          type="button"
          onClick={closeModal}
          aria-label="Close subscription popup"
          autoFocus
          className="absolute right-4 top-4 z-20 rounded-full border border-white/20 p-2 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="relative z-10 grid grid-cols-1 items-center gap-8 md:grid-cols-[0.85fr_1.4fr] md:gap-12">

          {/* Podcast photograph */}
<div className="mx-auto w-full max-w-[280px] md:max-w-[340px]">

  <div className="relative w-full overflow-hidden rounded-xl">
    <img
      src="/backgrouppod.png"
      alt="The Orphan's Masterclass Podcast"
      className="block h-auto w-full object-contain"
    />
  </div>

  <p className="mt-4 text-center text-xs uppercase tracking-[0.3em] text-accent">
    Brighton Rimba
  </p>

</div>

          {/* Promotional content */}
          <div className="text-center">

            <p className="mb-4 text-[10px] font-medium uppercase tracking-[0.3em] text-accent md:text-xs">
              Real Stories. Real Purpose.
            </p>

            <h2
              id="youtube-popup-title"
              className="font-serif text-3xl font-light uppercase leading-tight text-[#d2bb82] sm:text-4xl lg:text-5xl"
            >
              The Orphan's
              <br />
              Masterclass
            </h2>

            <p className="mt-3 font-serif text-lg italic text-ivory-200 md:text-xl">
              A masterclass in resilience.
            </p>

            <div className="mx-auto my-6 h-px w-20 bg-accent/50" />

            <p className="mx-auto max-w-md text-sm leading-relaxed text-ivory-300 md:text-base">
              Inspiring conversations about overcoming adversity,
              finding purpose and rising beyond your circumstances.
            </p>

            {/* Subscribe button */}
            <a
              href={`${YOUTUBE_CHANNEL_URL}?sub_confirmation=1`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={closeModal}
              className="mx-auto mt-8 flex w-full max-w-sm items-center justify-center gap-3 rounded-full bg-[#cc181e] px-6 py-4 text-sm font-semibold uppercase tracking-wider text-white transition-colors duration-300 hover:bg-[#a91217] md:text-base"
            >
              <Youtube className="h-6 w-6" />

              Subscribe Now

              <ArrowUpRight className="h-4 w-4" />
            </a>

            {/* Continue browsing */}
            <button
              type="button"
              onClick={closeModal}
              className="mt-5 text-xs text-ivory-300/60 transition-colors hover:text-white"
            >
              Continue to website
            </button>

          </div>
        </div>
      </div>
    </dialog>
  );
}
