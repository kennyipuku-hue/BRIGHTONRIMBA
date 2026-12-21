import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import {
  Search,
  CalendarDays,
  Clock,
  CheckCircle2,
  CalendarCheck,
  Eye,
  X,
  MapPin,
  Users,
  RefreshCw,
} from 'lucide-react';

type BookingStatus =
  | 'Pending'
  | 'Under Review'
  | 'Contacted'
  | 'Confirmed'
  | 'Declined'
  | 'Completed'
  | 'Cancelled'
  | 'Archived';

type ActionStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';

type DatabaseStatus =
  | 'new'
  | 'pending'
  | 'under_review'
  | 'contacted'
  | 'confirmed'
  | 'declined'
  | 'completed'
  | 'cancelled'
  | 'archived';

const statusLabels: Record<DatabaseStatus, BookingStatus> = {
  new: 'Pending',
  pending: 'Pending',
  under_review: 'Under Review',
  contacted: 'Contacted',
  confirmed: 'Confirmed',
  declined: 'Declined',
  completed: 'Completed',
  cancelled: 'Cancelled',
  archived: 'Archived',
};

const actionStatuses: Record<ActionStatus, DatabaseStatus> = {
  Pending: 'pending',
  Confirmed: 'confirmed',
  Completed: 'completed',
  Cancelled: 'cancelled',
};

interface BookingRow {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  organization: string | null;
  event_name: string | null;
  service_type: string | null;
  event_type: string | null;
  event_date: string | null;
  event_location: string | null;
  audience_size: string | null;
  budget: string | null;
  message: string | null;
  created_at: string;
  status: DatabaseStatus;
  admin_notes: string | null;
}

interface BookingRequest {
  id: string;
  name: string;
  email: string;
  phone: string;
  organisation: string;
  eventName: string;
  eventType: string;
  eventDate: string;
  location: string;
  audienceSize: string;
  budget: string;
  message: string;
  submittedDate: string;
  status: BookingStatus;
  adminNotes: string;
}

const BOOKING_COLUMNS =
  'id,full_name,email,phone,organization,event_name,service_type,event_type,event_date,event_location,audience_size,budget,message,created_at,status,admin_notes';

function mapBooking(row: BookingRow): BookingRequest {
  return {
    id: row.id,
    name: row.full_name,
    email: row.email,
    phone: row.phone ?? '',
    organisation: row.organization || 'Not provided',
    eventName: row.event_name || row.event_type || row.service_type || 'Booking request',
    eventType: row.event_type || row.service_type || 'Not specified',
    eventDate: row.event_date || 'Not scheduled',
    location: row.event_location || 'Not provided',
    audienceSize: row.audience_size || 'Not provided',
    budget: row.budget || 'Not provided',
    message: row.message || 'No additional requirements provided.',
    submittedDate: new Date(row.created_at).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'Africa/Johannesburg',
    }),
    status: statusLabels[row.status],
    adminNotes: row.admin_notes ?? '',
  };
}

export default function BookingManagement() {
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedBooking, setSelectedBooking] = useState<BookingRequest | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveMessage, setSaveMessage] = useState('');
  const [notesDraft, setNotesDraft] = useState('');
  const savingRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    const loadBookings = async () => {
      setIsLoading(true);
      setLoadError('');

      try {
        const rows: BookingRow[] = [];
        const pageSize = 250;

        // Retrieve every page instead of silently stopping at the API's
        // default row limit. The current RLS policy restricts this read to admins.
        for (let offset = 0; ; offset += pageSize) {
          const { data, error } = await supabase
            .from('booking_requests')
            .select(BOOKING_COLUMNS)
            .order('created_at', { ascending: false })
            .order('id', { ascending: false })
            .range(offset, offset + pageSize - 1);

          if (cancelled) return;
          if (error) throw error;

          const page = (data ?? []) as BookingRow[];
          rows.push(...page);
          if (page.length < pageSize) break;
        }

        if (!cancelled) {
          const mapped = rows.map(mapBooking);
          setBookings(mapped);
          setSelectedBooking((previous) =>
            previous ? mapped.find((item) => item.id === previous.id) ?? null : null
          );
        }
      } catch {
        if (!cancelled) {
          setBookings([]);
          setSelectedBooking(null);
          setLoadError('Unable to load bookings. Please check your connection and administrator permissions, then try again.');
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void loadBookings();
    return () => { cancelled = true; };
  }, [refreshVersion]);

  const openBooking = (booking: BookingRequest) => {
    setNotesDraft(booking.adminNotes);
    setSaveError('');
    setSaveMessage('');
    setSelectedBooking(booking);
  };

  const updateBooking = async (
    bookingId: string,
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
        .from('booking_requests')
        .update(changes)
        .eq('id', bookingId)
        .select(BOOKING_COLUMNS)
        .single();

      if (error || !data) throw error ?? new Error('Booking not found.');

      const updated = mapBooking(data as BookingRow);
      setBookings((previous) =>
        previous.map((booking) => booking.id === bookingId ? updated : booking)
      );
      setSelectedBooking((previous) =>
        previous?.id === bookingId ? updated : previous
      );
      if ('admin_notes' in changes) setNotesDraft(updated.adminNotes);
      setSaveMessage(successMessage);
    } catch {
      setSaveError('Unable to save this booking. No change was confirmed. Please try again.');
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  };

  const updateBookingStatus = (bookingId: string, newStatus: ActionStatus) => {
    void updateBooking(bookingId, { status: actionStatuses[newStatus] }, 'Booking status saved.');
  };

  const saveNotes = () => {
    if (!selectedBooking) return;
    const notes = notesDraft.trim();
    if (notes.length > 5000) {
      setSaveError('Internal notes must be 5,000 characters or fewer.');
      return;
    }
    void updateBooking(selectedBooking.id, { admin_notes: notes || null }, 'Internal notes saved.');
  };

  const filteredBookings = bookings.filter((booking) => {
    const search = searchTerm.trim().toLowerCase();

    const matchesSearch =
      booking.name.toLowerCase().includes(search) ||
      booking.organisation.toLowerCase().includes(search) ||
      booking.eventName.toLowerCase().includes(search) ||
      booking.location.toLowerCase().includes(search) ||
      booking.eventType.toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === 'All' ||
      booking.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const statistics = [
    {
      label: 'Total Bookings',
      value: bookings.length,
      icon: CalendarDays,
    },
    {
      label: 'Pending',
      value: bookings.filter(
        (booking) => booking.status === 'Pending'
      ).length,
      icon: Clock,
    },
    {
      label: 'Confirmed',
      value: bookings.filter(
        (booking) => booking.status === 'Confirmed'
      ).length,
      icon: CheckCircle2,
    },
    {
      label: 'Completed',
      value: bookings.filter(
        (booking) => booking.status === 'Completed'
      ).length,
      icon: CalendarCheck,
    },
  ];

  const statusStyles: Record<BookingStatus, string> = {
    Pending: 'bg-amber-100 text-amber-700',
    Confirmed: 'bg-green-100 text-green-700',
    Completed: 'bg-blue-100 text-blue-700',
    Cancelled: 'bg-red-100 text-red-700',
    'Under Review': 'bg-amber-100 text-amber-700',
    Contacted: 'bg-blue-100 text-blue-700',
    Declined: 'bg-red-100 text-red-700',
    Archived: 'bg-charcoal-900/10 text-charcoal-900/60',
  };

  return (
    <div aria-busy={isLoading}>

      {/* Page Heading */}
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl sm:text-4xl">
            Booking Management
          </h2>
          <p className="mt-2 text-sm text-charcoal-900/60">
            Manage speaking engagements and booking requests.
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
            aria-label="Search bookings"
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(event.target.value)
            }
            placeholder="Search by event, organisation or location..."
            className="w-full border border-charcoal-900/15 bg-ivory-50 py-3 pl-12 pr-4 text-sm outline-none focus:border-earth-ochre"
          />
        </div>

        <select
          aria-label="Filter bookings by status"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value)
          }
          className="border border-charcoal-900/15 bg-ivory-50 px-4 py-3 text-sm outline-none focus:border-earth-ochre"
        >
          <option value="All">All statuses</option>
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
          <option value="Under Review">Under Review</option>
          <option value="Contacted">Contacted</option>
          <option value="Declined">Declined</option>
          <option value="Archived">Archived</option>
        </select>

      </div>

      {/* Bookings Table */}
      <div className="overflow-x-auto border border-charcoal-900/10 bg-ivory-50">

        <table className="w-full min-w-[950px] text-left text-sm">

          <thead className="border-b border-charcoal-900/10 bg-ivory-100">
            <tr>
              <th className="p-4 font-medium">Event</th>
              <th className="p-4 font-medium">Organisation</th>
              <th className="p-4 font-medium">Event Date</th>
              <th className="p-4 font-medium">Location</th>
              <th className="p-4 font-medium">Status</th>
              <th className="p-4 font-medium">Action</th>
            </tr>
          </thead>

          <tbody>

            {!isLoading && !loadError && filteredBookings.map((booking) => (
              <tr
                key={booking.id}
                className="border-b border-charcoal-900/10"
              >

                <td className="p-4">
                  <p className="font-medium">
                    {booking.eventName}
                  </p>

                  <p className="mt-1 text-xs text-charcoal-900/50">
                    {booking.eventType}
                  </p>
                </td>

                <td className="p-4">
                  {booking.organisation}
                </td>

                <td className="p-4 whitespace-nowrap">
                  {booking.eventDate}
                </td>

                <td className="p-4">
                  {booking.location}
                </td>

                <td className="p-4">
                  <span
                    className={`inline-block px-3 py-1 text-xs ${
                      statusStyles[booking.status]
                    }`}
                  >
                    {booking.status}
                  </span>
                </td>

                <td className="p-4">
                  <button
  type="button"
  onClick={() => openBooking(booking)}
  className="flex items-center gap-2 border border-charcoal-900/20 px-3 py-2 text-xs transition-colors hover:bg-charcoal-900 hover:text-ivory-100"
>
  <Eye className="h-4 w-4" />
  View
</button>
                </td>

              </tr>
            ))}

            {(isLoading || loadError || filteredBookings.length === 0) && (
              <tr>
                <td
                  colSpan={6}
                  className="p-10 text-center text-charcoal-900/50"
                >
                  {isLoading
                    ? 'Loading booking requests...'
                    : loadError
                      ? 'Booking requests could not be loaded.'
                      : bookings.length === 0
                        ? 'No booking requests have been received yet.'
                        : 'No bookings match your search.'}
                </td>
              </tr>
            )}

          </tbody>

        </table>
      </div>


{/* Booking Details Popup */}
{selectedBooking && (
  <div
    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
    onClick={() => { if (!isSaving) setSelectedBooking(null); }}
  >
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-details-title"
      className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto bg-ivory-50 p-6 shadow-2xl sm:p-10"
      onClick={(event) => event.stopPropagation()}
    >

      {/* Close Button */}
      <button
        type="button"
        aria-label="Close booking details"
        disabled={isSaving}
        onClick={() => { if (!isSaving) setSelectedBooking(null); }}
        className="absolute right-5 top-5 text-charcoal-900/50 hover:text-charcoal-900"
      >
        <X className="h-6 w-6" />
      </button>

      {/* Popup Header */}
      <div className="mb-8">

        <div className="mb-5 flex h-12 w-12 items-center justify-center bg-charcoal-900 text-ivory-100">
          <CalendarDays className="h-6 w-6" />
        </div>

        <p className="mb-3 text-xs uppercase tracking-[0.2em] text-earth-ochre">
          Speaking Engagement Request
        </p>

        <h2
          id="booking-details-title"
          className="font-serif text-3xl"
        >
          {selectedBooking.eventName}
        </h2>

        <p className="mt-2 text-sm text-charcoal-900/50">
          Received on {selectedBooking.submittedDate}
        </p>

        <span
          className={`mt-4 inline-block px-3 py-1 text-xs ${
            statusStyles[selectedBooking.status]
          }`}
        >
          {selectedBooking.status}
        </span>

      </div>

      {/* Event Summary */}
      <div className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-3">

        <div className="border border-charcoal-900/10 bg-ivory-100 p-4">
          <CalendarDays className="mb-3 h-5 w-5 text-earth-ochre" />

          <p className="text-xs text-charcoal-900/50">
            Event Date
          </p>

          <p className="mt-2 text-sm font-medium">
            {selectedBooking.eventDate}
          </p>
        </div>

        <div className="border border-charcoal-900/10 bg-ivory-100 p-4">
          <MapPin className="mb-3 h-5 w-5 text-earth-ochre" />

          <p className="text-xs text-charcoal-900/50">
            Location
          </p>

          <p className="mt-2 text-sm font-medium">
            {selectedBooking.location}
          </p>
        </div>

        <div className="border border-charcoal-900/10 bg-ivory-100 p-4">
          <Users className="mb-3 h-5 w-5 text-earth-ochre" />

          <p className="text-xs text-charcoal-900/50">
            Audience Size
          </p>

          <p className="mt-2 text-sm font-medium">
            {selectedBooking.audienceSize}
          </p>
        </div>

      </div>

      {/* Contact Information */}
      <div className="mb-8">

        <h3 className="mb-5 font-serif text-2xl">
          Contact Information
        </h3>

        <div className="grid grid-cols-1 gap-5 border-y border-charcoal-900/10 py-6 sm:grid-cols-2">

          <div>
            <p className="text-xs uppercase tracking-wider text-charcoal-900/50">
              Contact Person
            </p>

            <p className="mt-2 text-sm font-medium">
              {selectedBooking.name}
            </p>
          </div>

          <div>
            <p className="text-xs uppercase tracking-wider text-charcoal-900/50">
              Organisation
            </p>

            <p className="mt-2 text-sm">
              {selectedBooking.organisation}
            </p>
          </div>

          <div>
            <p className="text-xs uppercase tracking-wider text-charcoal-900/50">
              Email Address
            </p>

            <p className="mt-2 break-all text-sm">
              {selectedBooking.email}
            </p>
          </div>

          <div>
            <p className="text-xs uppercase tracking-wider text-charcoal-900/50">
              Phone Number
            </p>

            <p className="mt-2 text-sm">
              {selectedBooking.phone || 'Not provided'}
            </p>
          </div>

          <div>
            <p className="text-xs uppercase tracking-wider text-charcoal-900/50">
              Event Type
            </p>

            <p className="mt-2 text-sm">
              {selectedBooking.eventType}
            </p>
          </div>

        </div>

      </div>

      {/* Event Requirements */}
      <div className="mb-8">

        <h3 className="mb-4 font-serif text-2xl">
          Event Requirements
        </h3>

        {selectedBooking.budget !== 'Not provided' && (
          <p className="mb-3 text-sm text-charcoal-900/70">
            Budget: {selectedBooking.budget}
          </p>
        )}
        <div className="border border-charcoal-900/10 bg-ivory-100 p-5">

          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-charcoal-900/80">
            {selectedBooking.message}
          </p>

        </div>

      </div>
{/* Booking Management Actions */}
<div className="mb-8 border-t border-charcoal-900/10 pt-6">

  <h3 className="mb-3 font-serif text-2xl">
    Manage Booking
  </h3>

  <p className="mb-5 text-sm leading-relaxed text-charcoal-900/60">
    Update the internal status of this booking
    as event arrangements progress.
  </p>

  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

    {/* Mark as Pending */}
    <button
      type="button"
      disabled={isSaving || selectedBooking.status === 'Pending'}
      onClick={() =>
        updateBookingStatus(
          selectedBooking.id,
          'Pending'
        )
      }
      className="flex items-center justify-center gap-2 bg-amber-500 px-4 py-3 text-xs font-medium text-charcoal-900 transition-colors hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Clock className="h-4 w-4" />
      Mark as Pending
    </button>

    {/* Confirm Booking */}
    <button
      type="button"
      disabled={isSaving || selectedBooking.status === 'Confirmed'}
      onClick={() =>
        updateBookingStatus(
          selectedBooking.id,
          'Confirmed'
        )
      }
      className="flex items-center justify-center gap-2 bg-green-700 px-4 py-3 text-xs font-medium text-white transition-colors hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <CheckCircle2 className="h-4 w-4" />
      Confirm Booking
    </button>

    {/* Mark as Completed */}
    <button
      type="button"
      disabled={isSaving || selectedBooking.status === 'Completed'}
      onClick={() =>
        updateBookingStatus(
          selectedBooking.id,
          'Completed'
        )
      }
      className="flex items-center justify-center gap-2 bg-blue-700 px-4 py-3 text-xs font-medium text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <CalendarCheck className="h-4 w-4" />
      Mark as Completed
    </button>

    {/* Cancel Booking */}
    <button
      type="button"
      disabled={isSaving || selectedBooking.status === 'Cancelled'}
      onClick={() => {
        const confirmed = window.confirm(
          'Are you sure you want to cancel this booking?'
        );

        if (confirmed) {
          updateBookingStatus(
            selectedBooking.id,
            'Cancelled'
          );
        }
      }}
      className="flex items-center justify-center gap-2 bg-red-700 px-4 py-3 text-xs font-medium text-white transition-colors hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <X className="h-4 w-4" />
      Cancel Booking
    </button>

  </div>

  {/* Current Booking Status */}
  <div
    role="status"
    className="mt-5 border border-charcoal-900/10 bg-ivory-100 p-4 text-sm"
  >
    Current booking status:{' '}

    <span
      className={`inline-block px-3 py-1 text-xs ${
        statusStyles[selectedBooking.status]
      }`}
    >
      {selectedBooking.status}
    </span>
  </div>

</div>
      {/* Internal administrator notes (not shown to the requester) */}
      <div className="mb-8 border-t border-charcoal-900/10 pt-6">
        <h3 className="mb-3 font-serif text-2xl">Internal Notes</h3>
        <label htmlFor="booking-admin-notes" className="mb-2 block text-sm text-charcoal-900/70">
          Private notes for authorised administrators
        </label>
        <textarea
          id="booking-admin-notes"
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
        <p className="mt-2 text-xs text-charcoal-900/50">
          {notesDraft.length}/5000 characters
        </p>
        <button
          type="button"
          onClick={saveNotes}
          disabled={isSaving || notesDraft.trim() === selectedBooking.adminNotes}
          className="mt-4 inline-flex items-center gap-2 bg-charcoal-900 px-4 py-3 text-xs font-medium text-ivory-100 disabled:cursor-not-allowed disabled:opacity-50"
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
        onClick={() => { if (!isSaving) setSelectedBooking(null); }}
        disabled={isSaving}
        className="w-full bg-charcoal-900 px-8 py-4 text-xs uppercase tracking-[0.2em] text-ivory-100"
      >
        Close Booking
      </button>

    </div>
  </div>
)}
    </div>
  );
}