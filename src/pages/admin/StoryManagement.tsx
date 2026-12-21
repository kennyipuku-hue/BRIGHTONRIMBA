import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import {
  Search,
  BookOpen,
  Clock,
  CheckCircle2,
  Eye,
  X,
  RefreshCw,
} from 'lucide-react';

type StoryStatus =
  | 'Pending'
  | 'Under Review'
  | 'Contacted'
  | 'Approved'
  | 'Rejected'
  | 'Withdrawn'
  | 'Archived';

type DatabaseStatus =
  | 'new'
  | 'pending'
  | 'under_review'
  | 'contacted'
  | 'approved'
  | 'rejected'
  | 'withdrawn'
  | 'archived';

type ActionStatus =
  | 'Pending'
  | 'Approved'
  | 'Rejected'
  | 'Withdrawn';

const statusLabels: Record<DatabaseStatus, StoryStatus> = {
  'new': 'Pending',
  'pending': 'Pending',
  'under_review': 'Under Review',
  'contacted': 'Contacted',
  'approved': 'Approved',
  'rejected': 'Rejected',
  'withdrawn': 'Withdrawn',
  'archived': 'Archived',
};

const actionStatuses: Record<ActionStatus, DatabaseStatus> = {
  'Pending': 'pending',
  'Approved': 'approved',
  'Rejected': 'rejected',
  'Withdrawn': 'withdrawn',
};

interface DatabaseRow {
  id: string;
  full_name: string;
  email: string;
  country: string;
  story: string;
  contact_consent: boolean;
  adult_confirmed: boolean;
  publication_consent_at: string | null;
  publication_consent_reference: string | null;
  privacy_notice_version: string;
  consent_at: string;
  created_at: string;
  status: DatabaseStatus;
  admin_notes: string | null;
}

interface StorySubmission {
  id: string;
  name: string;
  email: string;
  country: string;
  story: string;
  date: string;
  status: StoryStatus;
  consent: boolean;
  adultConfirmed: boolean;
  publicationConsentAt: string | null;
  publicationConsentReference: string | null;
  consentVersion: string;
  consentDate: string;
  adminNotes: string;
}

const COLUMNS = 'id,full_name,email,country,story,contact_consent,adult_confirmed,publication_consent_at,publication_consent_reference,privacy_notice_version,consent_at,created_at,status,admin_notes';

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Africa/Johannesburg',
  });
}

function mapRow(row: DatabaseRow): StorySubmission {
  return {
    id: row.id,
    name: row.full_name,
    email: row.email,
    country: row.country,
    story: row.story,
    date: formatDate(row.created_at),
    status: statusLabels[row.status],
    consent: row.contact_consent,
    adultConfirmed: row.adult_confirmed,
    publicationConsentAt: row.publication_consent_at,
    publicationConsentReference: row.publication_consent_reference,
    consentVersion: row.privacy_notice_version,
    consentDate: formatDate(row.consent_at),
    adminNotes: row.admin_notes ?? '',
  };
}

export default function StoryManagement() {
  const [stories, setStories] = useState<StorySubmission[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedStory, setSelectedStory] = useState<StorySubmission | null>(null);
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
            .from('story_submissions')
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
          setStories(mapped);
          setSelectedStory((previous) =>
            previous ? mapped.find((item) => item.id === previous.id) ?? null : null
          );
        }
      } catch {
        if (!cancelled) {
          setStories([]);
          setSelectedStory(null);
          setLoadError('Unable to load story submissions. Check your connection and permissions, then try again.');
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void loadRecords();
    return () => { cancelled = true; };
  }, [refreshVersion]);

  const openStory = (story: StorySubmission) => {
    setNotesDraft(story.adminNotes);
    setSaveError('');
    setSaveMessage('');
    setSelectedStory(story);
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
        .from('story_submissions')
        .update(changes)
        .eq('id', id)
        .neq('status', 'withdrawn')
        .select(COLUMNS)
        .single();

      if (error || !data) throw error ?? new Error('Record not found.');
      const updated = mapRow(data as DatabaseRow);

      setStories((previous) =>
        previous.map((item) => item.id === id ? updated : item)
      );
      setSelectedStory((previous) =>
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

  const updateStoryStatus = (id: string, newStatus: ActionStatus) => {
    void updateRecord(id, { status: actionStatuses[newStatus] }, 'Story status saved.');
  };

  const saveNotes = () => {
    if (!selectedStory) return;
    const notes = notesDraft.trim();
    if (notes.length > 5000) {
      setSaveError('Internal notes must be 5,000 characters or fewer.');
      return;
    }
    void updateRecord(selectedStory.id, { admin_notes: notes || null }, 'Internal notes saved.');
  };

  const filteredStories = stories.filter((story) => {
    const search = searchTerm.trim().toLowerCase();

    const matchesSearch =
      story.name.toLowerCase().includes(search) ||
      story.country.toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === 'All' ||
      story.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const statistics = [
    {
      label: 'Total Stories',
      value: stories.length,
      icon: BookOpen,
    },
    {
      label: 'Pending Review',
      value: stories.filter(
        (story) => story.status === 'Pending'
      ).length,
      icon: Clock,
    },
    {
      label: 'Approved',
      value: stories.filter(
        (story) => story.status === 'Approved'
      ).length,
      icon: CheckCircle2,
    },
  ];

  const statusStyles: Record<StoryStatus, string> = {
  'Pending': 'bg-amber-100 text-amber-700',
  'Under Review': 'bg-amber-100 text-amber-700',
  'Contacted': 'bg-blue-100 text-blue-700',
  'Approved': 'bg-green-100 text-green-700',
  'Rejected': 'bg-red-100 text-red-700',
  'Withdrawn': 'bg-red-100 text-red-700',
  'Archived': 'bg-charcoal-900/10 text-charcoal-900/60',
  };

  return (
    <div aria-busy={isLoading}>

      {/* Page Heading */}
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl sm:text-4xl">Story Management</h2>
          <p className="mt-2 text-sm text-charcoal-900/60">
            Review and manage Foundation story submissions.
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
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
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
            aria-label="Search stories"
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(event.target.value)
            }
            placeholder="Search by name or country..."
            className="w-full border border-charcoal-900/15 bg-ivory-50 py-3 pl-12 pr-4 text-sm outline-none focus:border-earth-ochre"
          />
        </div>

        <select
          aria-label="Filter stories by status"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value)
          }
          className="border border-charcoal-900/15 bg-ivory-50 px-4 py-3 text-sm outline-none focus:border-earth-ochre"
        >
          <option value="All">All statuses</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
          <option value="Under Review">Under Review</option>
          <option value="Contacted">Contacted</option>
          <option value="Withdrawn">Withdrawn</option>
          <option value="Archived">Archived</option>
        </select>

      </div>

      {/* Story Submissions */}
      <div className="overflow-x-auto border border-charcoal-900/10 bg-ivory-50">

        <table className="w-full min-w-[650px] text-left text-sm">

          <thead className="border-b border-charcoal-900/10 bg-ivory-100">
            <tr>
              <th className="p-4 font-medium">Name</th>
              <th className="p-4 font-medium">Country</th>
              <th className="p-4 font-medium">Date</th>
              <th className="p-4 font-medium">Status</th>
              <th className="p-4 font-medium">Action</th>
            </tr>
          </thead>

          <tbody>
            {!isLoading && !loadError && filteredStories.map((story) => (
              <tr
                key={story.id}
                className="border-b border-charcoal-900/10"
              >
                <td className="p-4 font-medium">
                  {story.name}
                </td>

                <td className="p-4">
                  {story.country}
                </td>

                <td className="p-4">
                  {story.date}
                </td>

                <td className="p-4">
                  <span
                    className={`inline-block px-3 py-1 text-xs ${
                      statusStyles[story.status]
                    }`}
                  >
                    {story.status}
                  </span>
                </td>

                <td className="p-4">
                  <button
  type="button"
  onClick={() => openStory(story)}
  className="flex items-center gap-2 border border-charcoal-900/20 px-3 py-2 text-xs transition-colors hover:bg-charcoal-900 hover:text-ivory-100"
>
  <Eye className="h-4 w-4" />
  View
</button>
                </td>
              </tr>
            ))}

            {(isLoading || !!loadError || filteredStories.length === 0) && (
              <tr>
                <td
                  colSpan={5}
                  className="p-10 text-center text-charcoal-900/50"
                >
                  {isLoading
                    ? 'Loading stories...'
                    : loadError
                      ? 'Records could not be loaded.'
                      : stories.length === 0
                        ? 'No story submissions have been received yet.'
                        : 'No stories match your search.'}
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>


{/* Story Details Popup */}
{selectedStory && (
  <div
    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
    onClick={() => { if (!isSaving) setSelectedStory(null); }}
  >
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="story-details-title"
      className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto bg-ivory-50 p-6 shadow-2xl sm:p-10"
      onClick={(event) => event.stopPropagation()}
    >

      {/* Close Button */}
      <button
        type="button"
        aria-label="Close story details"
        disabled={isSaving}
        onClick={() => { if (!isSaving) setSelectedStory(null); }}
        className="absolute right-5 top-5 text-charcoal-900/50 hover:text-charcoal-900"
      >
        <X className="h-6 w-6" />
      </button>

      {/* Popup Header */}
      <div className="mb-8">
        <div className="mb-5 flex h-12 w-12 items-center justify-center bg-charcoal-900 text-ivory-100">
          <BookOpen className="h-6 w-6" />
        </div>

        <p className="mb-3 text-xs uppercase tracking-[0.2em] text-earth-ochre">
          Foundation Story Submission
        </p>

        <h2
          id="story-details-title"
          className="font-serif text-3xl"
        >
          {selectedStory.name}
        </h2>

        <p className="mt-2 text-sm text-charcoal-900/50">
          Submitted on {selectedStory.date}
        </p>
      </div>

      {/* Personal Information */}
      <div className="mb-8 grid grid-cols-1 gap-5 border-y border-charcoal-900/10 py-6 sm:grid-cols-2">

        <div>
          <p className="text-xs uppercase tracking-wider text-charcoal-900/50">
            Full Name
          </p>
          <p className="mt-2 text-sm font-medium">
            {selectedStory.name}
          </p>
        </div>

        <div>
          <p className="text-xs uppercase tracking-wider text-charcoal-900/50">
            Email Address
          </p>
          <p className="mt-2 break-all text-sm">
            {selectedStory.email}
          </p>
        </div>

        <div>
          <p className="text-xs uppercase tracking-wider text-charcoal-900/50">
            Country
          </p>
          <p className="mt-2 text-sm">
            {selectedStory.country}
          </p>
        </div>

        <div>
          <p className="text-xs uppercase tracking-wider text-charcoal-900/50">
            Review Status
          </p>
          <p className="mt-2 text-sm font-medium">
            {selectedStory.status}
          </p>
        </div>

      </div>

      {/* Submitted Story */}
      <div className="mb-8">
        <h3 className="mb-4 font-serif text-2xl">
          Their Story
        </h3>

        <div className="border border-charcoal-900/10 bg-ivory-100 p-5">
          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-charcoal-900/80">
            {selectedStory.story}
          </p>
        </div>
      </div>

      {/* Consent Information */}
      <div className="mb-8 border border-charcoal-900/10 p-5">
        <h3 className="mb-3 font-medium">
          Contact Consent
        </h3>

        <p
          className={`text-sm ${
            selectedStory.consent
              ? 'text-green-700'
              : 'text-red-700'
          }`}
        >
          {selectedStory.consent
            ? 'Contact consent provided.'
            : 'Contact consent not provided.'}
        </p>

        <p className="mt-3 text-xs leading-relaxed text-charcoal-900/60">
          Contact consent does not constitute permission
          to publish this story. Separate publication
          approval and applicable safeguarding checks
          are required.
        </p>
        <dl className="mt-4 space-y-2 border-t border-charcoal-900/10 pt-4 text-xs text-charcoal-900/70">
          <div><dt className="font-medium">Adult self-declaration</dt><dd>{selectedStory.adultConfirmed ? 'Declared 18 or older; not independently verified.' : 'Not confirmed.'}</dd></div>
          <div><dt className="font-medium">Contact acknowledgement</dt><dd>{selectedStory.consentDate} · {selectedStory.consentVersion}</dd></div>
          <div>
            <dt className="font-medium">Separate publication permission</dt>
            <dd>{selectedStory.publicationConsentAt && selectedStory.publicationConsentReference
              ? 'Permission reference recorded; verify scope and validity before any publication.'
              : 'No permission recorded. Do not publish.'}</dd>
          </div>
        </dl>
        {selectedStory.status === 'Withdrawn' && (
          <p role="status" className="mt-4 bg-red-50 p-3 text-sm text-red-800">
            This story has been withdrawn. Do not contact the storyteller or publish their story based on this submission. Review its retention separately.
          </p>
        )}
      </div>
{/* Story Review Actions */}
<div className="mb-8 border-t border-charcoal-900/10 pt-6">

  <h3 className="mb-3 font-serif text-2xl">
    Review Actions
  </h3>

  <p className="mb-5 text-sm leading-relaxed text-charcoal-900/60">
    Update the internal review status of this story.
    Approval does not authorise public publication.
  </p>

  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

    {/* Approve Story */}
    <button
      type="button"
      disabled={isSaving || selectedStory.status === 'Approved' || selectedStory.status === 'Withdrawn'}
      onClick={() =>
        updateStoryStatus(selectedStory.id, 'Approved')
      }
      className="flex items-center justify-center gap-2 bg-green-700 px-4 py-3 text-xs font-medium text-white transition-colors hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <CheckCircle2 className="h-4 w-4" />
      Approve for Review
    </button>

    {/* Mark as Pending */}
    <button
      type="button"
      disabled={isSaving || selectedStory.status === 'Pending' || selectedStory.status === 'Withdrawn'}
      onClick={() =>
        updateStoryStatus(selectedStory.id, 'Pending')
      }
      className="flex items-center justify-center gap-2 bg-amber-500 px-4 py-3 text-xs font-medium text-charcoal-900 transition-colors hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Clock className="h-4 w-4" />
      Mark as Pending
    </button>

    {/* Record a withdrawal */}
    <button
      type="button"
      disabled={isSaving || selectedStory.status === 'Withdrawn'}
      onClick={() => {
        if (window.confirm('Mark this story as withdrawn? Contact and publication should stop.')) {
          updateStoryStatus(selectedStory.id, 'Withdrawn');
        }
      }}
      className="flex items-center justify-center gap-2 border border-charcoal-900/20 px-4 py-3 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-50"
    >
      <X className="h-4 w-4" />
      Mark as Withdrawn
    </button>

    {/* Reject Story */}
    <button
      type="button"
      disabled={isSaving || selectedStory.status === 'Rejected' || selectedStory.status === 'Withdrawn'}
      onClick={() =>
        updateStoryStatus(selectedStory.id, 'Rejected')
      }
      className="flex items-center justify-center gap-2 bg-red-700 px-4 py-3 text-xs font-medium text-white transition-colors hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <X className="h-4 w-4" />
      Reject Story
    </button>

  </div>

  {/* Current Status */}
  <div
    role="status"
    className="mt-5 border border-charcoal-900/10 bg-ivory-100 p-4 text-sm"
  >
    Current review status:{' '}
    <span className="font-medium">
      {selectedStory.status}
    </span>
  </div>

</div>
      <div className="mb-8 border-t border-charcoal-900/10 pt-6">
        <h3 className="mb-3 font-serif text-2xl">Internal Notes</h3>
        <label htmlFor="story-admin-notes" className="mb-2 block text-sm text-charcoal-900/70">
          Private notes for authorised administrators. Avoid unnecessary personal details.
        </label>
        <textarea
          id="story-admin-notes"
          rows={4}
          maxLength={5000}
          value={notesDraft}
          disabled={isSaving || selectedStory.status === 'Withdrawn'}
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
          disabled={isSaving || notesDraft.trim() === selectedStory.adminNotes || selectedStory.status === 'Withdrawn'}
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
        onClick={() => { if (!isSaving) setSelectedStory(null); }}
        disabled={isSaving}
        className="w-full bg-charcoal-900 px-8 py-4 text-xs uppercase tracking-[0.2em] text-ivory-100"
      >
        Close Story
      </button>

    </div>
  </div>
)}
    </div>
  );
}
