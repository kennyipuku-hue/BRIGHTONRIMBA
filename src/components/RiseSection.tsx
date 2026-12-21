import Reveal from '@/components/Reveal';
import { riseLines } from '@/data/content';

export default function RiseSection() {
  return (
    <section className="relative bg-charcoal-950 bg-grain py-16 md:py-24 lg:py-28 overflow-hidden">

      {/* Faint radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 60%, rgba(201, 173, 130, 0.06) 0%, transparent 70%)',
        }}
      />

      <div className="container-wide relative z-10">

        {/* Eyebrow */}
        <Reveal className="mb-8 md:mb-12 text-center">
          <p className="eyebrow text-accent/80">
            The Rise
          </p>
        </Reveal>

        {/* Manifesto lines */}
        <div className="mx-auto max-w-4xl space-y-3 md:space-y-4">

          {riseLines.map((line, i) => {
            const isFinal = i === riseLines.length - 1;

            return (
              <Reveal
                key={line.text}
                delay={((i % 4) + 1) as 1 | 2 | 3 | 4}
              >
                <p
                  className={`text-center font-serif font-light leading-snug transition-all duration-700 ${
                    isFinal
                      ? 'mt-4 text-3xl sm:text-4xl lg:text-5xl italic text-accent'
                      : 'text-lg sm:text-xl md:text-2xl lg:text-3xl text-ivory-200'
                  }`}
                >
                  {line.text}
                </p>
              </Reveal>
            );
          })}

        </div>

        {/* Closing statement */}
        <Reveal className="mt-12 md:mt-16" delay={2}>

          <div className="mx-auto max-w-2xl text-center">

            <div className="mb-6 flex items-center justify-center gap-4">

              <div className="h-px w-12 bg-accent/40" />

              <span className="text-xs uppercase tracking-[0.3em] text-accent">
                The Truth
              </span>

              <div className="h-px w-12 bg-accent/40" />

            </div>

            <p className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-light leading-snug text-ivory-50 text-balance">
              If I can rise,
              <br />
              <span className="italic text-accent">
                so can you.
              </span>
            </p>

          </div>

        </Reveal>

      </div>
    </section>
  );
}