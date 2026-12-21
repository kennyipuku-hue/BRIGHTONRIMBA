import { useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { X, ArrowRight, Check } from 'lucide-react';

type BookingModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export default function BookingModal({
  isOpen,
  onClose,
}: BookingModalProps) {
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notificationWarning, setNotificationWarning] = useState(false);
  const submittingRef = useRef(false);
  const pendingRequest = useRef<{ id: string; fingerprint: string } | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    if (submittingRef.current) return;

    const form = e.currentTarget;
    const formData = new FormData(form);
    const getValue = (name: string) => String(formData.get(name) ?? '').trim();

    const eventTypes: Record<string, string> = {
      conference: 'Conference',
      corporate: 'Corporate Event',
      keynote: 'Keynote',
      workshop: 'Workshop',
      university: 'University / School',
      church: 'Church / Faith Event',
      podcast: 'Podcast / Media',
      other: 'Other',
    };

    const fields = {
      p_name: getValue('name'),
      p_email: getValue('email').toLowerCase(),
      p_phone: getValue('phone'),
      p_organization: getValue('organisation'),
      p_event_name: getValue('event_name'),
      p_event_type: eventTypes[getValue('event_type')] ?? '',
      p_event_date: getValue('event_date') || null,
      p_location: getValue('location'),
      p_audience: getValue('audience'),
      p_message: getValue('message'),
      p_contact_consent: formData.get('contact_consent') === 'on',
      p_privacy_notice_version: '2026-12-21-v1',
    };

    setError('');
    setNotificationWarning(false);

    if (!fields.p_name || !fields.p_email || !fields.p_contact_consent) {
      setError('Please enter your name and email and agree to be contacted about your request.');
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      // Reuse the same UUID if the same submission is retried after an
      // uncertain connection failure. Never store contact details in localStorage.
      const fingerprint = JSON.stringify(fields);
      const previousRequest = pendingRequest.current;
      const request =
        previousRequest && previousRequest.fingerprint === fingerprint
          ? previousRequest
          : { id: crypto.randomUUID(), fingerprint };
      pendingRequest.current = request;
      const requestId = request.id;

      // Only the tightly restricted RPC can write to the booking table.
      // No elevated API key is used in the browser.
      const { data: bookingId, error: bookingError } = await supabase.rpc(
        'submit_booking_request',
        { ...fields, p_request_id: requestId }
      );

      if (bookingError || !bookingId) {
        const message = bookingError?.message ?? '';
        if (message.includes('Too many requests')) {
          setError('Too many booking requests. Please try again later.');
        } else if (message.includes('currently unavailable')) {
          setError('Online booking is currently unavailable. Please try again later.');
        } else if (message.includes('Invalid booking information')) {
          setError('Please check your contact details and try again.');
        } else {
          setError('Unable to confirm that your request was saved. Please try again.');
        }
        return;
      }

      // Booking storage has succeeded. Email notification is a separate,
      // best-effort client-side step so a notification failure never makes
      // the visitor accidentally submit a second booking.
      try {
        const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY;
        if (!accessKey) throw new Error('Email configuration missing');

        const emailPayload = {
          access_key: accessKey,
          subject: 'New Brighton Rimba Booking Request',
          from_name: 'Brighton Rimba Website',
          booking_reference: bookingId,
          name: fields.p_name,
          email: fields.p_email,
          phone: fields.p_phone,
          organisation: fields.p_organization,
          event_name: fields.p_event_name,
          event_type: fields.p_event_type,
          event_date: fields.p_event_date ?? '',
          location: fields.p_location,
          audience: fields.p_audience,
          message: fields.p_message,
          contact_consent: 'Yes',
        };

        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 12000);

        try {
          const response = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify(emailPayload),
            signal: controller.signal,
          });
          const result = await response.json();

          if (!response.ok || !result.success) {
            throw new Error('Email notification failed');
          }
        } finally {
          window.clearTimeout(timeout);
        }
      } catch {
        // Do not log the booking content or credentials.
        console.warn('Booking saved, but the Web3Forms email notification was not confirmed.');
        setNotificationWarning(true);
      }

      pendingRequest.current = null;
      form.reset();
      setSubmitted(true);
    } catch {
      setError('Unable to confirm that your request was saved. Please try again.');
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (submittingRef.current) return;
    setSubmitted(false);
    setError('');
    setNotificationWarning(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-charcoal-950/85 p-4 backdrop-blur-md"
      onClick={handleClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-5xl overflow-hidden bg-charcoal-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          className="absolute right-5 top-5 z-20 flex h-10 w-10 items-center justify-center border border-ivory-200/20 text-ivory-100 transition-all duration-300 hover:border-accent hover:bg-accent hover:text-charcoal-900"
          aria-label="Close booking form"
          disabled={isSubmitting}
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid max-h-[92vh] overflow-y-auto lg:grid-cols-[0.85fr_1.15fr]">

          {/* Left Image */}
          <div className="relative hidden min-h-[650px] overflow-hidden lg:block">
            <img
              src="/brighton-portrait.png"
              alt="Brighton Rimba"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950 via-charcoal-950/30 to-transparent" />

            <div className="absolute bottom-10 left-10 right-10">
              <p className="mb-3 text-xs font-medium uppercase tracking-[0.3em] text-accent">
                Speaking • Storytelling • Impact
              </p>

              <h3 className="font-serif text-4xl font-light leading-tight text-ivory-50">
                Give your audience
                <br />
                <span className="italic text-accent">
                  something to remember.
                </span>
              </h3>
            </div>
          </div>

          {/* Right Side */}
          <div className="bg-ivory-50 p-6 md:p-10 lg:p-12">

            {!submitted ? (
              <>
                {/* Header */}
                <div className="mb-8 max-w-xl pr-8">
                  <p className="eyebrow mb-4 text-earth-ochre">
                    Book Brighton
                  </p>

                  <h2 className="font-serif text-4xl font-light leading-tight text-charcoal-900 md:text-5xl">
                    Let's create something meaningful.
                  </h2>

                  <p className="mt-4 font-serif text-lg leading-relaxed text-charcoal-500">
                    Tell us about your event and how Brighton can
                    contribute to the experience.
                  </p>
                </div>

                {/* Form */}
                <form
                  onSubmit={handleSubmit}
                  className="space-y-6"
                >

                  {/* Name + Email */}
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

                    <div>
                      <label
                        htmlFor="booking-name"
                        className="mb-2 block text-[10px] font-medium uppercase tracking-[0.2em] text-charcoal-500"
                      >
                        Full Name *
                      </label>

                      <input
                        id="booking-name"
                        name="name"
                        maxLength={150}
                        type="text"
                        required
                        className="w-full border-b border-charcoal-300 bg-transparent py-3 text-charcoal-900 outline-none transition-colors focus:border-earth-terracotta"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="booking-email"
                        className="mb-2 block text-[10px] font-medium uppercase tracking-[0.2em] text-charcoal-500"
                      >
                        Email *
                      </label>

                      <input
                        id="booking-email"
                        name="email"
                        maxLength={254}
                        type="email"
                        required
                        className="w-full border-b border-charcoal-300 bg-transparent py-3 text-charcoal-900 outline-none transition-colors focus:border-earth-terracotta"
                      />
                    </div>

                  </div>

                  {/* Organisation + Phone */}
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

                    <div>
                      <label
                        htmlFor="booking-organisation"
                        className="mb-2 block text-[10px] font-medium uppercase tracking-[0.2em] text-charcoal-500"
                      >
                        Organisation
                      </label>

                      <input
                        id="booking-organisation"
                        name="organisation"
                        maxLength={200}
                        type="text"
                        className="w-full border-b border-charcoal-300 bg-transparent py-3 text-charcoal-900 outline-none transition-colors focus:border-earth-terracotta"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="booking-phone"
                        className="mb-2 block text-[10px] font-medium uppercase tracking-[0.2em] text-charcoal-500"
                      >
                        Phone / WhatsApp
                      </label>

                      <input
                        id="booking-phone"
                        name="phone"
                        maxLength={50}
                        type="tel"
                        className="w-full border-b border-charcoal-300 bg-transparent py-3 text-charcoal-900 outline-none transition-colors focus:border-earth-terracotta"
                      />
                    </div>

                  </div>

                  {/* Event Name */}
                  <div>
                    <label
                      htmlFor="booking-event-name"
                      className="mb-2 block text-[10px] font-medium uppercase tracking-[0.2em] text-charcoal-500"
                    >
                      Event Name
                    </label>
                    <input
                      id="booking-event-name"
                      name="event_name"
                      type="text"
                      maxLength={250}
                      placeholder="Name of your event"
                      className="w-full border-b border-charcoal-300 bg-transparent py-3 text-charcoal-900 outline-none transition-colors focus:border-earth-terracotta"
                    />
                  </div>

                  {/* Event Type + Date */}
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

                    <div>
                      <label
                        htmlFor="booking-event-type"
                        className="mb-2 block text-[10px] font-medium uppercase tracking-[0.2em] text-charcoal-500"
                      >
                        Event Type
                      </label>

                      <select
                        id="booking-event-type"
                        name="event_type"
                        defaultValue=""
                        className="w-full border-b border-charcoal-300 bg-transparent py-3 text-charcoal-900 outline-none transition-colors focus:border-earth-terracotta"
                      >
                        <option value="" disabled>
                          Select event type
                        </option>

                        <option value="conference">
                          Conference
                        </option>

                        <option value="corporate">
                          Corporate Event
                        </option>

                        <option value="keynote">
                          Keynote
                        </option>

                        <option value="workshop">
                          Workshop
                        </option>

                        <option value="university">
                          University / School
                        </option>

                        <option value="church">
                          Church / Faith Event
                        </option>

                        <option value="podcast">
                          Podcast / Media
                        </option>

                        <option value="other">
                          Other
                        </option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="booking-date"
                        className="mb-2 block text-[10px] font-medium uppercase tracking-[0.2em] text-charcoal-500"
                      >
                        Event Date
                      </label>

                      <input
                        id="booking-date"
                        name="event_date"
                        type="date"
                        className="w-full border-b border-charcoal-300 bg-transparent py-3 text-charcoal-900 outline-none transition-colors focus:border-earth-terracotta"
                      />
                    </div>

                  </div>

                  {/* Location */}
                  <div>
                    <label
                      htmlFor="booking-location"
                      className="mb-2 block text-[10px] font-medium uppercase tracking-[0.2em] text-charcoal-500"
                    >
                      Event Location
                    </label>

                    <input
                      id="booking-location"
                      name="location"
                        maxLength={300}
                      type="text"
                      placeholder="City / Country"
                      className="w-full border-b border-charcoal-300 bg-transparent py-3 text-charcoal-900 outline-none transition-colors focus:border-earth-terracotta"
                    />
                  </div>

                  {/* Audience */}
                  <div>
                    <label
                      htmlFor="booking-audience"
                      className="mb-2 block text-[10px] font-medium uppercase tracking-[0.2em] text-charcoal-500"
                    >
                      Expected Audience
                    </label>

                    <input
                      id="booking-audience"
                      name="audience"
                        maxLength={100}
                      type="text"
                      placeholder="e.g. 500 attendees"
                      className="w-full border-b border-charcoal-300 bg-transparent py-3 text-charcoal-900 outline-none transition-colors focus:border-earth-terracotta"
                    />
                  </div>

                  {/* Message */}
                  <div>
                    <label
                      htmlFor="booking-message"
                      className="mb-2 block text-[10px] font-medium uppercase tracking-[0.2em] text-charcoal-500"
                    >
                      Tell Us About Your Event
                    </label>

                    <textarea
                      id="booking-message"
                      name="message"
                        maxLength={5000}
                      rows={4}
                      placeholder="Tell us about your event, audience, goals and anything else we should know..."
                      className="w-full resize-none border border-charcoal-300 bg-transparent p-4 text-charcoal-900 outline-none transition-colors focus:border-earth-terracotta"
                    />
                  </div>

                  {/* Contact acknowledgement and collection notice */}
                  <div className="space-y-3">
                    <label className="flex items-start gap-3 text-sm leading-relaxed text-charcoal-700">
                      <input
                        type="checkbox"
                        name="contact_consent"
                        required
                        className="mt-1 h-4 w-4 shrink-0 accent-earth-terracotta"
                      />
                      <span>
                        I agree that Brighton Rimba and his team may contact me
                        about this booking request.
                      </span>
                    </label>
                    <p className="text-xs leading-relaxed text-charcoal-500">
                      Your booking details are stored in Supabase for the team's
                      review and sent through Web3Forms as an email notification.
                      Please do not include sensitive personal information.
                    </p>
                  </div>

                  {/* Error */}
                  {error && (
                    <div role="alert" className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
                      {error}
                    </div>
                  )}

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="group inline-flex w-full items-center justify-center gap-3 bg-charcoal-900 px-6 py-4 text-xs font-medium uppercase tracking-[0.2em] text-ivory-100 transition-all duration-300 hover:bg-earth-terracotta disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSubmitting
                      ? 'Sending Request...'
                      : 'Submit Booking Request'}

                    {!isSubmitting && (
                      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                    )}
                  </button>

                </form>
              </>
            ) : (

              /* Success */
              <div className="flex min-h-[600px] flex-col items-center justify-center text-center">

                <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-full border border-earth-ochre/40">
                  <Check className="h-7 w-7 text-earth-terracotta" />
                </div>

                <p className="eyebrow mb-5 text-earth-ochre">
                  Request Received
                </p>

                <h2 className="max-w-lg font-serif text-4xl font-light text-charcoal-900 md:text-5xl">
                  Thank you.
                  <br />

                  <span className="italic text-earth-terracotta">
                    We'll be in touch.
                  </span>
                </h2>

                <p className="mt-6 max-w-md font-serif text-lg leading-relaxed text-charcoal-500">
                  Your booking request has been received. Our team
                  will review the details and get back to you shortly.
                </p>

                {notificationWarning && (
                  <p role="status" className="mt-4 max-w-md text-xs leading-relaxed text-charcoal-500">
                    Your booking has been saved. The email notification could not
                    be confirmed, but the team can review your request in the
                    booking dashboard. You do not need to submit it again.
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleClose}
                  className="mt-10 border-b border-earth-ochre/60 pb-2 text-xs font-medium uppercase tracking-[0.2em] text-charcoal-900 transition-colors hover:border-earth-terracotta hover:text-earth-terracotta"
                >
                  Close
                </button>

              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
