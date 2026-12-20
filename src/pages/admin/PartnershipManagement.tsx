import { useState } from 'react';
import {
  Search,
  Handshake,
  Mail,
  MessageSquare,
  CheckCircle2,
Eye,
  X,
} from 'lucide-react';

type PartnershipStatus =
  | 'New'
  | 'In Discussion'
  | 'Confirmed'
  | 'Declined';

interface PartnershipEnquiry {
  id: number;
  name: string;
  email: string;
  phone: string;
  organisation: string;
  organisationType: string;
  interests: string[];
  message: string;
  date: string;
  status: PartnershipStatus;
  consent: boolean;
}

const samplePartnerships: PartnershipEnquiry[] = [
  {
    id: 1,
    name: 'Alex Example',
    email: 'alex@example.com',
    phone: '',
    organisation: 'Hope Community Centre',
    organisationType: 'NGO',
    interests: ['Workshop or mentorship'],
    message:
      'We would like to collaborate with the Foundation to organise mentorship workshops for young people.',
    date: '2026-12-15',
    status: 'New',
    consent: true,
  },
  {
    id: 2,
    name: 'Jordan Example',
    email: 'jordan@example.com',
    phone: '',
    organisation: 'Future Leaders Academy',
    organisationType: 'School',
    interests: ['Speaking engagement'],
    message:
      'We would like to invite Brighton to speak at our upcoming student leadership event.',
    date: '2026-12-16',
    status: 'In Discussion',
    consent: true,
  },
  {
    id: 3,
    name: 'Taylor Example',
    email: 'taylor@example.com',
    phone: '',
    organisation: 'Rise Together Group',
    organisationType: 'Company',
    interests: ['Collaborative project'],
    message:
      'We are interested in developing a community project together with the Foundation.',
    date: '2026-12-17',
    status: 'Confirmed',
    consent: true,
  },
];

export default function PartnershipManagement() {
  const [partnerships, setPartnerships] =
  useState<PartnershipEnquiry[]>(samplePartnerships);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedPartnership, setSelectedPartnership] =
  useState<PartnershipEnquiry | null>(null);
  const updatePartnershipStatus = (
  partnershipId: number,
  newStatus: PartnershipStatus
) => {
  setPartnerships((previousPartnerships) =>
    previousPartnerships.map((partnership) =>
      partnership.id === partnershipId
        ? { ...partnership, status: newStatus }
        : partnership
    )
  );

  setSelectedPartnership((previousPartnership) =>
    previousPartnership &&
    previousPartnership.id === partnershipId
      ? { ...previousPartnership, status: newStatus }
      : previousPartnership
  );
};

  const filteredPartnerships = partnerships.filter(
    (partnership) => {
      const search = searchTerm.trim().toLowerCase();

      const matchesSearch =
        partnership.name.toLowerCase().includes(search) ||
        partnership.organisation.toLowerCase().includes(search) ||
        partnership.organisationType.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === 'All' ||
        partnership.status === statusFilter;

      return matchesSearch && matchesStatus;
    }
  );

  const statistics = [
    {
      label: 'Total Enquiries',
      value: partnerships.length,
      icon: Handshake,
    },
    {
      label: 'New Enquiries',
      value: partnerships.filter(
        (item) => item.status === 'New'
      ).length,
      icon: Mail,
    },
    {
      label: 'In Discussion',
      value: partnerships.filter(
        (item) => item.status === 'In Discussion'
      ).length,
      icon: MessageSquare,
    },
    {
      label: 'Confirmed',
      value: partnerships.filter(
        (item) => item.status === 'Confirmed'
      ).length,
      icon: CheckCircle2,
    },
  ];

  const statusStyles: Record<PartnershipStatus, string> = {
    New: 'bg-amber-100 text-amber-700',
    'In Discussion': 'bg-blue-100 text-blue-700',
    Confirmed: 'bg-green-100 text-green-700',
    Declined: 'bg-red-100 text-red-700',
  };

  return (
    <div>

      {/* Page Heading */}
      <div className="mb-8">
        <h2 className="font-serif text-3xl sm:text-4xl">
          Partnership Management
        </h2>

        <p className="mt-2 text-sm text-charcoal-900/60">
          Review and manage Foundation partnership enquiries.
        </p>
      </div>

      {/* Statistics */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="border border-charcoal-900/10 bg-ivory-50 p-5"
          >
            <Icon className="mb-4 h-6 w-6 text-earth-ochre" />

            <p className="text-sm text-charcoal-900/60">
              {label}
            </p>

            <p className="mt-2 font-serif text-3xl">
              {value}
            </p>
          </div>
        ))}
      </div>

      {/* Search and Filter */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row">

        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-charcoal-900/40" />

          <input
            type="search"
            aria-label="Search partnerships"
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(event.target.value)
            }
            placeholder="Search by name or organisation..."
            className="w-full border border-charcoal-900/15 bg-ivory-50 py-3 pl-12 pr-4 text-sm outline-none focus:border-earth-ochre"
          />
        </div>

        <select
          aria-label="Filter partnerships by status"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value)
          }
          className="border border-charcoal-900/15 bg-ivory-50 px-4 py-3 text-sm outline-none focus:border-earth-ochre"
        >
          <option value="All">All statuses</option>
          <option value="New">New</option>
          <option value="In Discussion">In Discussion</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Declined">Declined</option>
        </select>

      </div>

      {/* Partnership Enquiries Table */}
      <div className="overflow-x-auto border border-charcoal-900/10 bg-ivory-50">

        <table className="w-full min-w-[850px] text-left text-sm">

          <thead className="border-b border-charcoal-900/10 bg-ivory-100">
            <tr>
              <th className="p-4 font-medium">Organisation</th>
              <th className="p-4 font-medium">Contact Person</th>
              <th className="p-4 font-medium">Type</th>
              <th className="p-4 font-medium">Date</th>
              <th className="p-4 font-medium">Status</th>
              <th className="p-4 font-medium">Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredPartnerships.map((partnership) => (
              <tr
                key={partnership.id}
                className="border-b border-charcoal-900/10"
              >
                <td className="p-4 font-medium">
                  {partnership.organisation}
                </td>

                <td className="p-4">
                  {partnership.name}
                </td>

                <td className="p-4">
                  {partnership.organisationType}
                </td>

                <td className="p-4">
                  {partnership.date}
                </td>

                <td className="p-4">
                  <span
                    className={`inline-block whitespace-nowrap px-3 py-1 text-xs ${
                      statusStyles[partnership.status]
                    }`}
                  >
                    {partnership.status}
                  </span>
                </td>

                <td className="p-4">
                  <button
  type="button"
  onClick={() => setSelectedPartnership(partnership)}
  className="flex items-center gap-2 border border-charcoal-900/20 px-3 py-2 text-xs transition-colors hover:bg-charcoal-900 hover:text-ivory-100"
>
  <Eye className="h-4 w-4" />
  View
</button>
                </td>
              </tr>
            ))}

            {filteredPartnerships.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="p-10 text-center text-charcoal-900/50"
                >
                  No partnerships match your search.
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>

      <p className="mt-4 text-xs text-charcoal-900/50">
        Demonstration records only. No real partnership
        enquiries are connected.
      </p>
{/* Partnership Details Popup */}
{selectedPartnership && (
  <div
    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
    onClick={() => setSelectedPartnership(null)}
  >
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="partnership-details-title"
      className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto bg-ivory-50 p-6 shadow-2xl sm:p-10"
      onClick={(event) => event.stopPropagation()}
    >

      {/* Close Button */}
      <button
        type="button"
        aria-label="Close partnership details"
        onClick={() => setSelectedPartnership(null)}
        className="absolute right-5 top-5 text-charcoal-900/50 hover:text-charcoal-900"
      >
        <X className="h-6 w-6" />
      </button>

      {/* Popup Header */}
      <div className="mb-8">
        <div className="mb-5 flex h-12 w-12 items-center justify-center bg-charcoal-900 text-ivory-100">
          <Handshake className="h-6 w-6" />
        </div>

        <p className="mb-3 text-xs uppercase tracking-[0.2em] text-earth-ochre">
          Foundation Partnership Enquiry
        </p>

        <h2
          id="partnership-details-title"
          className="font-serif text-3xl"
        >
          {selectedPartnership.organisation}
        </h2>

        <p className="mt-2 text-sm text-charcoal-900/50">
          Received on {selectedPartnership.date}
        </p>
      </div>

      {/* Contact Information */}
      <div className="mb-8 grid grid-cols-1 gap-5 border-y border-charcoal-900/10 py-6 sm:grid-cols-2">

        <div>
          <p className="text-xs uppercase tracking-wider text-charcoal-900/50">
            Contact Person
          </p>

          <p className="mt-2 text-sm font-medium">
            {selectedPartnership.name}
          </p>
        </div>

        <div>
          <p className="text-xs uppercase tracking-wider text-charcoal-900/50">
            Email Address
          </p>

          <p className="mt-2 break-all text-sm">
            {selectedPartnership.email}
          </p>
        </div>

        <div>
          <p className="text-xs uppercase tracking-wider text-charcoal-900/50">
            Phone Number
          </p>

          <p className="mt-2 text-sm">
            {selectedPartnership.phone || 'Not provided'}
          </p>
        </div>

        <div>
          <p className="text-xs uppercase tracking-wider text-charcoal-900/50">
            Organisation Type
          </p>

          <p className="mt-2 text-sm">
            {selectedPartnership.organisationType}
          </p>
        </div>

        <div>
          <p className="text-xs uppercase tracking-wider text-charcoal-900/50">
            Partnership Status
          </p>

          <span
            className={`mt-2 inline-block px-3 py-1 text-xs ${
              statusStyles[selectedPartnership.status]
            }`}
          >
            {selectedPartnership.status}
          </span>
        </div>

      </div>

      {/* Partnership Interests */}
      <div className="mb-8">
        <h3 className="mb-4 font-serif text-2xl">
          Partnership Interests
        </h3>

        <div className="flex flex-wrap gap-2">
          {selectedPartnership.interests.map((interest) => (
            <span
              key={interest}
              className="border border-earth-ochre/30 bg-earth-ochre/10 px-4 py-2 text-xs"
            >
              {interest}
            </span>
          ))}
        </div>
      </div>

      {/* Partnership Proposal */}
      <div className="mb-8">
        <h3 className="mb-4 font-serif text-2xl">
          Partnership Proposal
        </h3>

        <div className="border border-charcoal-900/10 bg-ivory-100 p-5">
          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-charcoal-900/80">
            {selectedPartnership.message}
          </p>
        </div>
      </div>

      {/* Contact Consent */}
      <div className="mb-8 border border-charcoal-900/10 p-5">

        <h3 className="mb-3 font-medium">
          Contact Consent
        </h3>

        <p
          className={`text-sm ${
            selectedPartnership.consent
              ? 'text-green-700'
              : 'text-red-700'
          }`}
        >
          {selectedPartnership.consent
            ? 'Consent to be contacted has been provided.'
            : 'Consent to be contacted has not been provided.'}
        </p>

        <p className="mt-3 text-xs leading-relaxed text-charcoal-900/60">
          Contact information must only be used for
          the purposes of this partnership enquiry.
        </p>

      </div>

{/* Partnership Management Actions */}
<div className="mb-8 border-t border-charcoal-900/10 pt-6">

  <h3 className="mb-3 font-serif text-2xl">
    Manage Partnership
  </h3>

  <p className="mb-5 text-sm leading-relaxed text-charcoal-900/60">
    Update the internal status of this partnership
    enquiry as communication progresses.
  </p>

  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

    {/* Mark as New */}
    <button
      type="button"
      disabled={selectedPartnership.status === 'New'}
      onClick={() =>
        updatePartnershipStatus(
          selectedPartnership.id,
          'New'
        )
      }
      className="flex items-center justify-center gap-2 bg-amber-500 px-4 py-3 text-xs font-medium text-charcoal-900 transition-colors hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Mail className="h-4 w-4" />
      Mark as New
    </button>

    {/* In Discussion */}
    <button
      type="button"
      disabled={
        selectedPartnership.status === 'In Discussion'
      }
      onClick={() =>
        updatePartnershipStatus(
          selectedPartnership.id,
          'In Discussion'
        )
      }
      className="flex items-center justify-center gap-2 bg-blue-700 px-4 py-3 text-xs font-medium text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <MessageSquare className="h-4 w-4" />
      In Discussion
    </button>

    {/* Confirm Partnership */}
    <button
      type="button"
      disabled={
        selectedPartnership.status === 'Confirmed'
      }
      onClick={() =>
        updatePartnershipStatus(
          selectedPartnership.id,
          'Confirmed'
        )
      }
      className="flex items-center justify-center gap-2 bg-green-700 px-4 py-3 text-xs font-medium text-white transition-colors hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <CheckCircle2 className="h-4 w-4" />
      Confirm Partnership
    </button>

    {/* Decline Partnership */}
    <button
      type="button"
      disabled={
        selectedPartnership.status === 'Declined'
      }
      onClick={() =>
        updatePartnershipStatus(
          selectedPartnership.id,
          'Declined'
        )
      }
      className="flex items-center justify-center gap-2 bg-red-700 px-4 py-3 text-xs font-medium text-white transition-colors hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <X className="h-4 w-4" />
      Decline Partnership
    </button>

  </div>

  {/* Current Partnership Status */}
  <div
    role="status"
    className="mt-5 border border-charcoal-900/10 bg-ivory-100 p-4 text-sm"
  >
    Current partnership status:{' '}

    <span
      className={`inline-block px-3 py-1 text-xs ${
        statusStyles[selectedPartnership.status]
      }`}
    >
      {selectedPartnership.status}
    </span>
  </div>

</div>
      {/* Development Notice */}
      <p className="mb-6 text-xs text-charcoal-900/50">
        Fictional demonstration record. No real
        partnership information is connected.
      </p>

      {/* Close Action */}
      <button
        type="button"
        onClick={() => setSelectedPartnership(null)}
        className="w-full bg-charcoal-900 px-8 py-4 text-xs uppercase tracking-[0.2em] text-ivory-100"
      >
        Close Enquiry
      </button>

    </div>
  </div>
)}
    </div>
  );
}