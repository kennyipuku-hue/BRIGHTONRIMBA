import { useState } from 'react';
import {
  Search,
  Mic,
  CheckCircle2,
  FileText,
  Star,
  Plus,
  Eye,
    Pencil,
  X,
  CalendarDays,
  Clock,
  User,
  Youtube,
  Video,
  Headphones,
  Image,
  Trash2,
Globe,
StarOff
} from 'lucide-react';

type EpisodeStatus = 'Draft' | 'Published';

interface PodcastEpisode {
  id: number;
  episodeNumber: number;
  title: string;
  description: string;
  guest: string;
  topic: string;
  duration: string;
  date: string;
  thumbnailUrl: string;
  youtubeUrl: string;
  videoUrl: string;
  audioUrl: string;
  transcript: string;
  showNotes: string;
  status: EpisodeStatus;
  featured: boolean;
}

const sampleEpisodes: PodcastEpisode[] = [
  {
    id: 1,
    episodeNumber: 1,
    title: 'Finding Hope After Loss',
    description:
      'A fictional conversation about resilience, hope and rebuilding your life after difficult circumstances.',
    guest: 'Alex Example',
    topic: 'Resilience',
    duration: '42 min',
    date: '2026-12-10',
    thumbnailUrl: '',
    youtubeUrl: '',
    videoUrl: '',
    audioUrl: '',
    transcript: 'Demonstration transcript for episode one.',
    showNotes: 'Discussion about hope and resilience.',
    status: 'Published',
    featured: true,
  },
  {
    id: 2,
    episodeNumber: 2,
    title: 'Beyond Your Circumstances',
    description:
      'A fictional discussion about personal growth and overcoming limitations.',
    guest: 'Jordan Example',
    topic: 'Personal Growth',
    duration: '38 min',
    date: '2026-12-15',
    thumbnailUrl: '',
    youtubeUrl: '',
    videoUrl: '',
    audioUrl: '',
    transcript: 'Demonstration transcript for episode two.',
    showNotes: 'Discussion about growth and perseverance.',
    status: 'Published',
    featured: false,
  },
  {
    id: 3,
    episodeNumber: 3,
    title: 'The Power of Mentorship',
    description:
      'A fictional conversation about education, mentorship and creating opportunities.',
    guest: 'Taylor Example',
    topic: 'Education',
    duration: '45 min',
    date: '2026-12-18',
    thumbnailUrl: '',
    youtubeUrl: '',
    videoUrl: '',
    audioUrl: '',
    transcript: '',
    showNotes: '',
    status: 'Draft',
    featured: false,
  },
];

export default function EpisodeManagement() {
  const [episodes, setEpisodes] =
  useState<PodcastEpisode[]>(sampleEpisodes);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedEpisode, setSelectedEpisode] =
  useState<PodcastEpisode | null>(null);
  const [isAddEpisodeOpen, setIsAddEpisodeOpen] =
  useState(false);

const [formError, setFormError] = useState('');
const [editingEpisode, setEditingEpisode] =
  useState<PodcastEpisode | null>(null);

const openAddEpisode = () => {
  setEditingEpisode(null);
  setFormError('');
  setIsAddEpisodeOpen(true);
};

const openEditEpisode = (
  episode: PodcastEpisode
) => {
  setEditingEpisode(episode);
  setSelectedEpisode(null);
  setFormError('');
  setIsAddEpisodeOpen(true);
};

const closeAddEpisode = () => {
  setFormError('');
  setEditingEpisode(null);
  setIsAddEpisodeOpen(false);
};
const handleAddEpisode = (
  event: React.FormEvent<HTMLFormElement>
) => {
  event.preventDefault();

  const formData = new FormData(event.currentTarget);

  const getValue = (name: string) =>
    String(formData.get(name) || '').trim();

  const title = getValue('title');
  const description = getValue('description');
  const topic = getValue('topic');

  const episodeNumber = Number(
    getValue('episodeNumber')
  );

  if (!title || !description || !topic) {
    setFormError(
      'Please complete all required fields.'
    );
    return;
  }

  if (
    !Number.isSafeInteger(episodeNumber) ||
    episodeNumber < 1
  ) {
    setFormError(
      'Please enter a valid episode number.'
    );
    return;
  }

  if (
    episodes.some(
      (episode) =>
        episode.episodeNumber === episodeNumber &&
        episode.id !== editingEpisode?.id
    )
  ) {
    setFormError(
      'An episode with this number already exists.'
    );
    return;
  }

  const mediaFields = [
    'thumbnailUrl',
    'youtubeUrl',
    'videoUrl',
    'audioUrl',
  ];

  for (const field of mediaFields) {
    const value = getValue(field);

    if (value) {
      try {
        const url = new URL(value);

        if (url.protocol !== 'https:') {
          throw new Error('Invalid protocol');
        }
      } catch {
        setFormError(
          'Media links must be valid HTTPS URLs.'
        );
        return;
      }
    }
  }

  const updatedEpisode: PodcastEpisode = {
    id: editingEpisode?.id ?? Date.now(),
    episodeNumber,
    title,
    description,
    guest: getValue('guest'),
    topic,
    duration: getValue('duration'),
    date: getValue('date'),
    thumbnailUrl: getValue('thumbnailUrl'),
    youtubeUrl: getValue('youtubeUrl'),
    videoUrl: getValue('videoUrl'),
    audioUrl: getValue('audioUrl'),
    transcript: getValue('transcript'),
    showNotes: getValue('showNotes'),
    status: editingEpisode?.status ?? 'Draft',
    featured: editingEpisode?.featured ?? false,
  };

  if (editingEpisode) {
    setEpisodes((previousEpisodes) =>
      previousEpisodes.map((episode) =>
        episode.id === editingEpisode.id
          ? updatedEpisode
          : episode
      )
    );
  } else {
    setEpisodes((previousEpisodes) => [
      updatedEpisode,
      ...previousEpisodes,
    ]);
  }

  setSearchTerm('');
  setStatusFilter('All');
  closeAddEpisode();
};
const updateEpisodeStatus = (
  episodeId: number,
  newStatus: EpisodeStatus
) => {
  setEpisodes((previousEpisodes) =>
    previousEpisodes.map((episode) =>
      episode.id === episodeId
        ? { ...episode, status: newStatus }
        : episode
    )
  );

  setSelectedEpisode((previousEpisode) =>
    previousEpisode && previousEpisode.id === episodeId
      ? { ...previousEpisode, status: newStatus }
      : previousEpisode
  );
};

const toggleFeaturedEpisode = (episodeId: number) => {
  setEpisodes((previousEpisodes) =>
    previousEpisodes.map((episode) =>
      episode.id === episodeId
        ? { ...episode, featured: !episode.featured }
        : episode
    )
  );

  setSelectedEpisode((previousEpisode) =>
    previousEpisode && previousEpisode.id === episodeId
      ? {
          ...previousEpisode,
          featured: !previousEpisode.featured
        }
      : previousEpisode
  );
};

const deleteEpisode = (episodeId: number) => {
  const episodeToDelete = episodes.find(
    (episode) => episode.id === episodeId
  );

  if (!episodeToDelete) return;

  const confirmed = window.confirm(
    `Are you sure you want to delete "${episodeToDelete.title}"? This action cannot be undone.`
  );

  if (!confirmed) return;

  setEpisodes((previousEpisodes) =>
    previousEpisodes.filter(
      (episode) => episode.id !== episodeId
    )
  );

  setSelectedEpisode((previousEpisode) =>
    previousEpisode?.id === episodeId
      ? null
      : previousEpisode
  );
};

  const filteredEpisodes = episodes.filter((episode) => {
    const search = searchTerm.trim().toLowerCase();

    const matchesSearch =
      episode.title.toLowerCase().includes(search) ||
      episode.guest.toLowerCase().includes(search) ||
      episode.topic.toLowerCase().includes(search) ||
      episode.description.toLowerCase().includes(search) ||
      String(episode.episodeNumber).includes(search);

    const matchesStatus =
      statusFilter === 'All' ||
      episode.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const statistics = [
    {
      label: 'Total Episodes',
      value: episodes.length,
      icon: Mic,
    },
    {
      label: 'Published',
      value: episodes.filter(
        (episode) => episode.status === 'Published'
      ).length,
      icon: CheckCircle2,
    },
    {
      label: 'Drafts',
      value: episodes.filter(
        (episode) => episode.status === 'Draft'
      ).length,
      icon: FileText,
    },
    {
      label: 'Featured',
      value: episodes.filter(
        (episode) => episode.featured
      ).length,
      icon: Star,
    },
  ];

  return (
    <div>

     {/* Page Heading */}
<div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

  <div>
    <h2 className="font-serif text-3xl sm:text-4xl">
      Episode Management
    </h2>

    <p className="mt-2 text-sm text-charcoal-900/60">
      Manage The Orphan's Masterclass podcast.
    </p>
  </div>

  <button
    type="button"
    onClick={openAddEpisode}
    className="flex items-center justify-center gap-2 bg-charcoal-900 px-6 py-3 text-xs uppercase tracking-wider text-ivory-100 transition-colors hover:bg-charcoal-900/80"
  >
    <Plus className="h-4 w-4" />
    Add Episode
  </button>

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
            aria-label="Search episodes"
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(event.target.value)
            }
            placeholder="Search by title, guest or topic..."
            className="w-full border border-charcoal-900/15 bg-ivory-50 py-3 pl-12 pr-4 text-sm outline-none focus:border-earth-ochre"
          />

        </div>

        <select
          aria-label="Filter episodes by status"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value)
          }
          className="border border-charcoal-900/15 bg-ivory-50 px-4 py-3 text-sm outline-none focus:border-earth-ochre"
        >
          <option value="All">All statuses</option>
          <option value="Published">Published</option>
          <option value="Draft">Draft</option>
        </select>

      </div>

      {/* Episode Cards */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

        {filteredEpisodes.map((episode) => (
          <div
            key={episode.id}
            className="flex flex-col border border-charcoal-900/10 bg-ivory-50"
          >

            {/* Episode Thumbnail */}
            <div className="relative flex aspect-video items-center justify-center overflow-hidden bg-charcoal-900">

              {episode.thumbnailUrl ? (
                <img
                  src={episode.thumbnailUrl}
                  alt={episode.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-3 text-ivory-100">

                  <Mic className="h-12 w-12 text-earth-ochre" />

                  <p className="text-xs uppercase tracking-[0.2em]">
                    The Orphan's Masterclass
                  </p>

                </div>
              )}

              <span className="absolute left-4 top-4 bg-black/60 px-3 py-1 text-xs text-white">
                Episode {episode.episodeNumber}
              </span>

              {episode.featured && (
                <span className="absolute right-4 top-4 flex items-center gap-1 bg-earth-ochre px-3 py-1 text-xs text-charcoal-900">
                  <Star className="h-3 w-3" />
                  Featured
                </span>
              )}

              <span className="absolute bottom-4 right-4 bg-black/60 px-3 py-1 text-xs text-white">
                {episode.duration}
              </span>

            </div>

            {/* Episode Information */}
            <div className="flex flex-1 flex-col p-5">

              <div className="mb-3 flex flex-wrap items-center gap-2">

                <span
                  className={`px-3 py-1 text-xs ${
                    episode.status === 'Published'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-amber-100 text-amber-700'
                  }`}
                >
                  {episode.status}
                </span>

                <span className="bg-ivory-200 px-3 py-1 text-xs text-charcoal-900/70">
                  {episode.topic}
                </span>

              </div>

              <h3 className="mb-2 font-serif text-2xl">
                {episode.title}
              </h3>

              <p className="mb-2 text-sm text-charcoal-900/60">
                Guest: {episode.guest}
              </p>

              <p className="mb-4 text-xs text-charcoal-900/50">
                {episode.date}
              </p>

              <p className="mb-6 text-sm leading-relaxed text-charcoal-900/70">
                {episode.description}
              </p>

              {/* Episode Actions */}
              <div className="mt-auto flex gap-3 border-t border-charcoal-900/10 pt-4">

  <button
    type="button"
    onClick={() => setSelectedEpisode(episode)}
    className="flex flex-1 items-center justify-center gap-2 border border-charcoal-900/20 px-4 py-3 text-xs transition-colors hover:bg-charcoal-900 hover:text-ivory-100"
  >
    <Eye className="h-4 w-4" />
    View
  </button>

  <button
    type="button"
    onClick={() => openEditEpisode(episode)}
    className="flex flex-1 items-center justify-center gap-2 bg-charcoal-900 px-4 py-3 text-xs text-ivory-100 transition-colors hover:bg-charcoal-900/80"
  >
    <Pencil className="h-4 w-4" />
    Edit
  </button>
              </div>

            </div>

          </div>
        ))}

      </div>

      {/* Empty State */}
      {filteredEpisodes.length === 0 && (
        <div className="border border-charcoal-900/10 bg-ivory-50 p-12 text-center">

          <Mic className="mx-auto mb-4 h-10 w-10 text-charcoal-900/30" />

          <h3 className="font-serif text-xl">
            No episodes found
          </h3>

          <p className="mt-2 text-sm text-charcoal-900/50">
            Try changing your search or status filter.
          </p>

        </div>
      )}

      <p className="mt-4 text-xs text-charcoal-900/50">
        Demonstration episodes only. No actual podcast
        content or media services are connected.
      </p>
      {/* Add Episode Popup */}
{isAddEpisodeOpen && (
  <div
    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
    onClick={closeAddEpisode}
  >
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-episode-title"
      className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto bg-ivory-50 p-6 shadow-2xl sm:p-10"
      onClick={(event) => event.stopPropagation()}
    >

      {/* Close Button */}
      <button
        type="button"
        aria-label="Close add episode form"
        onClick={closeAddEpisode}
        className="absolute right-5 top-5 text-charcoal-900/50 hover:text-charcoal-900"
      >
        <X className="h-6 w-6" />
      </button>

      {/* Form Header */}
      <div className="mb-8">

        <div className="mb-5 flex h-12 w-12 items-center justify-center bg-charcoal-900 text-ivory-100">
          <Mic className="h-6 w-6" />
        </div>

        <p className="mb-3 text-xs uppercase tracking-[0.2em] text-earth-ochre">
          The Orphan's Masterclass
        </p>

        <h2
  id="add-episode-title"
  className="font-serif text-3xl sm:text-4xl"
>
  {editingEpisode ? 'Edit Episode' : 'Add New Episode'}
</h2>

        <p className="mt-3 text-sm text-charcoal-900/60">
  {editingEpisode
    ? 'Update the information and content of this episode.'
    : 'Create a new podcast episode and save it as a draft.'}
</p>

      </div>

      <form
        onSubmit={handleAddEpisode}
        className="space-y-8"
      >

        {/* Basic Episode Information */}
        <section>

          <h3 className="mb-5 border-b border-charcoal-900/10 pb-3 font-serif text-2xl">
            Episode Information
          </h3>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

            <label className="block text-sm">
              Episode Number *

              <input
                type="number"
                name="episodeNumber"
                min="1"
                step="1"
                required
                defaultValue={
  editingEpisode?.episodeNumber ??
  (
    Math.max(
      0,
      ...episodes.map(
        (episode) => episode.episodeNumber
      )
    ) + 1
  )
}
                className="mt-2 w-full border border-charcoal-900/15 bg-white p-3 outline-none focus:border-earth-ochre"
              />
            </label>

            <label className="block text-sm">
              Episode Date

              <input
                type="date"
                name="date"
                defaultValue={editingEpisode?.date ?? ''}
                className="mt-2 w-full border border-charcoal-900/15 bg-white p-3 outline-none focus:border-earth-ochre"
              />
            </label>

            <label className="block text-sm sm:col-span-2">
              Episode Title *

              <input
                type="text"
                name="title"
                defaultValue={editingEpisode?.title ?? ''}
                required
                maxLength={200}
                placeholder="Enter episode title"
                className="mt-2 w-full border border-charcoal-900/15 bg-white p-3 outline-none focus:border-earth-ochre"
              />
            </label>

            <label className="block text-sm">
              Guest Name

              <input
                type="text"
                name="guest"
                placeholder="Enter guest name"
                defaultValue={editingEpisode?.guest ?? ''}
                className="mt-2 w-full border border-charcoal-900/15 bg-white p-3 outline-none focus:border-earth-ochre"
              />
            </label>

            <label className="block text-sm">
              Topic *

              <input
                type="text"
                name="topic"
                defaultValue={editingEpisode?.topic ?? ''}
                required
                placeholder="e.g. Resilience"
                className="mt-2 w-full border border-charcoal-900/15 bg-white p-3 outline-none focus:border-earth-ochre"
              />
            </label>

            <label className="block text-sm">
              Duration

              <input
                type="text"
                name="duration"
                defaultValue={editingEpisode?.duration ?? ''}
                placeholder="e.g. 45 min"
                className="mt-2 w-full border border-charcoal-900/15 bg-white p-3 outline-none focus:border-earth-ochre"
              />
            </label>

            <label className="block text-sm sm:col-span-2">
              Episode Description *

              <textarea
                name="description"
                defaultValue={editingEpisode?.description ?? ''}
                required
                rows={5}
                maxLength={5000}
                placeholder="Describe what this episode is about..."
                className="mt-2 w-full resize-y border border-charcoal-900/15 bg-white p-3 outline-none focus:border-earth-ochre"
              />
            </label>

          </div>

        </section>

        {/* Media Information */}
        <section>

          <h3 className="mb-5 border-b border-charcoal-900/10 pb-3 font-serif text-2xl">
            Media Information
          </h3>

          <div className="space-y-5">

            {[
              {
                name: 'thumbnailUrl',
                label: 'Episode Thumbnail URL',
                icon: Image,
              },
              {
                name: 'youtubeUrl',
                label: 'YouTube Video URL',
                icon: Youtube,
              },
              {
                name: 'videoUrl',
                label: 'Independent Video URL',
                icon: Video,
              },
              {
                name: 'audioUrl',
                label: 'Podcast Audio URL',
                icon: Headphones,
              },
            ].map(({ name, label, icon: Icon }) => (
              <label
                key={name}
                className="block text-sm"
              >

                <span className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-earth-ochre" />
                  {label}
                </span>

                <input
  type="url"
  name={name}
  defaultValue={
    editingEpisode?.[
      name as
        | 'thumbnailUrl'
        | 'youtubeUrl'
        | 'videoUrl'
        | 'audioUrl'
    ] ?? ''
  }
  placeholder="https://..."
                  className="mt-2 w-full border border-charcoal-900/15 bg-white p-3 outline-none focus:border-earth-ochre"
                />

              </label>
            ))}

          </div>

          <p className="mt-4 text-xs text-charcoal-900/50">
            Media links are optional during draft
            creation. File uploads are not connected.
          </p>

        </section>

        {/* Episode Content */}
        <section>

          <h3 className="mb-5 border-b border-charcoal-900/10 pb-3 font-serif text-2xl">
            Episode Content
          </h3>

          <div className="space-y-5">

            <label className="block text-sm">
              Episode Transcript

              <textarea
                name="transcript"
                rows={8}
                placeholder="Paste the episode transcript here..."
                defaultValue={editingEpisode?.transcript ?? ''}
                className="mt-2 w-full resize-y border border-charcoal-900/15 bg-white p-3 outline-none focus:border-earth-ochre"
              />
            </label>

            <label className="block text-sm">
              Show Notes

              <textarea
                name="showNotes"
                defaultValue={editingEpisode?.showNotes ?? ''}
                rows={5}
                placeholder="Add key discussion points and resources..."
                className="mt-2 w-full resize-y border border-charcoal-900/15 bg-white p-3 outline-none focus:border-earth-ochre"
              />
            </label>

          </div>

        </section>

        {/* Episode Status Information */}
<div className="border border-charcoal-900/10 bg-ivory-100 p-4">

  <div className="flex items-center gap-2 text-sm font-medium">
    <FileText className="h-5 w-5 text-earth-ochre" />

    {editingEpisode
      ? `Current Status: ${editingEpisode.status}`
      : 'Save as Draft'}
  </div>

  <p className="mt-2 text-xs leading-relaxed text-charcoal-900/60">
    {editingEpisode
      ? 'Editing this episode will preserve its existing publication and featured status.'
      : 'New episodes are created as drafts. Publication will be managed separately.'}
  </p>

</div>
        {/* Validation Error */}
        {formError && (
          <div
            role="alert"
            className="border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {formError}
          </div>
        )}

        {/* Development Notice */}
        <p className="text-xs text-charcoal-900/50">
          Development testing only. Please use fictional
          information. Episodes are not permanently stored
          or published to the public website.
        </p>

        {/* Form Actions */}
        <div className="flex flex-col gap-3 border-t border-charcoal-900/10 pt-6 sm:flex-row">

          <button
            type="button"
            onClick={closeAddEpisode}
            className="flex-1 border border-charcoal-900/20 px-6 py-4 text-xs uppercase tracking-wider"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="flex flex-1 items-center justify-center gap-2 bg-charcoal-900 px-6 py-4 text-xs uppercase tracking-wider text-ivory-100"
          >
            {editingEpisode ? (
  <CheckCircle2 className="h-4 w-4" />
) : (
  <Plus className="h-4 w-4" />
)}

{editingEpisode ? 'Save Changes' : 'Save Draft'}
          </button>

        </div>

      </form>

    </div>
  </div>
)}
{/* Episode Details Popup */}
{selectedEpisode && (
  <div
    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
    onClick={() => setSelectedEpisode(null)}
  >
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="episode-details-title"
      className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto bg-ivory-50 p-6 shadow-2xl sm:p-10"
      onClick={(event) => event.stopPropagation()}
    >

{/* Manage Episode */}
<div className="mt-8 border-t border-charcoal-900/10 pt-6">

  <h3 className="font-serif text-2xl">
    Manage Episode
  </h3>

  <p className="mt-2 text-sm text-charcoal-900/60">
    Manage the publication and visibility of this episode.
  </p>

  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">

    <button
      type="button"
      disabled={selectedEpisode.status === 'Published'}
      onClick={() =>
        updateEpisodeStatus(selectedEpisode.id, 'Published')
      }
      className="flex items-center justify-center gap-2 border border-green-700/20 bg-green-50 px-4 py-3 text-xs font-medium text-green-700 transition-colors hover:bg-green-100 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Globe className="h-4 w-4" />
      Publish Episode
    </button>

    <button
      type="button"
      disabled={selectedEpisode.status === 'Draft'}
      onClick={() =>
        updateEpisodeStatus(selectedEpisode.id, 'Draft')
      }
      className="flex items-center justify-center gap-2 border border-amber-700/20 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-700 transition-colors hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <FileText className="h-4 w-4" />
      Unpublish Episode
    </button>
<button
  type="button"
  onClick={() =>
    toggleFeaturedEpisode(selectedEpisode.id)
  }
  className="flex items-center justify-center gap-2 border border-earth-ochre/30 bg-earth-ochre/10 px-4 py-3 text-xs font-medium text-earth-ochre transition-colors hover:bg-earth-ochre/20"
>
  {selectedEpisode.featured ? (
    <StarOff className="h-4 w-4" />
  ) : (
    <Star className="h-4 w-4" />
  )}

  {selectedEpisode.featured
    ? 'Remove from Featured'
    : 'Mark as Featured'}
</button>
<button
  type="button"
  onClick={() =>
    deleteEpisode(selectedEpisode.id)
  }
  className="flex items-center justify-center gap-2 border border-red-700/20 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 transition-colors hover:bg-red-100"
>
  <Trash2 className="h-4 w-4" />
  Delete Episode
</button>
  </div>

</div>

      {/* Close Button */}
      <button
        type="button"
        aria-label="Close episode details"
        onClick={() => setSelectedEpisode(null)}
        className="absolute right-5 top-5 text-charcoal-900/50 hover:text-charcoal-900"
      >
        <X className="h-6 w-6" />
      </button>

      {/* Episode Header */}
      <div className="mb-8">

        <div className="mb-5 flex h-12 w-12 items-center justify-center bg-charcoal-900 text-ivory-100">
          <Mic className="h-6 w-6" />
        </div>

        <p className="mb-3 text-xs uppercase tracking-[0.2em] text-earth-ochre">
          The Orphan's Masterclass — Episode{' '}
          {selectedEpisode.episodeNumber}
        </p>

        <h2
          id="episode-details-title"
          className="font-serif text-3xl sm:text-4xl"
        >
          {selectedEpisode.title}
        </h2>

        <div className="mt-4 flex flex-wrap items-center gap-2">

          <span
            className={`px-3 py-1 text-xs ${
              selectedEpisode.status === 'Published'
                ? 'bg-green-100 text-green-700'
                : 'bg-amber-100 text-amber-700'
            }`}
          >
            {selectedEpisode.status}
          </span>

          <span className="bg-ivory-200 px-3 py-1 text-xs">
            {selectedEpisode.topic}
          </span>

          {selectedEpisode.featured && (
            <span className="flex items-center gap-1 bg-earth-ochre px-3 py-1 text-xs text-charcoal-900">
              <Star className="h-3 w-3" />
              Featured
            </span>
          )}

        </div>

      </div>

      {/* Episode Thumbnail */}
      <div className="mb-8 flex aspect-video items-center justify-center overflow-hidden bg-charcoal-900">

        {selectedEpisode.thumbnailUrl ? (
          <img
            src={selectedEpisode.thumbnailUrl}
            alt={selectedEpisode.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center gap-4 text-ivory-100">

            <Mic className="h-16 w-16 text-earth-ochre" />

            <p className="text-center text-xs uppercase tracking-[0.2em]">
              The Orphan's Masterclass
            </p>

          </div>
        )}

      </div>

      {/* Episode Summary */}
      <div className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-3">

        <div className="border border-charcoal-900/10 bg-ivory-100 p-4">

          <User className="mb-3 h-5 w-5 text-earth-ochre" />

          <p className="text-xs text-charcoal-900/50">
            Guest
          </p>

          <p className="mt-2 text-sm font-medium">
            {selectedEpisode.guest || 'Not provided'}
          </p>

        </div>

        <div className="border border-charcoal-900/10 bg-ivory-100 p-4">

          <CalendarDays className="mb-3 h-5 w-5 text-earth-ochre" />

          <p className="text-xs text-charcoal-900/50">
            Episode Date
          </p>

          <p className="mt-2 text-sm font-medium">
            {selectedEpisode.date || 'Not provided'}
          </p>

        </div>

        <div className="border border-charcoal-900/10 bg-ivory-100 p-4">

          <Clock className="mb-3 h-5 w-5 text-earth-ochre" />

          <p className="text-xs text-charcoal-900/50">
            Duration
          </p>

          <p className="mt-2 text-sm font-medium">
            {selectedEpisode.duration || 'Not provided'}
          </p>

        </div>

      </div>

      {/* Episode Description */}
      <div className="mb-8">

        <h3 className="mb-4 font-serif text-2xl">
          Episode Description
        </h3>

        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-charcoal-900/80">
          {selectedEpisode.description ||
            'No description has been added.'}
        </p>

      </div>

      {/* Media Information */}
      <div className="mb-8">

        <h3 className="mb-4 font-serif text-2xl">
          Media Information
        </h3>

        <div className="space-y-3">

          {[
            {
              label: 'YouTube Video',
              value: selectedEpisode.youtubeUrl,
              icon: Youtube,
            },
            {
              label: 'Independent Video Hosting',
              value: selectedEpisode.videoUrl,
              icon: Video,
            },
            {
              label: 'Podcast Audio',
              value: selectedEpisode.audioUrl,
              icon: Headphones,
            },
            {
              label: 'Episode Thumbnail',
              value: selectedEpisode.thumbnailUrl,
              icon: Image,
            },
          ].map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="flex items-start gap-4 border border-charcoal-900/10 bg-ivory-100 p-4"
            >

              <Icon className="mt-1 h-5 w-5 shrink-0 text-earth-ochre" />

              <div className="min-w-0 flex-1">

                <p className="text-sm font-medium">
                  {label}
                </p>

                <p className="mt-2 break-all text-xs text-charcoal-900/60">
                  {value || 'Not configured'}
                </p>

              </div>

            </div>
          ))}

        </div>

      </div>

      {/* Episode Transcript */}
      <div className="mb-8">

        <h3 className="mb-4 font-serif text-2xl">
          Episode Transcript
        </h3>

        <div className="max-h-64 overflow-y-auto border border-charcoal-900/10 bg-ivory-100 p-5">

          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-charcoal-900/80">
            {selectedEpisode.transcript ||
              'No transcript has been added yet.'}
          </p>

        </div>

      </div>

      {/* Episode Show Notes */}
      <div className="mb-8">

        <h3 className="mb-4 font-serif text-2xl">
          Show Notes
        </h3>

        <div className="border border-charcoal-900/10 bg-ivory-100 p-5">

          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-charcoal-900/80">
            {selectedEpisode.showNotes ||
              'No show notes have been added yet.'}
          </p>

        </div>

      </div>

      {/* Development Notice */}
      <p className="mb-6 text-xs text-charcoal-900/50">
        Fictional demonstration episode. No actual
        podcast content or media services are connected.
      </p>

      {/* Close Action */}
      <button
        type="button"
        onClick={() => setSelectedEpisode(null)}
        className="w-full bg-charcoal-900 px-8 py-4 text-xs uppercase tracking-[0.2em] text-ivory-100"
      >
        Close Episode
      </button>

    </div>
  </div>
)}
    </div>
  );
}