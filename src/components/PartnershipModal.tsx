import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { X, ArrowRight, Handshake } from 'lucide-react';

interface PartnershipModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PartnershipModal({
  isOpen,
  onClose,
}: PartnershipModalProps) {

  const [partnershipStatus, setPartnershipStatus] = useState<
    'idle' | 'success' | 'error'
  >('idle');
  const [partnershipError, setPartnershipError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const pendingRequest = useRef<{ id: string; fingerprint: string } | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setPartnershipStatus('idle');
      setPartnershipError('');
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submittingRef.current) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  const handleClose = () => {
    if (!submittingRef.current) onClose();
  };

  const handlePartnershipSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    if (submittingRef.current || partnershipStatus === 'success') return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const getValue = (name: string) => String(formData.get(name) ?? '').trim();
    const organisationTypes: Record<string, string> = {
      school: 'School',
      ngo: 'NGO',
      church: 'Church',
      company: 'Company',
      individual: 'Individual',
      other: 'Other',
    };

    const fields = {
      p_name: getValue('name'),
      p_email: getValue('email').toLowerCase(),
      p_phone: getValue('phone'),
      p_organization: getValue('organisation'),
      p_organization_type: organisationTypes[getValue('organisationType')] ?? '',
      p_interests: formData.getAll('interests').map(String).filter(Boolean),
      p_message: getValue('message'),
      p_contact_consent: formData.has('consent'),
      p_privacy_notice_version: '2026-12-21-v1',
    };

    const showError = (message: string) => {
      setPartnershipError(message);
      setPartnershipStatus('error');
    };

    if (!fields.p_name) return showError('Please enter your full name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.p_email)) {
      return showError('Please enter a valid email address.');
    }
    if (!fields.p_organization) return showError('Please enter your organisation name.');
    if (!fields.p_organization_type) return showError('Please select your organisation type.');
    if (fields.p_interests.length === 0) return showError('Please select at least one partnership interest.');
    if (!fields.p_message) return showError('Please tell us about your proposed partnership.');
    if (fields.p_message.length > 2000) return showError('Your message must not exceed 2,000 characters.');
    if (!fields.p_contact_consent) return showError('Please confirm your consent before continuing.');

    setPartnershipError('');
    setPartnershipStatus('idle');
    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      // Reuse a request UUID for retries of the same form within this modal.
      // No personal information is stored in browser localStorage.
      const fingerprint = JSON.stringify(fields);
      const previousRequest = pendingRequest.current;
      const request =
        previousRequest && previousRequest.fingerprint === fingerprint
          ? previousRequest
          : { id: crypto.randomUUID(), fingerprint };
      pendingRequest.current = request;

      const { data: partnershipId, error } = await supabase.rpc(
        'submit_partnership_request',
        { ...fields, p_request_id: request.id }
      );

      if (error || !partnershipId) {
        const message = error?.message ?? '';
        if (message.includes('Too many requests')) {
          return showError('Too many partnership enquiries. Please try again later.');
        }
        if (message.includes('currently unavailable')) {
          return showError('Partnership enquiries are currently unavailable. Please try again later.');
        }
        if (message.includes('Invalid partnership information')) {
          return showError('Please check your enquiry details and try again.');
        }
        return showError('Unable to confirm that your enquiry was saved. Please try again.');
      }

      pendingRequest.current = null;
      form.reset();
      setPartnershipStatus('success');
    } catch {
      showError('Unable to confirm that your enquiry was saved. Please try again.');
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={handleClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="partnership-title"
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto bg-ivory-50 p-6 shadow-2xl sm:p-10"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close partnership form"
          disabled={isSubmitting}
          className="absolute right-5 top-5 text-charcoal-900/60 transition-colors hover:text-charcoal-900"
        >
          <X className="h-6 w-6" />
        </button>

        {/* Header */}
        <div className="mb-8">
          <div className="mb-5 flex h-12 w-12 items-center justify-center bg-charcoal-900 text-ivory-100">
            <Handshake className="h-6 w-6" />
          </div>

          <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-earth-ochre">
            The Brighton Rimba Foundation
          </p>

          <h2
            id="partnership-title"
            className="font-serif text-3xl text-charcoal-900 sm:text-4xl"
          >
            Partner with us.
          </h2>

          <p className="mt-4 text-sm leading-relaxed text-charcoal-900/60">
            Together, we can create meaningful opportunities
            and make a lasting difference in the lives of
            orphans and young people.
          </p>
        </div>

        <div className="mb-8 border-t border-charcoal-900/10" />

        {/* Partnership Form */}
        <form
          className="space-y-6"
          onSubmit={handlePartnershipSubmit}
          noValidate
        >
          {/* Form Fields Start */}

<fieldset disabled={isSubmitting || partnershipStatus === 'success'} className="space-y-6">

  {/* Personal Information */}
  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

    {/* Full Name */}
    <div>
      <label
        htmlFor="partner-name"
        className="mb-2 block text-xs font-medium uppercase tracking-wider text-charcoal-900"
      >
        Full Name *
      </label>

      <input
        id="partner-name"
        name="name"
        maxLength={150}
        type="text"
        required
        placeholder="Your full name"
        className="w-full border border-charcoal-900/20 bg-transparent px-4 py-3 text-sm outline-none focus:border-earth-ochre"
      />
    </div>

    {/* Email Address */}
    <div>
      <label
        htmlFor="partner-email"
        className="mb-2 block text-xs font-medium uppercase tracking-wider text-charcoal-900"
      >
        Email Address *
      </label>

      <input
        id="partner-email"
        name="email"
        maxLength={254}
        type="email"
        required
        placeholder="Your email address"
        className="w-full border border-charcoal-900/20 bg-transparent px-4 py-3 text-sm outline-none focus:border-earth-ochre"
      />
    </div>

    {/* Organisation */}
    <div>
      <label
        htmlFor="partner-organisation"
        className="mb-2 block text-xs font-medium uppercase tracking-wider text-charcoal-900"
      >
        Organisation *
      </label>

      <input
        id="partner-organisation"
        name="organisation"
        maxLength={200}
        type="text"
        required
        placeholder="Organisation or individual"
        className="w-full border border-charcoal-900/20 bg-transparent px-4 py-3 text-sm outline-none focus:border-earth-ochre"
      />
    </div>

    {/* Phone Number */}
    <div>
      <label
        htmlFor="partner-phone"
        className="mb-2 block text-xs font-medium uppercase tracking-wider text-charcoal-900"
      >
        Phone Number
      </label>

      <input
        id="partner-phone"
        name="phone"
        maxLength={50}
        type="tel"
        placeholder="+27..."
        className="w-full border border-charcoal-900/20 bg-transparent px-4 py-3 text-sm outline-none focus:border-earth-ochre"
      />
    </div>

  </div>

  {/* Organisation Type */}
  <div>
    <label
      htmlFor="partner-type"
      className="mb-2 block text-xs font-medium uppercase tracking-wider text-charcoal-900"
    >
      Organisation Type *
    </label>

    <select
      id="partner-type"
      name="organisationType"
      required
      defaultValue=""
      className="w-full border border-charcoal-900/20 bg-ivory-50 px-4 py-3 text-sm outline-none focus:border-earth-ochre"
    >
      <option value="" disabled>
        Select organisation type
      </option>
      <option value="school">School</option>
      <option value="ngo">NGO</option>
      <option value="church">Church</option>
      <option value="company">Company</option>
      <option value="individual">Individual</option>
      <option value="other">Other</option>
    </select>
  </div>

  {/* Partnership Interests */}
  <fieldset>
    <legend className="mb-4 text-xs font-medium uppercase tracking-wider text-charcoal-900">
      Partnership Interest *
    </legend>

    <div className="space-y-3">
      {[
        'Speaking engagement',
        'Workshop or mentorship',
        'Feature on the podcast',
        'Collaborative project',
        'Other',
      ].map((interest) => (
        <label
          key={interest}
          className="flex items-center gap-3 text-sm text-charcoal-900/80"
        >
          <input
            type="checkbox"
            name="interests"
            value={interest}
            className="h-4 w-4 accent-charcoal-900"
          />

          {interest}
        </label>
      ))}
    </div>
  </fieldset>

  {/* Partnership Message */}
  <div>
    <label
      htmlFor="partner-message"
      className="mb-2 block text-xs font-medium uppercase tracking-wider text-charcoal-900"
    >
      Tell Us About Your Proposed Partnership *
    </label>

    <textarea
      id="partner-message"
      name="message"
      required
      rows={5}
      maxLength={2000}
      placeholder="How would you like to work with us?"
      className="w-full resize-y border border-charcoal-900/20 bg-transparent px-4 py-3 text-sm outline-none focus:border-earth-ochre"
    />
  </div>

  {/* Consent */}
  <label className="flex items-start gap-3 text-sm leading-relaxed text-charcoal-900/70">
    <input
      type="checkbox"
      name="consent"
      required
      className="mt-1 h-4 w-4 shrink-0 accent-charcoal-900"
    />

    <span>
      I agree to be contacted by The Brighton Rimba
      Foundation regarding this partnership enquiry.
    </span>
  </label>

  <p className="text-xs leading-relaxed text-charcoal-900/60">
    Your enquiry is stored in Supabase so authorised Foundation administrators
    can review it and contact you about the proposed partnership. Please do not
    include sensitive personal information about children or other individuals.
  </p>

</fieldset>

{/* Form Fields End */}
    
{partnershipStatus === 'error' && (
  <div
    role="alert"
    className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
  >
    {partnershipError}
  </div>
)}

{partnershipStatus === 'success' && (
  <div
    role="status"
    className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700"
  >
    Thank you. Your partnership enquiry has been received.
    The Foundation team will review it and contact you.
  </div>
)}
          {/* Submit Button */}
          
<button
  type="submit"
  disabled={isSubmitting || partnershipStatus === 'success'}
  className="flex w-full items-center justify-center gap-3 bg-charcoal-900 px-8 py-4 text-xs font-medium uppercase tracking-[0.2em] text-ivory-100 disabled:cursor-not-allowed disabled:opacity-60"
>
  {isSubmitting
    ? 'Sending Enquiry...'
    : partnershipStatus === 'success'
      ? 'Enquiry Received'
      : 'Submit Partnership Enquiry'}

  {!isSubmitting && partnershipStatus !== 'success' && (
    <ArrowRight className="h-4 w-4" />
  )}
</button>
        </form>
      </div>
    </div>
  );
}
