import { useState } from 'react';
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
} from 'lucide-react';

type BookingStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Completed'
  | 'Cancelled';

interface BookingRequest {
  id: number;
  name: string;
  email: string;
  phone: string;
  organisation: string;
  eventName: string;
  eventType: string;
  eventDate: string;
  location: string;
  audienceSize: number;
  message: string;
  submittedDate: string;
  status: BookingStatus;
}

const sampleBookings: BookingRequest[] = [
  {
    id: 1,
    name: 'Alex Example',
    email: 'alex@example.com',
    phone: '',
    organisation: 'Future Leaders Academy',
    eventName: 'Youth Leadership Conference',
    eventType: 'Keynote Speaking',
    eventDate: '2027-01-15',
    location: 'Cape Town',
    audienceSize: 150,
    message:
      'We would like Brighton to deliver an inspirational keynote about resilience and overcoming challenges.',
    submittedDate: '2026-12-15',
    status: 'Pending',
  },
  {
    id: 2,
    name: 'Jordan Example',
    email: 'jordan@example.com',
    phone: '',
    organisation: 'Rise Together Group',
    eventName: 'Corporate Motivation Workshop',
    eventType: 'Workshop',
    eventDate: '2027-01-23',
    location: 'Johannesburg',
    audienceSize: 80,
    message:
      'We would like to organise a motivational workshop focused on leadership and personal growth.',
    submittedDate: '2026-12-16',
    status: 'Confirmed',
  },
  {
    id: 3,
    name: 'Taylor Example',
    email: 'taylor@example.com',
    phone: '',
    organisation: 'Hope Community Centre',
    eventName: 'Community Inspiration Event',
    eventType: 'Motivational Speaking',
    eventDate: '2026-12-12',
    location: 'Cape Town',
    audienceSize: 100,
    message:
      'A community event focused on hope, perseverance and overcoming difficult circumstances.',
    submittedDate: '2026-12-01',
    status: 'Completed',
  },
];

export default function BookingManagement() {
  const [bookings, setBookings] =
  useState<BookingRequest[]>(sampleBookings);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedBooking, setSelectedBooking] =
  useState<BookingRequest | null>(null);
  const updateBookingStatus = (
  bookingId: number,
  newStatus: BookingStatus
) => {
  setBookings((previousBookings) =>
    previousBookings.map((booking) =>
      booking.id === bookingId
        ? { ...booking, status: newStatus }
        : booking
    )
  );

  setSelectedBooking((previousBooking) =>
    previousBooking && previousBooking.id === bookingId
      ? { ...previousBooking, status: newStatus }
      : previousBooking
  );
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
  };

  return (
    <div>

      {/* Page Heading */}
      <div className="mb-8">
        <h2 className="font-serif text-3xl sm:text-4xl">
          Booking Management
        </h2>

        <p className="mt-2 text-sm text-charcoal-900/60">
          Manage speaking engagements and booking requests.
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

            {filteredBookings.map((booking) => (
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
  onClick={() => setSelectedBooking(booking)}
  className="flex items-center gap-2 border border-charcoal-900/20 px-3 py-2 text-xs transition-colors hover:bg-charcoal-900 hover:text-ivory-100"
>
  <Eye className="h-4 w-4" />
  View
</button>
                </td>

              </tr>
            ))}

            {filteredBookings.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="p-10 text-center text-charcoal-900/50"
                >
                  No bookings match your search.
                </td>
              </tr>
            )}

          </tbody>

        </table>
      </div>

      <p className="mt-4 text-xs text-charcoal-900/50">
        Demonstration records only. No real booking
        requests are connected.
      </p>
{/* Booking Details Popup */}
{selectedBooking && (
  <div
    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
    onClick={() => setSelectedBooking(null)}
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
        onClick={() => setSelectedBooking(null)}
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
            {selectedBooking.audienceSize} people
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
      disabled={selectedBooking.status === 'Pending'}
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
      disabled={selectedBooking.status === 'Confirmed'}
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
      disabled={selectedBooking.status === 'Completed'}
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
      disabled={selectedBooking.status === 'Cancelled'}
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
      {/* Development Notice */}
      <p className="mb-6 text-xs text-charcoal-900/50">
        Fictional demonstration record. No real
        booking information is connected.
      </p>

      {/* Close Action */}
      <button
        type="button"
        onClick={() => setSelectedBooking(null)}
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