import { useState } from 'react';
import Reveal from '@/components/Reveal';
import { ArrowRight, Check, AlertCircle } from 'lucide-react';

export default function NewsletterSection() {
  const [submitted, setSubmitted] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isDevelopment = import.meta.env.DEV;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isDevelopment || isSubmitting) {
      return;
    }

    if (!firstName.trim()) {
      setError('Please enter your first name.');
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    if (!consent) {
      setError('Please confirm that you agree to receive newsletter updates.');
      return;
    }

    setIsSubmitting(true);

    try {
      // Development simulation.
      // MailerLite integration will be connected later.

      await new Promise<void>((resolve) => {
        setTimeout(resolve, 800);
      });

      setSubmitted(true);
      setFirstName('');
      setEmail('');
      setConsent(false);

    } catch {
      setError('Something went wrong. Please try again.');

    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="resources"
      className="relative bg-ivory-100 py-24 md:py-32 lg:py-40"
    >
      <div className="container-narrow text-center">

        <Reveal>
          <p className="eyebrow mb-6">
            The Community
          </p>
        </Reveal>

        <Reveal delay={1}>
          <h2 className="mb-6 font-serif text-display font-light text-charcoal-900 text-balance">
            Your next chapter
            <br />
            <span className="italic text-earth-terracotta">
              starts here.
            </span>
          </h2>
        </Reveal>

        <Reveal delay={2}>
          <p className="mx-auto mb-4 max-w-lg font-serif text-lg italic leading-relaxed text-charcoal-500 text-pretty">
            Stories, lessons and practical encouragement
            for people who are ready to rise.
          </p>

          <p className="mx-auto mb-10 max-w-lg text-sm leading-relaxed text-charcoal-500">
            Get new stories first. Receive updates about
            new podcast episodes, upcoming events and
            meaningful conversations from Brighton.
          </p>
        </Reveal>

        <Reveal delay={3}>

          {submitted ? (

            <div
              role="status"
              className="mx-auto flex max-w-md flex-col items-center gap-4 border border-accent/30 bg-accent/10 px-8 py-10"
            >

              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/20">
                <Check
                  className="h-6 w-6 text-earth-ochre"
                  strokeWidth={2}
                />
              </div>

              <p className="font-serif text-xl text-charcoal-900">
                Test subscription successful.
              </p>

              <p className="text-sm text-charcoal-500">
                This is a development preview.
                No subscriber information has been saved
                or sent.
              </p>

              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-2 text-sm font-medium text-earth-ochre"
              >
                Test another subscription
              </button>

            </div>

          ) : (

            <form
              onSubmit={handleSubmit}
              noValidate
              className="mx-auto max-w-xl"
            >

              <fieldset
                disabled={!isDevelopment || isSubmitting}
                className="space-y-5 disabled:opacity-60"
              >

                <div className="flex flex-col gap-4 sm:flex-row">

                  <input
                    type="text"
                    required
                    aria-label="First name"
                    autoComplete="given-name"
                    maxLength={100}
                    value={firstName}
                    onChange={(e) => {
                      setFirstName(e.target.value);
                      setError('');
                    }}
                    placeholder="First name"
                    className="w-full border border-charcoal-200 bg-ivory-50 px-5 py-4 text-sm text-charcoal-900 placeholder-charcoal-300 outline-none transition-colors focus:border-charcoal-900 sm:flex-1"
                  />

                  <input
                    type="email"
                    required
                    aria-label="Email address"
                    autoComplete="email"
                    maxLength={254}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError('');
                    }}
                    placeholder="Email address"
                    className="w-full border border-charcoal-200 bg-ivory-50 px-5 py-4 text-sm text-charcoal-900 placeholder-charcoal-300 outline-none transition-colors focus:border-charcoal-900 sm:flex-1"
                  />

                </div>

                <label className="flex items-start gap-3 text-left text-xs leading-relaxed text-charcoal-500">

                  <input
                    type="checkbox"
                    required
                    checked={consent}
                    onChange={(e) => {
                      setConsent(e.target.checked);
                      setError('');
                    }}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-earth-ochre"
                  />

                  <span>
                    I agree to receive newsletter emails
                    from Brighton Rimba, including podcast
                    updates, stories and announcements.
                    I understand that I can unsubscribe
                    at any time.
                  </span>

                </label>

                {error && (

                  <div
                    role="alert"
                    className="flex items-center gap-2 text-left text-sm text-red-600"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {error}
                  </div>

                )}

                <button
                  type="submit"
                  className="btn-primary w-full justify-center whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {!isDevelopment
                    ? 'Subscriptions Opening Soon'
                    : isSubmitting
                      ? 'Submitting...'
                      : 'Subscribe to the Newsletter'}

                  <ArrowRight className="h-4 w-4" />
                </button>

              </fieldset>

              {isDevelopment && (

                <p className="mt-4 text-xs italic text-charcoal-400">
                  Development preview — use fictional
                  information only. Newsletter integration
                  is pending.
                </p>

              )}

            </form>

          )}

        </Reveal>

        {!submitted && (

          <Reveal delay={4}>
            <p className="mt-6 text-xs text-charcoal-400">
              No spam. Just stories worth your time.
              Unsubscribe anytime.
            </p>
          </Reveal>

        )}

      </div>
    </section>
  );
}