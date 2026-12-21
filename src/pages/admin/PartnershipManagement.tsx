import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import {
  Search,
  Handshake,
  Mail,
  MessageSquare,
  CheckCircle2,
  Eye,
  X,
  RefreshCw,
} from 'lucide-react';

type PartnershipStatus =
  | 'New'
  | 'Pending'
  | 'Under Review'
  | 'In Discussion'
  | 'Confirmed'
  | 'Declined'
  | 'Active'
  | 'Completed'
  | 'Archived';

type DatabaseStatus =
  | 'new'
  | 'pending'
  | 'under_review'
  | 'contacted'
  | 'accepted'
  | 'declined'
  | 'active'
  | 'completed'
  | 'archived';

type ActionStatus =
  | 'New'
  | 'In Discussion'
  | 'Confirmed'
  | 'Declined';

const statusLabels: Record<DatabaseStatus, PartnershipStatus> = {
  'new': 'New',
  'pending': 'Pending',
  'under_review': 'Under Review',
  'contacted': 'In Discussion',
  'accepted': 'Confirmed',
  'declined': 'Declined',
  'active': 'Active',
  'completed': 'Completed',
  'archived': 'Archived',
};

const actionStatuses: Record<ActionStatus, DatabaseStatus> = {
  'New': 'new',
  'In Discussion': 'contacted',
  'Confirmed': 'accepted',
  'Declined': 'declined',
};

interface DatabaseRow {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  organization: string;
  organization_type: string;
  interests: string[];
  message: string;
  contact_consent: boolean;
  privacy_notice_version: string;
  consent_at: string;
  created_at: string;
  status: DatabaseStatus;
  admin_notes: string | null;
}

interface PartnershipEnquiry {
  id: string;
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
  consentVersion: string;
  consentDate: string;
  adminNotes: string;
}

const COLUMNS = 'id,full_name,email,phone,organization,organization_type,interests,message,contact_consent,privacy_notice_version,consent_at,created_at,status,admin_notes';

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Africa/Johannesburg',
  });
}

function mapRow(row: DatabaseRow): PartnershipEnquiry {
  return {
    id: row.id,
    name: row.full_name,
    email: row.email,
    phone: row.phone ?? '',
    organisation: row.organization,
    organisationType: row.organization_type,
    interests: row.interests,
    message: row.message,
    date: formatDate(row.created_at),
    status: statusLabels[row.status],
    consent: row.contact_consent,
    consentVersion: row.privacy_notice_version,
    consentDate: formatDate(row.consent_at),
    adminNotes: row.admin_notes ?? '',
  };
}

export default function PartnershipManagement() {
  const [partnerships, setPartnerships] = useState<PartnershipEnquiry[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedPartnership, setSelectedPartnership] = useState<PartnershipEnquiry | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');
  const [notesDraft, setNotesDraft] = useState('');
  const savingRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    const loadRecords = async () => {
      setIsLoading(true);
      setLoadError('');

      try {
        const rows: DatabaseRow[] = [];
        const pageSize = 250;

        for (let offset = 0; ; offset += pageSize) {
          const { data, error } = await supabase
            .from('partnership_requests')
            .select(COLUMNS)
            .order('created_at', { ascending: false })
            .order('id', { ascending: false })
            .range(offset, offset + pageSize - 1);

          if (cancelled) return;
          if (error) throw error;

          const page = (data ?? []) as DatabaseRow[];
          rows.push(...page);
          if (page.length < pageSize) break;
        }

        if (!cancelled) {
          const mapped = rows.map(mapRow);
          setPartnerships(mapped);
          setSelectedPartnership((previous) =>
            previous ? mapped.find((item) => item.id === previous.id) ?? null : null
          );
        }
      } catch {
        if (!cancelled) {
          setPartnerships([]);
          setSelectedPartnership(null);
          setLoadError('Unable to load partnership enquiries. Check your connection and permissions, then try again.');
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void loadRecords();
    return () => { cancelled = true; };
  }, [refreshVersion]);

  const openPartnership = (partnership: PartnershipEnquiry) => {
    setNotesDraft(partnership.adminNotes);
    setSaveError('');
    setSaveMessage('');
    setSelectedPartnership(partnership);
  };

  const updateRecord = async (
    id: string,
    changes: { status?: DatabaseStatus; admin_notes?: string | null },
    successMessage: string
  ) => {
    if (savingRef.current) return;
    savingRef.current = true;
    setIsSaving(true);
    setSaveError('');
    setSaveMessage('');

    try {
      const { data, error } = await supabase
        .from('partnership_requests')
        .update(changes)
        .eq('id', id)
        .select(COLUMNS)
        .single();

      if (error || !data) throw error ?? new Error('Record not found.');
      const updated = mapRow(data as DatabaseRow);

      setPartnerships((previous) =>
        previous.map((item) => item.id === id ? updated : item)
      );
      setSelectedPartnership((previous) =>
        previous?.id === id ? updated : previous
      );
      if ('admin_notes' in changes) setNotesDraft(updated.adminNotes);
      setSaveMessage(successMessage);
    } catch {
      setSaveError('Unable to confirm that the changes were saved. Refresh the list and try again.');
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  };

  const updatePartnershipStatus = (id: string, newStatus: ActionStatus) => {
    void updateRecord(id, { status: actionStatuses[newStatus] }, 'Partnership status saved.');
  };

  const saveNotes = () => {
    if (!selectedPartnership) return;
    const notes = notesDraft.trim();
    if (notes.length > 5000) {
      setSaveError('Internal notes must be 5,000 characters or fewer.');
      return;
    }
    void updateRecord(selectedPartnership.id, { admin_notes: notes || null }, 'Internal notes saved.');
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
  'New': 'bg-amber-100 text-amber-700',
  'Pending': 'bg-amber-100 text-amber-700',
  'Under Review': 'bg-amber-100 text-amber-700',
  'In Discussion': 'bg-blue-100 text-blue-700',
  'Confirmed': 'bg-green-100 text-green-700',
  'Declined': 'bg-red-100 text-red-700',
  'Active': 'bg-green-100 text-green-700',
  'Completed': 'bg-blue-100 text-blue-700',
  'Archived': 'bg-charcoal-900/10 text-charcoal-900/60',
  };

  return (
    <div aria-busy={isLoading}>

      {/* Page Heading */}
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl sm:text-4xl">Partnership Management</h2>
          <p className="mt-2 text-sm text-charcoal-900/60">
            Review and manage Foundation partnership enquiries.
          </p>
        </div>
        <button
          type="button"
          disabled={isLoading || isSaving}
          onClick={() => setRefreshVersion((previous) => previous + 1)}
          className="inline-flex items-center gap-2 border border-charcoal-900/20 px-4 py-3 text-xs font-medium hover:bg-charcoal-900 hover:text-ivory-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw className={isLoading ? 'h-4 w-4 animate-spin' : 'h-4 w-4'} />
          {isLoading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      {loadError && (
        <p role="alert" className="mb-6 border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {loadError}
        </p>
      )}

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
              {isLoading || loadError ? '—' : value}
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
          <option value="Pending">Pending</option>
          <option value="Under Review">Under Review</option>
          <option value="Active">Active</option>
          <option value="Completed">Completed</option>
          <option value="Archived">Archived</option>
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
            {!isLoading && !loadError && filteredPartnerships.map((partnership) => (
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
  onClick={() => openPartnership(partnership)}
  className="flex items-center gap-2 border border-charcoal-900/20 px-3 py-2 text-xs transition-colors hover:bg-charcoal-900 hover:text-ivory-100"
>
  <Eye className="h-4 w-4" />
  View
</button>
                </td>
              </tr>
            ))}

            {(isLoading || !!loadError || filteredPartnerships.length === 0) && (
              <tr>
                <td
                  colSpan={6}
                  className="p-10 text-center text-charcoal-900/50"
                >
                  {isLoading
                    ? 'Loading partnerships...'
                    : loadError
                      ? 'Records could not be loaded.'
                      : partnerships.length === 0
                        ? 'No partnership enquiries have been received yet.'
                        : 'No partnerships match your search.'}
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>


{/* Partnership Details Popup */}
{selectedPartnership && (
  <div
    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
    onClick={() => { if (!isSaving) setSelectedPartnership(null); }}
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
        disabled={isSaving}
        onClick={() => { if (!isSaving) setSelectedPartnership(null); }}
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

        <p className="mt-3 text-xs text-charcoal-900/60">
          Contact acknowledgement: {selectedPartnership.consentDate} · {selectedPartnership.consentVersion}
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
      disabled={isSaving || selectedPartnership.status === 'New'}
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
      disabled={isSaving || selectedPartnership.status === 'In Discussion'}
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
      disabled={isSaving || selectedPartnership.status === 'Confirmed'}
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
      disabled={isSaving || selectedPartnership.status === 'Declined'}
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
      <div className="mb-8 border-t border-charcoal-900/10 pt-6">
        <h3 className="mb-3 font-serif text-2xl">Internal Notes</h3>
        <label htmlFor="partnership-admin-notes" className="mb-2 block text-sm text-charcoal-900/70">
          Private notes for authorised administrators. Avoid unnecessary personal details.
        </label>
        <textarea
          id="partnership-admin-notes"
          rows={4}
          maxLength={5000}
          value={notesDraft}
          disabled={isSaving}
          onChange={(event) => {
            setNotesDraft(event.target.value);
            setSaveMessage('');
          }}
          className="w-full border border-charcoal-900/20 bg-ivory-100 p-4 text-sm outline-none focus:border-earth-ochre"
        />
        <p className="mt-2 text-xs text-charcoal-900/50">{notesDraft.length}/5000 characters</p>
        <button
          type="button"
          onClick={saveNotes}
          disabled={isSaving || notesDraft.trim() === selectedPartnership.adminNotes}
          className="mt-4 inline-flex items-center gap-2 bg-charcoal-900 px-4 py-3 text-xs text-ivory-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CheckCircle2 className="h-4 w-4" />
          {isSaving ? 'Saving...' : 'Save Notes'}
        </button>
      </div>

      {saveError && (
        <p role="alert" className="mb-4 border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {saveError}
        </p>
      )}
      {saveMessage && (
        <p role="status" className="mb-4 border border-green-200 bg-green-50 p-3 text-sm text-green-800">
          {saveMessage}
        </p>
      )}
      {isSaving && <p role="status" className="mb-4 text-sm">Saving changes...</p>}


      {/* Close Action */}
      <button
        type="button"
        onClick={() => { if (!isSaving) setSelectedPartnership(null); }}
        disabled={isSaving}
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
