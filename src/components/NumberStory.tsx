
import Reveal from '@/components/Reveal';
import { numbers } from '@/data/content';

export default function NumberStory() {
  return (
    <section className="relative bg-charcoal-900 bg-grain py-16 md:py-20 lg:py-24 overflow-hidden">

      {/* Faint top/bottom gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-charcoal-950 via-transparent to-charcoal-950 pointer-events-none" />

      <div className="container-wide relative z-10">

        {/* Eyebrow */}
        <Reveal className="mb-10 text-center md:mb-14">
          <p className="eyebrow text-accent/80">
            The Story in Four Numbers
          </p>
        </Reveal>

        {/* Numbers grid */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-8 md:gap-y-12 lg:grid-cols-4 lg:gap-x-6">

          {numbers.map((item, i) => (
            <Reveal
              key={item.number}
              delay={(i + 1) as 1 | 2 | 3 | 4}
              className="group text-center"
            >
              <div className="relative">

                {/* Number */}
                <div className="font-serif font-light text-ivory-50 text-5xl sm:text-6xl lg:text-7xl leading-none tracking-tight transition-all duration-700 group-hover:text-accent group-hover:scale-105">
                  {item.number}
                </div>

                {/* Divider */}
                <div className="mx-auto mt-4 h-px w-10 bg-accent/40 transition-all duration-700 group-hover:w-16" />

                {/* Text */}
                <p className="mt-4 font-serif text-base italic text-ivory-300 md:text-lg">
                  {item.text}
                </p>

              </div>
            </Reveal>
          ))}

        </div>

        {/* Bottom line */}
        <Reveal className="mt-12 md:mt-16" delay={2}>
          <div className="mx-auto max-w-xl text-center">
            <p className="font-serif text-xl italic leading-relaxed text-ivory-200 md:text-2xl text-pretty">
              Four moments. One life. A story that was supposed to end — but
              didn't.
            </p>
          </div>
        </Reveal>

      </div>
    </section>
  );
}
