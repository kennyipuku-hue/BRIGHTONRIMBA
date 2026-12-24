import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import Reveal from '@/components/Reveal';
import PartnershipModal from '@/components/PartnershipModal';

import {
  ArrowDown,
  ArrowRight,
  Eye,
  Target,
  BookOpen,
  Handshake,
  GraduationCap,
  Megaphone,
  ShieldCheck,
  CheckCircle2,
  HeartHandshake,
  MessageSquare,
  Scale,
  Mic,
  Users,
  Podcast,
} from 'lucide-react';

export default function FoundationPage() {
    const [isPartnershipOpen, setIsPartnershipOpen] = useState(false);
  const [storyForm, setStoryForm] = useState({
    name: '',
    email: '',
    country: '',
    story: '',
    adultConfirmed: false,
    consent: false,
  });

  const [storyStatus, setStoryStatus] = useState<
    'idle' | 'submitting' | 'success' | 'error'
  >('idle');

  const [storyError, setStoryError] = useState('');
  const handleStoryChange = (
  field: keyof typeof storyForm,
  value: string | boolean
) => {
  setStoryForm((previous) => ({
    ...previous,
    [field]: value,
  }));

  setStoryError('');
  setStoryStatus('idle');
};
const validateStoryForm = (): boolean => {
  if (!storyForm.name.trim() || storyForm.name.trim().length > 150) {
    setStoryError('Please enter your full name.');
    return false;
  }

  if (storyForm.email.trim().length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(storyForm.email.trim())) {
    setStoryError('Please enter a valid email address.');
    return false;
  }

  if (!storyForm.country.trim() || storyForm.country.trim().length > 100) {
    setStoryError('Please enter your country.');
    return false;
  }

  if (!storyForm.story.trim()) {
    setStoryError('Please tell us a little about your story.');
    return false;
  }

  if (storyForm.story.length > 2000) {
    setStoryError('Your story must not exceed 2,000 characters.');
    return false;
  }

  if (!storyForm.adultConfirmed) {
    setStoryError('Please confirm that you are 18 or older.');
    return false;
  }

  if (!storyForm.consent) {
    setStoryError('Please confirm your consent before continuing.');
    return false;
  }

  setStoryError('');
  return true;
};
const storyTestingMode = import.meta.env.DEV;

const handleStorySubmit = async (
  event: React.FormEvent<HTMLFormElement>
) => {
  event.preventDefault();
  if (!storyTestingMode || storyStatus === 'submitting') return;
  if (!validateStoryForm()) {
    setStoryStatus('error');
    return;
  }
  setStoryStatus('submitting');
  setStoryError('');
  try {
    const { error } = await supabase.from('story_submissions').insert({
      full_name: storyForm.name.trim(),
      email: storyForm.email.trim().toLowerCase(),
      country: storyForm.country.trim(),
      story: storyForm.story.trim(),
      adult_confirmed: storyForm.adultConfirmed,
      contact_consent: storyForm.consent,
      privacy_notice_version: '2026-12-21-v1',
    });
    if (error) throw error;
    setStoryForm({ name: '', email: '', country: '', story: '', adultConfirmed: false, consent: false });
    setStoryStatus('success');
  } catch {
    setStoryStatus('error');
    setStoryError('We could not submit your story. Please try again later.');
  }
};

  return (
    
    <>
      {/* Foundation Hero */}
      <section
        id="foundation-hero"
        className="relative flex min-h-screen items-center justify-center overflow-hidden bg-charcoal-900 px-6 py-32"
      >
        {/* Decorative background */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -right-40 -top-40 h-[600px] w-[600px] rounded-full bg-earth-ochre/10 blur-3xl" />
          <div className="absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full bg-earth-terracotta/10 blur-3xl" />
        </div>

        <div className="relative z-10 mx-auto max-w-5xl text-center">

          <Reveal>
            <p className="mb-8 text-xs font-medium uppercase tracking-[0.35em] text-earth-ochre">
              A Mission With Purpose
            </p>
          </Reveal>

          <Reveal delay={1}>
            <h1 className="font-serif text-5xl font-light leading-tight text-ivory-100 sm:text-6xl md:text-7xl lg:text-8xl">
              The Brighton Rimba
              <span className="mt-2 block italic text-earth-ochre">
                Foundation
              </span>
            </h1>
          </Reveal>

          <Reveal delay={2}>
            <div className="mx-auto my-10 h-px w-24 bg-earth-ochre/60" />

            <p className="mx-auto max-w-2xl font-serif text-xl italic leading-relaxed text-ivory-200 md:text-3xl">
              Telling orphans' stories. Opening doors.
            </p>

            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-ivory-200/70 md:text-lg">
              A future where every orphan is seen, heard and given
              a fair chance to rise.
            </p>
          </Reveal>

          <Reveal delay={3}>
            <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">

              <a
                href="#foundation-purpose"
                className="inline-flex items-center justify-center gap-3 bg-earth-ochre px-8 py-4 text-xs font-medium uppercase tracking-[0.2em] text-charcoal-900 transition-all duration-300 hover:bg-ivory-100"
              >
                Discover Our Mission
                <ArrowDown className="h-4 w-4" />
              </a>

              <a
                href="#share-your-story"
                className="inline-flex items-center justify-center gap-3 border border-ivory-200/40 px-8 py-4 text-xs font-medium uppercase tracking-[0.2em] text-ivory-100 transition-all duration-300 hover:bg-ivory-100 hover:text-charcoal-900"
              >
                Share Your Story
                <ArrowRight className="h-4 w-4" />
              </a>
              <button
  type="button"
  onClick={() => setIsPartnershipOpen(true)}
  className="inline-flex items-center justify-center gap-3 bg-earth-ochre px-8 py-4 text-xs font-medium uppercase tracking-[0.2em] text-charcoal-900 transition-all duration-300 hover:bg-ivory-100"
>
  Become a Partner
  <Handshake className="h-4 w-4" />
</button>

            </div>
          </Reveal>

        </div>
            </section>

      {/* Why We Exist */}
      <section
        id="foundation-purpose"
        className="relative scroll-mt-24 bg-ivory-100 py-24 md:py-32 lg:py-40"
      >
        <div className="container-wide">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-24">

            <Reveal>
              <div>
                <p className="eyebrow mb-6">
                  Our Purpose
                </p>

                <h2 className="font-serif text-display font-light text-charcoal-900">
                  Why we
                  <span className="italic text-earth-terracotta">
                    {' '}exist.
                  </span>
                </h2>

                <div className="mt-8 h-px w-32 bg-earth-ochre/40" />
              </div>
            </Reveal>

            <Reveal delay={1}>
              <div className="border-l-2 border-earth-ochre/50 pl-6 md:pl-10">

                <p className="font-serif text-xl italic leading-relaxed text-charcoal-700 md:text-2xl">
                  “I grew up an orphan. I was well qualified for
                  university, and I could not get funding to study.
                  I always wished somebody had told my story but
                  nobody did.”
                </p>

                <p className="mt-6 font-serif text-lg leading-relaxed text-charcoal-500 md:text-xl">
                  I started this foundation to do for others what
                  no one did for me: to make sure orphans are seen,
                  heard and given a fair chance.
                </p>

                <div className="mt-8">
                  <p className="font-serif text-xl text-charcoal-900">
                    Brighton Rimba
                  </p>

                  <p className="mt-2 text-xs uppercase tracking-[0.2em] text-earth-terracotta">
                    Founder
                  </p>
                </div>

              </div>
            </Reveal>

          </div>
        </div>
            </section>

      {/* The Problem & Impact */}
      <section
        id="foundation-impact"
        className="relative overflow-hidden bg-charcoal-900 py-24 md:py-32 lg:py-40"
      >
        <div className="container-wide">

          <Reveal>
            <div className="mx-auto mb-16 max-w-3xl text-center">

              <p className="mb-6 text-xs uppercase tracking-[0.3em] text-earth-ochre">
                The Reality
              </p>

              <h2 className="font-serif text-display font-light text-ivory-100">
                Behind every number is
                <span className="italic text-earth-ochre">
                  {' '}a story.
                </span>
              </h2>

              <div className="mx-auto mt-8 h-px w-32 bg-earth-ochre/50" />

            </div>
          </Reveal>

          {/* Statistics */}
          <div className="grid gap-6 md:grid-cols-2">

            <Reveal delay={1}>
              <div className="h-full border border-earth-ochre/30 p-8 md:p-12">

                <p className="font-serif text-6xl font-light text-earth-ochre md:text-8xl">
                  13.5M
                </p>

                <p className="mt-6 font-serif text-xl text-ivory-100">
                  Children orphaned by AIDS worldwide
                </p>

                <p className="mt-4 leading-relaxed text-ivory-200/70">
  UNICEF estimates that in 2025, 13.5 million
  children worldwide had lost at least one parent
  to AIDS-related causes. Approximately three
  quarters live in sub-Saharan Africa.
</p>

<a
  href="https://data.unicef.org/topic/hivaids/orphanhood/"
  target="_blank"
  rel="noopener noreferrer"
  className="mt-6 inline-flex items-center gap-2 text-xs text-earth-ochre hover:underline"
>
  Source: UNICEF Data (2025)
  <ArrowRight className="h-3 w-3" />
</a>

              </div>
            </Reveal>

            <Reveal delay={2}>
              <div className="h-full border border-earth-ochre/30 p-8 md:p-12">

                <p className="font-serif text-6xl font-light text-earth-ochre md:text-8xl">
                  150,000
                </p>

                <p className="mt-6 font-serif text-xl text-ivory-100">
                  Children orphaned by COVID-19 in South Africa
                </p>

                <p className="mt-4 leading-relaxed text-ivory-200/70">
  In September 2022, UNICEF South Africa reported
  that COVID-19-related deaths had left nearly
  150,000 children orphaned in South Africa.
</p>

<a
  href="https://www.sanews.gov.za/node/59597"
  target="_blank"
  rel="noopener noreferrer"
  className="mt-6 inline-flex items-center gap-2 text-xs text-earth-ochre hover:underline"
>
  Source: SAnews / UNICEF South Africa (2022)
  <ArrowRight className="h-3 w-3" />
</a>

              </div>
            </Reveal>

          </div>

          {/* Human Impact */}
          <Reveal delay={1}>
            <div className="mx-auto mt-16 max-w-3xl space-y-6 text-center">

              <p className="text-lg leading-relaxed text-ivory-200/80">
                Many more children lose parents to illness,
                accidents, violence and other causes.
              </p>

              <p className="text-lg leading-relaxed text-ivory-200/80">
                UNICEF South Africa says that losing parental
                support in childhood can have a long-lasting
                impact on mental and physical health, increasing
                the risk of violence, abuse, neglect and exploitation.
              </p>

              <p className="text-lg leading-relaxed text-ivory-200/80">
                With love and care, access to social protection,
                education and opportunity, these children can
                recover and thrive.
              </p>

              <div className="mx-auto my-10 h-px w-24 bg-earth-ochre/50" />

              <p className="font-serif text-2xl italic leading-relaxed text-earth-ochre md:text-3xl">
                Behind every number is a child with ability,
                dreams and a story that is rarely told.
              </p>

            </div>
          </Reveal>

        </div>
            </section>

      {/* Vision & Mission */}
      <section
        id="foundation-vision-mission"
        className="relative bg-ivory-100 py-24 md:py-32 lg:py-40"
      >
        <div className="container-wide">

          <Reveal>
            <div className="mx-auto mb-16 max-w-3xl text-center">

              <p className="eyebrow mb-6">
                Our Direction
              </p>

              <h2 className="font-serif text-display font-light text-charcoal-900">
                A purpose beyond
                <span className="italic text-earth-terracotta">
                  {' '}ourselves.
                </span>
              </h2>

              <div className="mx-auto mt-8 h-px w-32 bg-earth-ochre/40" />

            </div>
          </Reveal>

          <div className="grid gap-6 md:grid-cols-2">

            {/* Our Vision */}
            <Reveal delay={1}>
              <div className="h-full border border-earth-ochre/20 bg-ivory-50 p-8 md:p-12 lg:p-16">

                <div className="mb-10 flex items-center justify-between">
                  <Eye
                    className="h-10 w-10 text-earth-terracotta"
                    strokeWidth={1.2}
                  />

                  <span className="text-xs tracking-[0.2em] text-charcoal-400">
                    01
                  </span>
                </div>

                <h3 className="font-serif text-3xl font-light text-charcoal-900 md:text-4xl">
                  Our Vision
                </h3>

                <div className="my-8 h-px w-16 bg-earth-ochre/50" />

                <p className="font-serif text-xl italic leading-relaxed text-charcoal-600 md:text-2xl">
                  A world where no orphan's story goes untold,
                  and where every brilliant orphan has the
                  chance to study.
                </p>

              </div>
            </Reveal>

            {/* Our Mission */}
            <Reveal delay={2}>
              <div className="h-full bg-charcoal-900 p-8 md:p-12 lg:p-16">

                <div className="mb-10 flex items-center justify-between">
                  <Target
                    className="h-10 w-10 text-earth-ochre"
                    strokeWidth={1.2}
                  />

                  <span className="text-xs tracking-[0.2em] text-earth-ochre">
                    02
                  </span>
                </div>

                <h3 className="font-serif text-3xl font-light text-ivory-100 md:text-4xl">
                  Our Mission
                </h3>

                <div className="my-8 h-px w-16 bg-earth-ochre/50" />

                <p className="font-serif text-xl italic leading-relaxed text-ivory-200 md:text-2xl">
                  To tell the real stories of how orphans grow up
                  and rise, to connect those stories to people
                  who can help, and, in time, to help academically
                  strong orphans fund their education and help
                  orphans identify their potential and become
                  who they are designed to be.
                </p>

              </div>
            </Reveal>

          </div>
        </div>
            </section>

      {/* What We Do */}
      <section
        id="foundation-pillars"
        className="relative bg-ivory-200 py-24 md:py-32 lg:py-40"
      >
        <div className="container-wide">

          <Reveal>
            <div className="mx-auto mb-16 max-w-3xl text-center">

              <p className="eyebrow mb-6">
                What We Do
              </p>

              <h2 className="font-serif text-display font-light text-charcoal-900">
                Turning purpose into
                <span className="italic text-earth-terracotta">
                  {' '}action.
                </span>
              </h2>

              <div className="mx-auto mt-8 h-px w-32 bg-earth-ochre/40" />

            </div>
          </Reveal>

          <div className="grid gap-6 md:grid-cols-3">

            {/* Pillar 01 — Tell */}
            <Reveal delay={1}>
              <div className="group h-full border border-earth-ochre/20 bg-ivory-50 p-8 transition-all duration-500 hover:-translate-y-2 hover:shadow-lg lg:p-10">

                <div className="mb-10 flex items-center justify-between">
                  <BookOpen
                    className="h-12 w-12 text-earth-terracotta"
                    strokeWidth={1.2}
                  />

                  <span className="text-xs tracking-[0.2em] text-charcoal-400">
                    01
                  </span>
                </div>

                <h3 className="font-serif text-4xl font-light text-charcoal-900">
                  Tell
                </h3>

                <p className="mt-3 font-serif text-lg italic text-earth-terracotta">
                  Giving stories a voice.
                </p>

                <div className="my-8 h-px w-16 bg-earth-ochre/50" />

                <p className="leading-relaxed text-charcoal-600">
                  We share real stories of orphans, and of others
                  who were counted out and still made it, through
                  our podcast, The Orphan's Masterclass.
                  Stories are told by the people who lived them.
                </p>

                <a
                  href="/#masterclass"
                  className="mt-8 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.15em] text-earth-terracotta transition-colors hover:text-charcoal-900"
                >
                  Explore the Masterclass
                  <ArrowRight className="h-4 w-4" />
                </a>

              </div>
            </Reveal>

            {/* Pillar 02 — Connect */}
            <Reveal delay={2}>
              <div className="group h-full border border-earth-ochre/20 bg-ivory-50 p-8 transition-all duration-500 hover:-translate-y-2 hover:shadow-lg lg:p-10">

                <div className="mb-10 flex items-center justify-between">
                  <Handshake
                    className="h-12 w-12 text-earth-terracotta"
                    strokeWidth={1.2}
                  />

                  <span className="text-xs tracking-[0.2em] text-charcoal-400">
                    02
                  </span>
                </div>

                <h3 className="font-serif text-4xl font-light text-charcoal-900">
                  Connect
                </h3>

                <p className="mt-3 font-serif text-lg italic text-earth-terracotta">
                  Building meaningful connections.
                </p>

                <div className="my-8 h-px w-16 bg-earth-ochre/50" />

                <p className="leading-relaxed text-charcoal-600">
                  We link those stories to schools, NGOs,
                  churches, companies and individuals
                  who can help.
                </p>

                <a
                  href="#partner-with-us"
                  className="mt-8 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.15em] text-earth-terracotta transition-colors hover:text-charcoal-900"
                >
                  Partner With Us
                  <ArrowRight className="h-4 w-4" />
                </a>

              </div>
            </Reveal>

            {/* Pillar 03 — Fund */}
            <Reveal delay={3}>
              <div className="group h-full border border-earth-ochre/20 bg-ivory-50 p-8 transition-all duration-500 hover:-translate-y-2 hover:shadow-lg lg:p-10">

                <div className="mb-10 flex items-center justify-between">
                  <GraduationCap
                    className="h-12 w-12 text-earth-terracotta"
                    strokeWidth={1.2}
                  />

                  <span className="text-xs tracking-[0.2em] text-charcoal-400">
                    03
                  </span>
                </div>

                <h3 className="font-serif text-4xl font-light text-charcoal-900">
                  Fund
                </h3>

                <p className="mt-3 font-serif text-lg italic text-earth-terracotta">
                  Opening doors to education.
                </p>

                <div className="my-8 h-px w-16 bg-earth-ochre/50" />

                <p className="leading-relaxed text-charcoal-600">
                  Our long-term goal is to help academically
                  strong orphans get the funding to study.
                  We are building toward this and will report
                  our progress openly.
                </p>

                <div className="mt-8 inline-flex border border-earth-ochre/30 px-4 py-2 text-xs uppercase tracking-[0.15em] text-earth-terracotta">
                  Long-term objective
                </div>

              </div>
            </Reveal>

          </div>
        </div>
           </section>

      {/* Where We Are Now */}
      <section
        id="foundation-progress"
        className="relative overflow-hidden bg-charcoal-900 py-24 md:py-32 lg:py-40"
      >
        <div className="container-wide">

          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-24">

            <Reveal>
              <div>

                <p className="mb-6 text-xs uppercase tracking-[0.3em] text-earth-ochre">
                  Our Journey
                </p>

                <h2 className="font-serif text-display font-light text-ivory-100">
                  Every great mission has
                  <span className="italic text-earth-ochre">
                    {' '}a beginning.
                  </span>
                </h2>

                <div className="my-8 h-px w-32 bg-earth-ochre/50" />

                <p className="font-serif text-xl leading-relaxed text-ivory-200 md:text-2xl">
                  We are at the beginning.
                </p>

                <p className="mt-6 text-lg leading-relaxed text-ivory-200/70">
                  Right now our work is storytelling,
                  awareness and partnerships.
                </p>

              </div>
            </Reveal>

            {/* Current Priorities */}
            <Reveal delay={1}>
              <div className="border border-earth-ochre/30 p-8 md:p-10">

                <p className="mb-8 text-xs uppercase tracking-[0.25em] text-earth-ochre">
                  Our Current Focus
                </p>

                <div className="space-y-6">

                  <div className="flex items-center gap-4 border-b border-ivory-200/10 pb-6">

                    <BookOpen
                      className="h-7 w-7 shrink-0 text-earth-ochre"
                      strokeWidth={1.5}
                    />

                    <p className="flex-1 font-serif text-xl text-ivory-100">
                      Storytelling
                    </p>

                    <CheckCircle2 className="h-5 w-5 text-earth-ochre" />

                  </div>

                  <div className="flex items-center gap-4 border-b border-ivory-200/10 pb-6">

                    <Megaphone
                      className="h-7 w-7 shrink-0 text-earth-ochre"
                      strokeWidth={1.5}
                    />

                    <p className="flex-1 font-serif text-xl text-ivory-100">
                      Raising Awareness
                    </p>

                    <CheckCircle2 className="h-5 w-5 text-earth-ochre" />

                  </div>

                  <div className="flex items-center gap-4 border-b border-ivory-200/10 pb-6">

                    <Handshake
                      className="h-7 w-7 shrink-0 text-earth-ochre"
                      strokeWidth={1.5}
                    />

                    <p className="flex-1 font-serif text-xl text-ivory-100">
                      Building Partnerships
                    </p>

                    <CheckCircle2 className="h-5 w-5 text-earth-ochre" />

                  </div>

                  <div className="flex items-center gap-4">

                    <GraduationCap
                      className="h-7 w-7 shrink-0 text-earth-ochre"
                      strokeWidth={1.5}
                    />

                    <div className="flex-1">

                      <p className="font-serif text-xl text-ivory-100">
                        Educational Funding
                      </p>

                      <p className="mt-2 text-xs uppercase tracking-[0.15em] text-ivory-200/50">
                        Future Objective
                      </p>

                    </div>

                  </div>

                </div>

              </div>
            </Reveal>

          </div>

          {/* Transparency Commitment */}
          <Reveal delay={2}>
            <div className="mt-16 border-t border-earth-ochre/30 pt-12 md:mt-24">

              <div className="flex flex-col gap-6 md:flex-row md:items-start">

                <ShieldCheck
                  className="h-12 w-12 shrink-0 text-earth-ochre"
                  strokeWidth={1.2}
                />

                <div className="max-w-4xl">

                  <h3 className="font-serif text-2xl font-light text-ivory-100 md:text-3xl">
                    Our commitment to transparency.
                  </h3>

                  <p className="mt-5 text-lg leading-relaxed text-ivory-200/70">
                    We will not take money for bursaries until
                    we have the structures to manage it properly.
                    When we do, we will say exactly how it is used.
                  </p>

                </div>

              </div>

            </div>
          </Reveal>

        </div>
            </section>

      {/* Our Principles & Safeguarding */}
      <section
        id="foundation-principles"
        className="relative bg-ivory-100 py-24 md:py-32 lg:py-40"
      >
        <div className="container-wide">

          <Reveal>
            <div className="mx-auto mb-16 max-w-3xl text-center">

              <p className="eyebrow mb-6">
                Our Principles
              </p>

              <h2 className="font-serif text-display font-light text-charcoal-900">
                The values that
                <span className="italic text-earth-terracotta">
                  {' '}guide us.
                </span>
              </h2>

              <div className="mx-auto mt-8 h-px w-32 bg-earth-ochre/40" />

            </div>
          </Reveal>

          <div className="grid gap-6 md:grid-cols-2">

            {/* Principle 01 — Dignity */}
            <Reveal delay={1}>
              <div className="h-full border border-earth-ochre/20 bg-ivory-50 p-8 transition-all duration-500 hover:shadow-lg md:p-12">

                <div className="mb-8 flex items-center justify-between">
                  <HeartHandshake
                    className="h-10 w-10 text-earth-terracotta"
                    strokeWidth={1.2}
                  />

                  <span className="text-xs tracking-[0.2em] text-charcoal-400">
                    01
                  </span>
                </div>

                <h3 className="font-serif text-3xl font-light text-charcoal-900">
                  Dignity First
                </h3>

                <div className="my-6 h-px w-16 bg-earth-ochre/50" />

                <p className="text-lg leading-relaxed text-charcoal-600">
                  Orphans are people with potential,
                  not objects of pity.
                </p>

              </div>
            </Reveal>

            {/* Principle 02 — Consent */}
            <Reveal delay={2}>
              <div className="h-full border border-earth-ochre/20 bg-ivory-50 p-8 transition-all duration-500 hover:shadow-lg md:p-12">

                <div className="mb-8 flex items-center justify-between">
                  <MessageSquare
                    className="h-10 w-10 text-earth-terracotta"
                    strokeWidth={1.2}
                  />

                  <span className="text-xs tracking-[0.2em] text-charcoal-400">
                    02
                  </span>
                </div>

                <h3 className="font-serif text-3xl font-light text-charcoal-900">
                  Their Words, Their Consent
                </h3>

                <div className="my-6 h-px w-16 bg-earth-ochre/50" />

                <p className="text-lg leading-relaxed text-charcoal-600">
                  No story is published without the storyteller's
                  permission. For anyone under 18, a parent
                  or guardian must agree.
                </p>

              </div>
            </Reveal>

            {/* Principle 03 — Safety */}
            <Reveal delay={1}>
              <div className="h-full border border-earth-ochre/20 bg-ivory-50 p-8 transition-all duration-500 hover:shadow-lg md:p-12">

                <div className="mb-8 flex items-center justify-between">
                  <ShieldCheck
                    className="h-10 w-10 text-earth-terracotta"
                    strokeWidth={1.2}
                  />

                  <span className="text-xs tracking-[0.2em] text-charcoal-400">
                    03
                  </span>
                </div>

                <h3 className="font-serif text-3xl font-light text-charcoal-900">
                  Safety &amp; Safeguarding
                </h3>

                <div className="my-6 h-px w-16 bg-earth-ochre/50" />

                <p className="text-lg leading-relaxed text-charcoal-600">
                  We are committed to protecting children's
                  identities and personal details, and to
                  implementing a safeguarding policy.
                </p>

              </div>
            </Reveal>

            {/* Principle 04 — Honesty */}
            <Reveal delay={2}>
              <div className="h-full border border-earth-ochre/20 bg-ivory-50 p-8 transition-all duration-500 hover:shadow-lg md:p-12">

                <div className="mb-8 flex items-center justify-between">
                  <Scale
                    className="h-10 w-10 text-earth-terracotta"
                    strokeWidth={1.2}
                  />

                  <span className="text-xs tracking-[0.2em] text-charcoal-400">
                    04
                  </span>
                </div>

                <h3 className="font-serif text-3xl font-light text-charcoal-900">
                  Honesty &amp; Transparency
                </h3>

                <div className="my-6 h-px w-16 bg-earth-ochre/50" />

                <p className="text-lg leading-relaxed text-charcoal-600">
                  We say what we have done and what we
                  have not, including on money.
                </p>

              </div>
            </Reveal>

          </div>

          {/* Safeguarding Commitment */}
          <Reveal delay={3}>
            <div className="mt-12 border border-earth-ochre/30 bg-ivory-200 p-8 md:p-12">

              <div className="flex flex-col gap-6 md:flex-row md:items-center">

                <ShieldCheck
                  className="h-12 w-12 shrink-0 text-earth-terracotta"
                  strokeWidth={1.2}
                />

                <div>

                  <h3 className="font-serif text-2xl font-light text-charcoal-900 md:text-3xl">
                    Every story deserves protection.
                  </h3>

                  <p className="mt-4 max-w-3xl text-lg leading-relaxed text-charcoal-600">
                    We believe that sharing a story should
                    never come at the expense of a person's
                    dignity, privacy or safety.
                  </p>

                </div>

              </div>

            </div>
          </Reveal>

        </div>
            </section>

      {/* Share Your Story */}
      <section
        id="share-your-story"
        className="relative scroll-mt-24 bg-ivory-200 py-24 md:py-32 lg:py-40"
      >
        <div className="container-wide">

          <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-24">

            {/* Introduction */}
            <Reveal>
              <div>

                <p className="eyebrow mb-6">
                  Your Voice Matters
                </p>

                <h2 className="font-serif text-display font-light text-charcoal-900">
                  Every story deserves
                  <span className="italic text-earth-terracotta">
                    {' '}to be heard.
                  </span>
                </h2>

                <div className="my-8 h-px w-32 bg-earth-ochre/50" />

                <p className="font-serif text-xl leading-relaxed text-charcoal-700 md:text-2xl">
                  If you grew up an orphan, or were counted
                  out and still made it, we would love to
                  hear from you.
                </p>

                <p className="mt-6 text-lg leading-relaxed text-charcoal-600">
                  We tell stories with care, in your own
                  words and with your permission.
                </p>

                <p className="mt-8 font-serif text-2xl italic text-earth-terracotta">
                  Your story. Your words. Your permission.
                </p>

                <div className="mt-12 border-t border-earth-ochre/30 pt-8">

                  <div className="flex items-start gap-4">

                    <ShieldCheck
                      className="h-8 w-8 shrink-0 text-earth-terracotta"
                      strokeWidth={1.5}
                    />

                    <div>

                      <h3 className="font-serif text-xl text-charcoal-900">
                        Your privacy matters.
                      </h3>

                      <p className="mt-3 leading-relaxed text-charcoal-600">
                        Nothing will be published without
                        your approval. Your dignity, privacy
                        and safety come first.
                      </p>

                    </div>

                  </div>

                </div>

              </div>
            </Reveal>

            {/* Story Submission Form */}
            <Reveal delay={1}>
              <div className="border border-earth-ochre/20 bg-ivory-50 p-8 shadow-sm md:p-12">

                <h3 className="font-serif text-3xl font-light text-charcoal-900 md:text-4xl">
                  Share your story.
                </h3>

                <p className="mt-4 leading-relaxed text-charcoal-500">
                  Every journey is different. We look
                  forward to hearing yours.
                </p>

                <form
                  className="mt-8 space-y-6"
                  onSubmit={handleStorySubmit}
noValidate
                >

                  <fieldset disabled={!storyTestingMode || storyStatus === 'submitting'} className="space-y-6">

                    {/* Full Name */}
                    <div>
                      <label
                        htmlFor="story-name"
                        className="mb-2 block text-sm font-medium text-charcoal-700"
                      >
                        Full Name
                      </label>

                      <input
                        id="story-name"
                        name="name"
                        maxLength={150}
                        value={storyForm.name}
onChange={(event) => handleStoryChange('name', event.target.value)}
                        type="text"
                        autoComplete="name"
                        placeholder="Your full name"
                        required
                        className="w-full border border-charcoal-200 bg-white px-4 py-3 text-charcoal-900 outline-none transition-colors focus:border-earth-ochre"
                      />
                    </div>

                    {/* Email Address */}
                    <div>
                      <label
                        htmlFor="story-email"
                        className="mb-2 block text-sm font-medium text-charcoal-700"
                      >
                        Email Address
                      </label>

                      <input
                        id="story-email"
                        name="email"
                        maxLength={254}
                        value={storyForm.email}
                        onChange={(event) => handleStoryChange('email', event.target.value)}
                        type="email"
                        autoComplete="email"
                        placeholder="Your email address"
                        required
                        className="w-full border border-charcoal-200 bg-white px-4 py-3 text-charcoal-900 outline-none transition-colors focus:border-earth-ochre"
                      />
                    </div>

                    {/* Country */}
                    <div>
                      <label
                        htmlFor="story-country"
                        className="mb-2 block text-sm font-medium text-charcoal-700"
                      >
                        Country
                      </label>

                      <input
                        id="story-country"
                        name="country"
                        maxLength={100}
                        value={storyForm.country}
onChange={(event) => handleStoryChange('country', event.target.value)}
                        type="text"
                        autoComplete="country-name"
                        placeholder="Your country"
                        required
                        className="w-full border border-charcoal-200 bg-white px-4 py-3 text-charcoal-900 outline-none transition-colors focus:border-earth-ochre"
                      />
                    </div>

                    {/* Your Story */}
                    <div>
                      <label
                        htmlFor="story-message"
                        className="mb-2 block text-sm font-medium text-charcoal-700"
                      >
                        Your Story
                      </label>

                      <textarea
                        id="story-message"
                        name="story"
                        value={storyForm.story}
onChange={(event) => handleStoryChange('story', event.target.value)}
                        rows={5}
                        maxLength={2000}
                        placeholder="Tell us your story in a few lines..."
                        required
                        className="w-full resize-y border border-charcoal-200 bg-white px-4 py-3 text-charcoal-900 outline-none transition-colors focus:border-earth-ochre"
                      />
                      <div className="mt-2 flex justify-end">
  <span className="text-xs text-charcoal-900/50">
    {storyForm.story.length} / 2000 characters
  </span>
</div>

                      <p className="mt-2 text-xs text-charcoal-500">
                        Please do not include sensitive personal
                        information or details identifying children.
                      </p>
                    </div>

                    {/* Adult confirmation */}
                    <label className="flex cursor-pointer items-start gap-3">
                      <input type="checkbox" name="adultConfirmed"
                        checked={storyForm.adultConfirmed}
                        onChange={(event) => handleStoryChange('adultConfirmed', event.target.checked)}
                        required className="mt-1 h-4 w-4 shrink-0 accent-earth-terracotta" />
                      <span className="text-sm leading-relaxed text-charcoal-600">
                        I confirm that I am 18 years of age or older.
                      </span>
                    </label>
                    {/* Consent */}
                    <label className="flex cursor-pointer items-start gap-3">

                      <input
                        type="checkbox"
                        name="consent"
                        checked={storyForm.consent}
onChange={(event) => handleStoryChange('consent', event.target.checked)}
                        required
                        className="mt-1 h-4 w-4 shrink-0 accent-earth-terracotta"
                      />

                      <span className="text-sm leading-relaxed text-charcoal-600">
                        I agree that The Brighton Rimba Foundation may contact me about my story. I understand that submitting my story does not grant permission to publish it.
                      </span>

                    </label>

                  </fieldset>
{storyTestingMode && (
  <p className="text-sm text-charcoal-900/60">
    Development testing only. Please use fictional
    information. Test submissions are saved in the database.
  </p>
)}

{storyStatus === 'error' && (
  <div
    role="alert"
    className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
  >
    {storyError}
  </div>
)}

{storyStatus === 'success' && (
  <div
    role="status"
    className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700"
  >
    Thank you. Your story has been received for private review. Nothing will be published without your separate approval.
  </div>
)}
                 {/* Submit Button */}
<button
  type="submit"
  disabled={!storyTestingMode || storyStatus === 'submitting'}
  className="flex w-full items-center justify-center gap-3 bg-charcoal-900 px-8 py-4 text-xs font-medium uppercase tracking-[0.2em] text-ivory-100 disabled:cursor-not-allowed disabled:opacity-60"
>
  {storyTestingMode
    ? (storyStatus === 'submitting' ? 'Submitting Your Story...' : 'Submit Your Story')
    : 'Submissions Opening Soon'}

  <ArrowRight className="h-4 w-4" />
</button>

                  <p className="text-center text-xs leading-relaxed text-charcoal-500">
                    Story submissions will open once our privacy
                    and safeguarding arrangements are in place.
                  </p>

                </form>

              </div>
            </Reveal>

          </div>
        </div>
            </section>

      {/* Partner With Us */}
      <section
        id="partner-with-us"
        className="relative scroll-mt-24 overflow-hidden bg-charcoal-900 py-24 md:py-32 lg:py-40"
      >
        <div className="container-wide">

          <Reveal>
            <div className="mx-auto mb-16 max-w-3xl text-center">

              <p className="mb-6 text-xs uppercase tracking-[0.3em] text-earth-ochre">
                Let's Work Together
              </p>

              <h2 className="font-serif text-display font-light text-ivory-100">
                Together, we can
                <span className="italic text-earth-ochre">
                  {' '}open doors.
                </span>
              </h2>

              <div className="mx-auto my-8 h-px w-32 bg-earth-ochre/50" />

              <p className="font-serif text-xl leading-relaxed text-ivory-200 md:text-2xl">
                We welcome partnerships with schools, NGOs,
                churches and companies that share our vision.
              </p>

              <p className="mt-6 text-lg leading-relaxed text-ivory-200/70">
                Meaningful change begins with meaningful
                partnerships.
              </p>

            </div>
          </Reveal>

          <div className="grid gap-6 md:grid-cols-2">

            {/* Speaking Engagements */}
            <Reveal delay={1}>
              <div className="h-full border border-earth-ochre/30 p-8 transition-all duration-500 hover:border-earth-ochre md:p-12">

                <Mic
                  className="mb-8 h-10 w-10 text-earth-ochre"
                  strokeWidth={1.2}
                />

                <h3 className="font-serif text-3xl font-light text-ivory-100">
                  Speaking Engagements
                </h3>

                <div className="my-6 h-px w-16 bg-earth-ochre/50" />

                <p className="text-lg leading-relaxed text-ivory-200/70">
                  Invite Brighton to speak at your event,
                  sharing his story and inspiring audiences
                  through resilience, faith and purpose.
                </p>

              </div>
            </Reveal>

            {/* Workshops & Mentorship */}
            <Reveal delay={2}>
              <div className="h-full border border-earth-ochre/30 p-8 transition-all duration-500 hover:border-earth-ochre md:p-12">

                <Users
                  className="mb-8 h-10 w-10 text-earth-ochre"
                  strokeWidth={1.2}
                />

                <h3 className="font-serif text-3xl font-light text-ivory-100">
                  Workshops &amp; Mentorship
                </h3>

                <div className="my-6 h-px w-16 bg-earth-ochre/50" />

                <p className="text-lg leading-relaxed text-ivory-200/70">
                  Work with us to develop workshops and
                  mentorship opportunities that help young
                  people discover their potential.
                </p>

              </div>
            </Reveal>

            {/* Feature Your Work */}
            <Reveal delay={1}>
              <div className="h-full border border-earth-ochre/30 p-8 transition-all duration-500 hover:border-earth-ochre md:p-12">

                <Podcast
                  className="mb-8 h-10 w-10 text-earth-ochre"
                  strokeWidth={1.2}
                />

                <h3 className="font-serif text-3xl font-light text-ivory-100">
                  Feature Your Work
                </h3>

                <div className="my-6 h-px w-16 bg-earth-ochre/50" />

                <p className="text-lg leading-relaxed text-ivory-200/70">
                  Share the meaningful work your organisation
                  is doing through The Orphan's Masterclass
                  and help raise awareness.
                </p>

              </div>
            </Reveal>

            {/* Collaborative Projects */}
            <Reveal delay={2}>
              <div className="h-full border border-earth-ochre/30 p-8 transition-all duration-500 hover:border-earth-ochre md:p-12">

                <Handshake
                  className="mb-8 h-10 w-10 text-earth-ochre"
                  strokeWidth={1.2}
                />

                <h3 className="font-serif text-3xl font-light text-ivory-100">
                  Collaborative Projects
                </h3>

                <div className="my-6 h-px w-16 bg-earth-ochre/50" />

                <p className="text-lg leading-relaxed text-ivory-200/70">
                  Let's build projects together that create
                  meaningful opportunities for orphans and
                  young people facing difficult beginnings.
                </p>

              </div>
            </Reveal>

          </div>

          {/* Partnership CTA */}
          <Reveal delay={3}>
            <div className="mx-auto mt-16 max-w-3xl text-center">

              <h3 className="font-serif text-3xl font-light text-ivory-100 md:text-4xl">
                Let's make a difference together.
              </h3>

              <p className="mt-6 text-lg leading-relaxed text-ivory-200/70">
                If your organisation shares our vision,
                we would love to hear from you.
              </p>

              <button
  type="button"
  onClick={() => setIsPartnershipOpen(true)}
  className="inline-flex items-center justify-center gap-3 bg-earth-ochre px-8 py-4 text-xs font-medium uppercase tracking-[0.2em] text-charcoal-900 transition-all duration-300 hover:bg-ivory-100"
>
  Become a Partner
  <ArrowRight className="h-4 w-4" />
</button>

              <p className="mt-5 text-xs text-ivory-200/50">
                Partnership enquiries opening soon.
              </p>

            </div>
          </Reveal>

        </div>
           </section>

      {/* About the Founder */}
      <section
        id="foundation-founder"
        className="relative bg-ivory-100 py-24 md:py-32 lg:py-40"
      >
        <div className="container-wide">

          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-24">

            {/* Founder Portrait */}
            <Reveal>
              <div className="relative mx-auto w-full max-w-lg">

                <div className="absolute -left-4 -top-4 h-full w-full border border-earth-ochre/40" />

                <div className="relative overflow-hidden bg-charcoal-900">

                  <img
                    src="/brighton-portrait.png"
                    alt="Brighton Rimba, founder of The Brighton Rimba Foundation"
                    loading="lazy"
                    className="aspect-[3/4] w-full object-cover object-top"
                  />

                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal-900 via-charcoal-900/80 to-transparent px-8 pb-8 pt-24">

                    <h3 className="font-serif text-3xl font-light text-ivory-100 md:text-4xl">
                      Brighton Rimba
                    </h3>

                    <p className="mt-3 text-xs uppercase tracking-[0.25em] text-earth-ochre">
                      Founder
                    </p>

                  </div>

                </div>

              </div>
            </Reveal>

            {/* Founder Biography */}
            <Reveal delay={1}>
              <div>

                <p className="eyebrow mb-6">
                  Meet the Founder
                </p>

                <h2 className="font-serif text-display font-light text-charcoal-900">
                  From lived experience
                  <span className="italic text-earth-terracotta">
                    {' '}to lasting purpose.
                  </span>
                </h2>

                <div className="my-8 h-px w-32 bg-earth-ochre/50" />

                <p className="font-serif text-xl leading-relaxed text-charcoal-700 md:text-2xl">
                  Brighton Rimba is a chemical engineering
                  technologist, speaker and podcaster who
                  grew up an orphan in Zimbabwe and now
                  lives in South Africa.
                </p>

                <p className="mt-6 text-lg leading-relaxed text-charcoal-600">
                  He started the foundation because of the
                  funding he could not get when he was
                  a qualified student.
                </p>

                <div className="mt-10 border-l-2 border-earth-ochre/50 pl-6">

                  <p className="font-serif text-2xl italic leading-relaxed text-earth-terracotta">
                    Telling orphans' stories.
                    Opening doors.
                  </p>

                </div>

                <a
                  href="/#story"
                  className="mt-10 inline-flex items-center justify-center gap-3 bg-charcoal-900 px-8 py-4 text-xs font-medium uppercase tracking-[0.2em] text-ivory-100 transition-all duration-300 hover:bg-earth-terracotta"
                >
                  Read My Full Story
                  <ArrowRight className="h-4 w-4" />
                </a>

              </div>
            </Reveal>

          </div>

        </div>
           </section>

      <PartnershipModal
        isOpen={isPartnershipOpen}
        onClose={() => setIsPartnershipOpen(false)}
      />

    </>
  );
}