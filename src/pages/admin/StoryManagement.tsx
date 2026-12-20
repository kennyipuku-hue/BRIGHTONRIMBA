import { useState } from 'react';
import {
  Search,
  BookOpen,
  Clock,
  CheckCircle2,
  Eye,
  X,
} from 'lucide-react';

type StoryStatus = 'Pending' | 'Approved' | 'Rejected';

interface StorySubmission {
  id: number;
  name: string;
  email: string;
  country: string;
  story: string;
  date: string;
  status: StoryStatus;
  consent: boolean;
}

const sampleStories: StorySubmission[] = [
  {
    id: 1,
    name: 'Alex Example',
    email: 'alex@example.com',
    country: 'South Africa',
    story: 'This is a fictional story about overcoming challenges and pursuing education.',
    date: '2026-12-15',
    status: 'Pending',
    consent: true,
  },
  {
    id: 2,
    name: 'Jordan Example',
    email: 'jordan@example.com',
    country: 'Zimbabwe',
    story: 'This is a fictional story about resilience, mentorship and personal growth.',
    date: '2026-12-16',
    status: 'Approved',
    consent: true,
  },
  {
    id: 3,
    name: 'Taylor Example',
    email: 'taylor@example.com',
    country: 'Kenya',
    story: 'This is a fictional story about finding hope through community support.',
    date: '2026-12-17',
    status: 'Pending',
    consent: true,
  },
];

export default function StoryManagement() {
  const [stories, setStories] =
  useState<StorySubmission[]>(sampleStories);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedStory, setSelectedStory] =
  useState<StorySubmission | null>(null);
  const updateStoryStatus = (
  storyId: number,
  newStatus: StoryStatus
) => {
  setStories((previousStories) =>
    previousStories.map((story) =>
      story.id === storyId
        ? { ...story, status: newStatus }
        : story
    )
  );

  setSelectedStory((previousStory) =>
    previousStory && previousStory.id === storyId
      ? { ...previousStory, status: newStatus }
      : previousStory
  );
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

  return (
    <div>

      {/* Page Heading */}
      <div className="mb-8">
        <h2 className="font-serif text-3xl sm:text-4xl">
          Story Management
        </h2>

        <p className="mt-2 text-sm text-charcoal-900/60">
          Review and manage Foundation story submissions.
        </p>
      </div>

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
            {filteredStories.map((story) => (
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
                      story.status === 'Approved'
                        ? 'bg-green-100 text-green-700'
                        : story.status === 'Rejected'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {story.status}
                  </span>
                </td>

                <td className="p-4">
                  <button
  type="button"
  onClick={() => setSelectedStory(story)}
  className="flex items-center gap-2 border border-charcoal-900/20 px-3 py-2 text-xs transition-colors hover:bg-charcoal-900 hover:text-ivory-100"
>
  <Eye className="h-4 w-4" />
  View
</button>
                </td>
              </tr>
            ))}

            {filteredStories.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="p-10 text-center text-charcoal-900/50"
                >
                  No stories match your search.
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>

      <p className="mt-4 text-xs text-charcoal-900/50">
        Demonstration records only. No real submissions
        are connected.
      </p>
{/* Story Details Popup */}
{selectedStory && (
  <div
    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
    onClick={() => setSelectedStory(null)}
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
        onClick={() => setSelectedStory(null)}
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

  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

    {/* Approve Story */}
    <button
      type="button"
      disabled={selectedStory.status === 'Approved'}
      onClick={() =>
        updateStoryStatus(selectedStory.id, 'Approved')
      }
      className="flex items-center justify-center gap-2 bg-green-700 px-4 py-3 text-xs font-medium text-white transition-colors hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <CheckCircle2 className="h-4 w-4" />
      Approve Story
    </button>

    {/* Mark as Pending */}
    <button
      type="button"
      disabled={selectedStory.status === 'Pending'}
      onClick={() =>
        updateStoryStatus(selectedStory.id, 'Pending')
      }
      className="flex items-center justify-center gap-2 bg-amber-500 px-4 py-3 text-xs font-medium text-charcoal-900 transition-colors hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Clock className="h-4 w-4" />
      Mark as Pending
    </button>

    {/* Reject Story */}
    <button
      type="button"
      disabled={selectedStory.status === 'Rejected'}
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
      {/* Development Notice */}
      <p className="mb-6 text-xs text-charcoal-900/50">
        Fictional demonstration record. No real personal
        information is connected.
      </p>

      {/* Close Action */}
      <button
        type="button"
        onClick={() => setSelectedStory(null)}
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