import { useEffect, useState } from 'react';
import { X, ArrowRight, Handshake } from 'lucide-react';

interface PartnershipModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PartnershipModal({
  isOpen,
  onClose,
}: PartnershipModalProps) {

  const partnershipTestingMode = import.meta.env.DEV;

  const [partnershipStatus, setPartnershipStatus] = useState<
    'idle' | 'success' | 'error'
  >('idle');

  const [partnershipError, setPartnershipError] = useState('');

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);
const handlePartnershipSubmit = (
  event: React.FormEvent<HTMLFormElement>
) => {
  event.preventDefault();

  if (!partnershipTestingMode) return;

  const form = event.currentTarget;
  const formData = new FormData(form);

  const name = String(formData.get('name') || '').trim();
  const email = String(formData.get('email') || '').trim();
  const organisation = String(formData.get('organisation') || '').trim();
  const organisationType = String(formData.get('organisationType') || '');
  const interests = formData.getAll('interests');
  const message = String(formData.get('message') || '').trim();
  const consent = formData.has('consent');

  const showError = (message: string) => {
    setPartnershipError(message);
    setPartnershipStatus('error');
  };

  if (!name) {
    showError('Please enter your full name.');
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showError('Please enter a valid email address.');
    return;
  }

  if (!organisation) {
    showError('Please enter your organisation name.');
    return;
  }

  if (!organisationType) {
    showError('Please select your organisation type.');
    return;
  }

  if (interests.length === 0) {
    showError('Please select at least one partnership interest.');
    return;
  }

  if (!message) {
    showError('Please tell us about your proposed partnership.');
    return;
  }

  if (message.length > 2000) {
    showError('Your message must not exceed 2,000 characters.');
    return;
  }

  if (!consent) {
    showError('Please confirm your consent before continuing.');
    return;
  }

  setPartnershipError('');
  setPartnershipStatus('success');

  form.reset();
};

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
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
          onClick={onClose}
          aria-label="Close partnership form"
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

          {/* Form Fields Start */}

<fieldset disabled={!partnershipTestingMode} className="space-y-6">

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

</fieldset>

{/* Form Fields End */}
    
{partnershipTestingMode && (
  <p className="text-sm text-charcoal-900/60">
    Development testing only. Please use fictional
    information. Nothing will be submitted or stored.
  </p>
)}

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
    Test successful! Your partnership enquiry passed
    validation. No information was submitted or stored.
  </div>
)}
          {/* Submit Button */}
          
<button
  type="submit"
  disabled={!partnershipTestingMode}
  className="flex w-full items-center justify-center gap-3 bg-charcoal-900 px-8 py-4 text-xs font-medium uppercase tracking-[0.2em] text-ivory-100 disabled:cursor-not-allowed disabled:opacity-60"
>
  {partnershipTestingMode
    ? 'Test Partnership Enquiry'
    : 'Enquiries Opening Soon'}

  <ArrowRight className="h-4 w-4" />
</button>
        </form>
      </div>
    </div>
  );
}