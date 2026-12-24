import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import StoryManagement from '@/pages/admin/StoryManagement';
import PartnershipManagement from '@/pages/admin/PartnershipManagement';
import BookingManagement from '@/pages/admin/BookingManagement';
import EpisodeManagement from '@/pages/admin/EpisodeManagement';
import SettingsManagement from '@/pages/admin/SettingsManagement';
import SubscriberManagement from '@/pages/admin/SubscriberManagement';
import {
  LayoutDashboard,
  BookOpen,
  Handshake,
  CalendarDays,
  Mic,
  Mail,
  Settings,
  Menu,
  X,
  ExternalLink,
  Users,
    LogOut,

} from 'lucide-react';

const adminNavigation = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Stories', icon: BookOpen },
  { label: 'Partnerships', icon: Handshake },
  { label: 'Bookings', icon: CalendarDays },
  { label: 'Episodes', icon: Mic },
  { label: 'Subscribers', icon: Mail },
  { label: 'Settings', icon: Settings },
];

const dashboardStats = [
  { label: 'Story Submissions', value: 24, icon: BookOpen },
  { label: 'Partnership Enquiries', value: 8, icon: Handshake },
  { label: 'Podcast Episodes', value: 12, icon: Mic },
  { label: 'Newsletter Subscribers', value: 156, icon: Users },
];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('Overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

const [isLoggingOut, setIsLoggingOut] = useState(false);
const [logoutError, setLogoutError] = useState('');

const handleLogout = async () => {
  if (isLoggingOut) return;

  setIsLoggingOut(true);
  setLogoutError('');

  try {
    const { error } = await supabase.auth.signOut({
      scope: 'local',
    });

    if (error) {
      setLogoutError('Unable to sign out. Please try again.');
      return;
    }

    navigate('/admin/login', { replace: true });
  } catch {
    setLogoutError('Unable to sign out. Please try again.');
  } finally {
    setIsLoggingOut(false);
  }
};



  return (
    <div className="min-h-screen bg-ivory-100 text-charcoal-900">

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-charcoal-900 text-ivory-100 transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sidebar Branding */}
        <div className="border-b border-white/10 p-6">
          <div className="flex items-center justify-between">
            <h1 className="font-serif text-xl">
              Brighton Rimba
            </h1>

            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <p className="mt-2 text-[10px] uppercase tracking-[0.25em] text-earth-ochre">
            Administration
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2 overflow-y-auto p-4">
          <p className="mb-4 px-3 text-[10px] uppercase tracking-widest text-white/40">
            Workspace
          </p>

          {adminNavigation.map(({ label, icon: Icon }) => (
            <button
              key={label}
              type="button"
              onClick={() => {
                setActiveTab(label);
                setSidebarOpen(false);
              }}
              className={`flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition-colors ${
                activeTab === label
                  ? 'bg-earth-ochre text-charcoal-900'
                  : 'text-ivory-100/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="h-5 w-5" />
              {label}
            </button>
          ))}
        </nav>

        {/* Sidebar Footer */}
<div className="space-y-2 border-t border-white/10 p-4">

  <a
    href="/"
    className="flex items-center gap-3 px-4 py-3 text-sm text-ivory-100/70 hover:text-white"
  >
    <ExternalLink className="h-4 w-4" />
    View Website
  </a>

  <button
    type="button"
    onClick={handleLogout}
    disabled={isLoggingOut}
    className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-ivory-100/70 transition-colors hover:bg-white/5 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-50"
  >
    <LogOut className="h-4 w-4" />
    {isLoggingOut ? 'Signing Out...' : 'Sign Out'}
  </button>

  {logoutError && (
    <p role="alert" className="px-4 text-xs text-red-400">
      {logoutError}
    </p>
  )}

</div>
      </aside>

      {/* Main Dashboard */}
      <div className="lg:ml-64">

        {/* Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-charcoal-900/10 bg-ivory-50 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden"
            >
              <Menu className="h-6 w-6" />
            </button>

            <h2 className="font-medium">
              {activeTab}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium">
                Brighton Rimba
              </p>

              <p className="text-xs text-charcoal-900/50">
                Administrator
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-charcoal-900 text-sm text-ivory-100">
              BR
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="p-5 sm:p-8">

          {activeTab === 'Overview' && (
  <div className="mb-6 border border-earth-ochre/40 bg-earth-ochre/10 p-4 text-sm">
    Overview statistics and recent activity currently display
    sample data. Connected management modules display database records.
  </div>
)}

          {activeTab === 'Overview' ? (
            <>
              {/* Welcome */}
              <div className="mb-8">
                <h2 className="font-serif text-3xl sm:text-4xl">
                  Welcome, Brighton.
                </h2>

                <p className="mt-2 text-sm text-charcoal-900/60">
                  Here is an overview of your website
                  and Foundation activities.
                </p>
              </div>

              {/* Statistics */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {dashboardStats.map(
                  ({ label, value, icon: Icon }) => (
                    <div
                      key={label}
                      className="border border-charcoal-900/10 bg-ivory-50 p-6"
                    >
                      <div className="mb-5 flex h-11 w-11 items-center justify-center bg-earth-ochre/15 text-earth-ochre">
                        <Icon className="h-5 w-5" />
                      </div>

                      <p className="text-sm text-charcoal-900/60">
                        {label}
                      </p>

                      <p className="mt-2 font-serif text-4xl">
                        {value}
                      </p>

                      <p className="mt-3 text-xs text-charcoal-900/40">
                        Sample data
                      </p>
                    </div>
                  )
                )}
              </div>

              {/* Recent Activity */}
              <div className="mt-8 border border-charcoal-900/10 bg-ivory-50 p-6">
                <h3 className="mb-5 font-serif text-2xl">
                  Recent Activity
                </h3>

                {[
                  'New story submission',
                  'New partnership enquiry',
                  'New newsletter subscriber',
                ].map((activity) => (
                  <div
                    key={activity}
                    className="flex items-center gap-3 border-b border-charcoal-900/10 py-4"
                  >
                    <div className="h-2 w-2 rounded-full bg-earth-ochre" />

                    <p className="text-sm">
                      {activity}
                    </p>

                    <span className="ml-auto text-xs text-charcoal-900/40">
                      Demo
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : activeTab === 'Stories' ? (
  <StoryManagement />
) : activeTab === 'Partnerships' ? (
  <PartnershipManagement />
) : activeTab === 'Bookings' ? (
  <BookingManagement />
) : activeTab === 'Episodes' ? (
  <EpisodeManagement />
) : activeTab === 'Subscribers' ? (
  <SubscriberManagement />
) : activeTab === 'Settings' ? (
  <SettingsManagement />
) : (
  <div className="border border-charcoal-900/10 bg-ivory-50 p-8">
    <h2 className="font-serif text-3xl">
      {activeTab}
    </h2>

    <p className="mt-4 text-sm text-charcoal-900/60">
      This management module is currently
      under development.
    </p>
  </div>
)}

        </main>
      </div>
    </div>
  );
}