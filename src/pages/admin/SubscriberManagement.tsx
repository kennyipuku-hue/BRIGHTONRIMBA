
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import {
  Users,
  UserCheck,
  UserMinus,
  Search,
  Download,
  RefreshCw,
  Mail,
} from 'lucide-react';

type Subscriber = {
  id: string;
  first_name: string;
  email: string;
  consent: boolean;
  status: 'subscribed' | 'unsubscribed';
  subscribed_at: string;
  unsubscribed_at: string | null;
};

export default function SubscriberManagement() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchSubscribers = async () => {
    setLoading(true);
    setError('');

    try {
      const records: Subscriber[] = [];
      const pageSize = 500;
      let offset = 0;

      while (true) {
        const { data, error: fetchError } = await supabase
          .from('newsletter_subscribers')
          .select(
            'id, first_name, email, consent, status, subscribed_at, unsubscribed_at'
          )
          .order('subscribed_at', { ascending: false })
          .order('id', { ascending: true })
          .range(offset, offset + pageSize - 1);

        if (fetchError) throw fetchError;

        const page = (data || []) as Subscriber[];
        records.push(...page);

        if (page.length < pageSize) break;
        offset += pageSize;
      }

      setSubscribers(records);
    } catch {
      setSubscribers([]);
      setError('Unable to load subscribers. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchSubscribers();
  }, []);

  const totalSubscribers = subscribers.length;

  const activeSubscribers = subscribers.filter(
    (subscriber) => subscriber.status === 'subscribed'
  ).length;

  const unsubscribedCount = subscribers.filter(
    (subscriber) => subscriber.status === 'unsubscribed'
  ).length;

  const filteredSubscribers = subscribers.filter((subscriber) => {
    const query = search.trim().toLowerCase();

    const matchesSearch =
      subscriber.first_name.toLowerCase().includes(query) ||
      subscriber.email.toLowerCase().includes(query);

    const matchesStatus =
      statusFilter === 'all' ||
      subscriber.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const formatDate = (date: string | null) => {
    if (!date) return '—';

    return new Date(date).toLocaleDateString('en-ZA', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const handleUnsubscribe = async (subscriber: Subscriber) => {
    if (updatingId || loading) return;

    const confirmed = window.confirm(
      `Unsubscribe ${subscriber.email} from the newsletter?`
    );

    if (!confirmed) return;

    setUpdatingId(subscriber.id);
    setError('');
    setSuccess('');

    try {
      const { data, error: updateError } = await supabase
        .from('newsletter_subscribers')
        .update({
          status: 'unsubscribed',
          unsubscribed_at: new Date().toISOString(),
        })
        .eq('id', subscriber.id)
        .eq('status', 'subscribed')
        .select(
          'id, first_name, email, consent, status, subscribed_at, unsubscribed_at'
        )
        .single();

      if (updateError || !data) {
        throw updateError || new Error('Update not confirmed');
      }

      setSubscribers((previous) =>
        previous.map((item) =>
          item.id === subscriber.id
            ? (data as Subscriber)
            : item
        )
      );

      setSuccess('Subscriber successfully unsubscribed.');
    } catch {
      setError('Unable to unsubscribe this subscriber. Please refresh and try again.');
    } finally {
      setUpdatingId(null);
    }
  };

  const exportCSV = () => {
    // Only export active, consenting subscribers for mailing.
    const exportable = filteredSubscribers.filter(
      (subscriber) =>
        subscriber.status === 'subscribed' &&
        subscriber.consent === true
    );

    if (!exportable.length) {
      setError('There are no active consenting subscribers to export.');
      return;
    }

    const escapeCSV = (value: unknown) => {
      let text = String(value ?? '');

      // Prevent spreadsheet formula injection.
      if (/^[\s]*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text)) {
        text = "'" + text;
      }

      return `"${text.replace(/"/g, '""')}"`;
    };

    const headers = [
      'First Name',
      'Email',
      'Status',
      'Consent',
      'Subscribed At',
    ];

    const rows = exportable.map((subscriber) => [
      subscriber.first_name,
      subscriber.email,
      subscriber.status,
      subscriber.consent ? 'Yes' : 'No',
      subscriber.subscribed_at,
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(','))
      .join('\r\n');

    const blob = new Blob(['\uFEFF', csv], {
      type: 'text/csv;charset=utf-8;',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `brighton-newsletter-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    window.setTimeout(() => URL.revokeObjectURL(url), 1000);

    setError('');
    setSuccess(`${exportable.length} active subscribers exported.`);
  };

  const stats = [
    {
      label: 'Total Subscribers',
      value: totalSubscribers,
      icon: Users,
      color: 'text-earth-ochre',
    },
    {
      label: 'Active Subscribers',
      value: activeSubscribers,
      icon: UserCheck,
      color: 'text-green-700',
    },
    {
      label: 'Unsubscribed',
      value: unsubscribedCount,
      icon: UserMinus,
      color: 'text-red-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-serif text-3xl sm:text-4xl">
            Newsletter Subscribers
          </h2>

          <p className="mt-2 text-sm text-charcoal-900/60">
            Manage your newsletter audience and subscriptions.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              setSuccess('');
              void fetchSubscribers();
            }}
            disabled={loading || updatingId !== null}
            className="flex items-center gap-2 border border-charcoal-900/15 bg-ivory-50 px-4 py-3 text-sm hover:bg-white disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={exportCSV}
            disabled={
              loading ||
              updatingId !== null ||
              !filteredSubscribers.some(
                (item) =>
                  item.status === 'subscribed' && item.consent
              )
            }
            className="flex items-center gap-2 bg-earth-ochre px-4 py-3 text-sm font-medium text-charcoal-900 disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            Export Active CSV
          </button>
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div
          role="alert"
          className="border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >
          {success}
        </div>
      )}

      {/* Statistics */}
      <div className="grid gap-5 sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="border border-charcoal-900/10 bg-ivory-50 p-6"
          >
            <Icon className={`mb-4 h-6 w-6 ${color}`} />

            <p className="text-sm text-charcoal-900/60">
              {label}
            </p>

            <p className="mt-2 font-serif text-4xl">
              {loading || error && !subscribers.length ? '—' : value}
            </p>
          </div>
        ))}
      </div>

      {/* Subscriber List */}
      <div className="border border-charcoal-900/10 bg-ivory-50">
        <div className="flex flex-col gap-4 border-b border-charcoal-900/10 p-5 md:flex-row">

          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-900/40" />

            <input
              type="search"
              aria-label="Search subscribers"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name or email..."
              className="w-full border border-charcoal-900/15 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-earth-ochre"
            />
          </div>

          <select
            aria-label="Filter subscription status"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
            className="border border-charcoal-900/15 bg-white px-4 py-3 text-sm outline-none focus:border-earth-ochre"
          >
            <option value="all">All statuses</option>
            <option value="subscribed">Subscribed</option>
            <option value="unsubscribed">Unsubscribed</option>
          </select>
        </div>

        {loading ? (
          <div role="status" className="p-12 text-center text-sm">
            <RefreshCw className="mx-auto mb-3 h-6 w-6 animate-spin" />
            Loading subscribers...
          </div>
        ) : filteredSubscribers.length === 0 ? (
          <div className="p-12 text-center">
            <Mail className="mx-auto mb-4 h-10 w-10 text-charcoal-900/30" />

            <h3 className="font-serif text-xl">
              No subscribers found
            </h3>

            <p className="mt-2 text-sm text-charcoal-900/50">
              {error
                ? 'Refresh to try loading subscribers again.'
                : 'Subscribers matching your filters will appear here.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-charcoal-900/10 bg-charcoal-900/5">
                <tr>
                  <th className="px-5 py-4 font-medium">Subscriber</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium">Consent</th>
                  <th className="px-5 py-4 font-medium">Date Joined</th>
                  <th className="px-5 py-4 font-medium">Unsubscribed</th>
                  <th className="px-5 py-4 font-medium">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredSubscribers.map((subscriber) => (
                  <tr
                    key={subscriber.id}
                    className="border-b border-charcoal-900/10 hover:bg-charcoal-900/[0.02]"
                  >
                    <td className="px-5 py-4">
                      <p className="font-medium">
                        {subscriber.first_name}
                      </p>

                      <p className="mt-1 text-xs text-charcoal-900/60">
                        {subscriber.email}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs ${
                          subscriber.status === 'subscribed'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {subscriber.status === 'subscribed'
                          ? 'Subscribed'
                          : 'Unsubscribed'}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      {subscriber.consent ? 'Yes' : 'No'}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      {formatDate(subscriber.subscribed_at)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      {formatDate(subscriber.unsubscribed_at)}
                    </td>

                    <td className="px-5 py-4">
                      {subscriber.status === 'subscribed' ? (
                        <button
                          type="button"
                          onClick={() =>
                            void handleUnsubscribe(subscriber)
                          }
                          disabled={updatingId !== null}
                          className="text-xs font-medium text-red-600 hover:underline disabled:opacity-50"
                        >
                          {updatingId === subscriber.id
                            ? 'Updating...'
                            : 'Unsubscribe'}
                        </button>
                      ) : (
                        <span className="text-xs text-charcoal-900/40">
                          Inactive
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-charcoal-900/10 p-5 text-xs text-charcoal-900/50">
          Showing {filteredSubscribers.length} of {totalSubscribers} subscribers
        </div>
      </div>

      <p className="text-xs leading-relaxed text-charcoal-900/50">
        Subscriber information is confidential. Only active,
        consenting subscribers are included in mailing exports.
        Store exported files securely. Email delivery and
        subscriber-managed unsubscribe links are not yet connected.
      </p>
    </div>
  );
}
