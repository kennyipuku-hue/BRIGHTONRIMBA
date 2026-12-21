
import { useState } from 'react';
import {
  UserCircle,
  Globe,
  Share2,
  Mic,
  Mail,
  Search,
  ShieldCheck,
  Database,
  Settings,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';

const settingsCategories = [
  {
    id: 'profile',
    label: 'Profile',
    icon: UserCircle,
    description:
      'Manage your personal information, professional title and biography.',
  },
  {
    id: 'website',
    label: 'Website',
    icon: Globe,
    description:
      'Manage your website name, description and domain information.',
  },
  {
    id: 'social',
    label: 'Social Media',
    icon: Share2,
    description:
      'Manage your social media profiles and external links.',
  },
  {
    id: 'podcast',
    label: 'Podcast',
    icon: Mic,
    description:
      'Manage podcast information, YouTube channel and RSS feed.',
  },
  {
    id: 'contact',
    label: 'Contact & Booking',
    icon: Mail,
    description:
      'Manage contact information and booking preferences.',
  },
  {
    id: 'seo',
    label: 'SEO',
    icon: Search,
    description:
      'Manage search engine information and social sharing preferences.',
  },
  {
    id: 'security',
    label: 'Security',
    icon: ShieldCheck,
    description:
      'Manage administrator access and account security.',
  },
  {
    id: 'backups',
    label: 'Backups',
    icon: Database,
    description:
      'Manage database connections, backups and data exports.',
  },
];


function isValidEmail(value: string): boolean {
  if (!value.trim()) {
    return true;
  }

  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    value.trim()
  );
}

function isValidUrl(value: string): boolean {
  if (!value.trim()) {
    return true;
  }

  try {
    const url = new URL(value.trim());

    return (
      url.protocol === 'https:' &&
      url.hostname.includes('.') &&
      !url.username &&
      !url.password
    );

  } catch {
    return false;
  }
}

function isValidDomain(value: string): boolean {
  const domain = value.trim();

  return /^(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,63}$/.test(
    domain
  );
}

function isValidImagePath(value: string): boolean {
  const path = value.trim();

  if (!path) {
    return true;
  }

  if (path.startsWith('/')) {
    return (
      !path.startsWith('//') &&
      !path.includes('\\') &&
      !/\s/.test(path)
    );
  }

  return isValidUrl(path);
}

function isValidPhoneNumber(value: string): boolean {
  if (!value.trim()) {
    return true;
  }

  const phone = value.trim();

  if (!/^\+?[\d\s()-]+$/.test(phone)) {
    return false;
  }

  const digits = phone.replace(/\D/g, '');

  return digits.length >= 7 && digits.length <= 15;
}


export default function SettingsManagement() {

const SETTINGS_STORAGE_PREFIX = 'brighton-admin-settings-';

function loadSavedSettings<T extends object>(
  category: string,
  defaultSettings: T
): T {
  if (!import.meta.env.DEV) {
    return defaultSettings;
  }

  try {
    const savedSettings = localStorage.getItem(
      `${SETTINGS_STORAGE_PREFIX}${category}`
    );

    if (!savedSettings) {
      return defaultSettings;
    }

    const parsedSettings = JSON.parse(savedSettings);

    if (
      !parsedSettings ||
      typeof parsedSettings !== 'object' ||
      Array.isArray(parsedSettings)
    ) {
      return defaultSettings;
    }

    const restoredSettings = { ...defaultSettings };

    for (const key of Object.keys(defaultSettings) as (keyof T)[]) {
      if (
        Object.prototype.hasOwnProperty.call(parsedSettings, key) &&
        typeof parsedSettings[key] === typeof defaultSettings[key]
      ) {
        restoredSettings[key] = parsedSettings[key];
      }
    }

    return restoredSettings;

  } catch {
    return defaultSettings;
  }
}

function saveLocalSettings<T extends object>(
  category: string,
  settings: T
): boolean {
  if (!import.meta.env.DEV) {
    return false;
  }

  try {
    localStorage.setItem(
      `${SETTINGS_STORAGE_PREFIX}${category}`,
      JSON.stringify(settings)
    );

    return true;

  } catch {
    return false;
  }
}

  const [activeCategory, setActiveCategory] =
    useState('profile');

    const [saveNotification, setSaveNotification] = useState<{
  type: 'success' | 'error';
  message: string;
  category: string;
} | null>(null);

    const [profileSettings, setProfileSettings] = useState(() =>
  loadSavedSettings('profile', {
    fullName: 'Brighton Rimba',
    professionalTitle: 'Speaker & Podcaster',
    biography: '',
    profileImage: '/brighton-portrait.png',
  })
);

const [websiteSettings, setWebsiteSettings] = useState(() =>
  loadSavedSettings('website', {
    websiteName: 'Brighton Rimba',
    websiteDomain: 'brightonrimba.vercel.app',
    websiteDescription: '',
    contactEmail: '',
  })
);

const defaultSocialSettings = {
  youtube: 'https://www.youtube.com/channel/UC7vzTrwDrkC92SNIi0FhJIg',
  instagram: 'https://www.instagram.com/rimba_brighton/',
  facebook: 'https://www.facebook.com/share/1EQ136DVcY/?mibextid=wwXIfr',
  linkedin: 'https://www.linkedin.com/in/brighton-rimba-9449a3146/',
  tiktok: '',
};

const [socialSettings, setSocialSettings] = useState(() =>
  loadSavedSettings('social', defaultSocialSettings)
);

  const defaultPodcastSettings = {
  podcastName: "The Orphan's Masterclass",
  podcastDescription:
    'Real stories of how orphans grow up and what it takes to rise, told by people who lived them.',
  youtubeChannel:
    'https://www.youtube.com/channel/UC7vzTrwDrkC92SNIi0FhJIg',
  rssFeed: '',
  hostingProvider: '',
};

const [podcastSettings, setPodcastSettings] = useState(() =>
  loadSavedSettings('podcast', defaultPodcastSettings)
);

  const defaultContactSettings = {
  contactEmail: '',
  bookingEmail: '',
  contactNumber: '',
  businessLocation: '',
  acceptingBookings: true,
  availabilityMessage: '',
};

const [contactSettings, setContactSettings] = useState(() =>
  loadSavedSettings('contact', defaultContactSettings)
);

  const defaultSeoSettings = {
  metaTitle: 'Brighton Rimba | Speaker & Podcaster',
  metaDescription: '',
  sharingImage: '/brighton-portrait.png',
  allowIndexing: true,
};

const [seoSettings, setSeoSettings] = useState(() =>
  loadSavedSettings('seo', defaultSeoSettings)
);


const validateSettings = (category: string): string => {

  switch (category) {

    case 'profile':

      if (!profileSettings.fullName.trim()) {
        return 'Please enter your full name.';
      }

      if (!profileSettings.professionalTitle.trim()) {
        return 'Please enter your professional title.';
      }

      if (profileSettings.biography.length > 3000) {
        return 'Biography cannot exceed 3000 characters.';
      }

      if (!isValidImagePath(profileSettings.profileImage)) {
        return 'Please enter a valid profile image URL or path.';
      }

      break;

    case 'website':

      if (!websiteSettings.websiteName.trim()) {
        return 'Please enter your website name.';
      }

      if (!isValidDomain(websiteSettings.websiteDomain)) {
        return 'Please enter a valid domain without https://.';
      }

      if (websiteSettings.websiteDescription.length > 500) {
        return 'Website description cannot exceed 500 characters.';
      }

      if (!isValidEmail(websiteSettings.contactEmail)) {
        return 'Please enter a valid contact email address.';
      }

      break;

    case 'social':

      for (const [platform, url] of Object.entries(socialSettings)) {

        if (!isValidUrl(url)) {
          return `Please enter a valid HTTPS URL for ${platform}.`;
        }

      }

      break;

    case 'podcast':

      if (!podcastSettings.podcastName.trim()) {
        return 'Please enter your podcast name.';
      }

      if (!podcastSettings.podcastDescription.trim()) {
        return 'Please enter your podcast description.';
      }

      if (podcastSettings.podcastDescription.length > 1000) {
        return 'Podcast description cannot exceed 1000 characters.';
      }

      if (!isValidUrl(podcastSettings.youtubeChannel)) {
        return 'Please enter a valid YouTube channel URL.';
      }

      if (!isValidUrl(podcastSettings.rssFeed)) {
        return 'Please enter a valid RSS feed URL.';
      }

      break;

    case 'contact':

      if (!isValidEmail(contactSettings.contactEmail)) {
        return 'Please enter a valid general contact email.';
      }

      if (!isValidEmail(contactSettings.bookingEmail)) {
        return 'Please enter a valid booking email address.';
      }

      if (!isValidPhoneNumber(contactSettings.contactNumber)) {
        return 'Please enter a valid contact number.';
      }

      if (contactSettings.availabilityMessage.length > 500) {
        return 'Availability message cannot exceed 500 characters.';
      }

      break;

    case 'seo':

      if (!seoSettings.metaTitle.trim()) {
        return 'Please enter a meta title.';
      }

      if (seoSettings.metaTitle.length > 60) {
        return 'Meta title cannot exceed 60 characters.';
      }

      if (seoSettings.metaDescription.length > 160) {
        return 'Meta description cannot exceed 160 characters.';
      }

      if (!isValidImagePath(seoSettings.sharingImage)) {
        return 'Please enter a valid social sharing image URL or path.';
      }

      break;

    default:

      return 'This settings category is not available for saving.';

  }

  return '';
};


const handleSaveSettings = () => {

  setSaveNotification(null);

  const validationError = validateSettings(activeCategory);

  if (validationError) {

    setSaveNotification({
      type: 'error',
      message: validationError,
      category: activeCategory,
    });

    return;
  }

  let saved = false;

  switch (activeCategory) {

    case 'profile':
      saved = saveLocalSettings('profile', profileSettings);
      break;

    case 'website':
      saved = saveLocalSettings('website', websiteSettings);
      break;

    case 'social':
      saved = saveLocalSettings('social', socialSettings);
      break;

    case 'podcast':
      saved = saveLocalSettings('podcast', podcastSettings);
      break;

    case 'contact':
      saved = saveLocalSettings('contact', contactSettings);
      break;

    case 'seo':
      saved = saveLocalSettings('seo', seoSettings);
      break;

    default:
      return;
  }

  if (saved) {

    setSaveNotification({
      type: 'success',
      message: 'Settings saved successfully in this browser.',
      category: activeCategory,
    });

  } else {

    setSaveNotification({
      type: 'error',
      message: 'Unable to save settings. Please try again.',
      category: activeCategory,
    });

  }
};


  const selectedCategory =
    settingsCategories.find(
      (category) => category.id === activeCategory
    ) ?? settingsCategories[0];

  const ActiveIcon = selectedCategory.icon;

  return (
    <div>

      {/* Page Heading */}
      <div className="mb-8">
        <h2 className="font-serif text-3xl sm:text-4xl">
          Settings
        </h2>

        <p className="mt-2 text-sm text-charcoal-900/60">
          Manage your website preferences and configuration.
        </p>
      </div>

      {/* Settings Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">

        {/* Settings Navigation */}
        <div className="self-start border border-charcoal-900/10 bg-ivory-50 p-3">

          <div className="mb-3 flex items-center gap-2 border-b border-charcoal-900/10 px-3 pb-4">

            <Settings className="h-5 w-5 text-earth-ochre" />

            <h3 className="text-sm font-medium">
              Configuration
            </h3>

          </div>

          <nav
            aria-label="Settings categories"
            className="space-y-1"
          >

            {settingsCategories.map(
              ({ id, label, icon: Icon }) => (

                <button
                  key={id}
                  type="button"
                  aria-pressed={activeCategory === id}
                  onClick={() => {
  setActiveCategory(id);
  setSaveNotification(null);
}}

                  className={`flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition-colors ${
                    activeCategory === id
                      ? 'bg-charcoal-900 text-ivory-100'
                      : 'text-charcoal-900/70 hover:bg-ivory-200'
                  }`}
                >

                  <Icon className="h-4 w-4 shrink-0" />

                  <span className="flex-1">
                    {label}
                  </span>

                  {activeCategory === id && (
                    <ArrowRight className="h-4 w-4" />
                  )}

                </button>

              )
            )}

          </nav>

        </div>

        {/* Settings Content */}
        <div
  onChange={() => setSaveNotification(null)}
  onClickCapture={(event) => {
    const target = event.target;

    if (
      target instanceof Element &&
      target.closest('button')?.textContent?.trim() === 'Reset'
    ) {
      setSaveNotification(null);
    }
  }}
  className="border border-charcoal-900/10 bg-ivory-50 p-6 sm:p-8"
>

          <div className="flex items-start gap-4 border-b border-charcoal-900/10 pb-6">

            <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-charcoal-900 text-ivory-100">

              <ActiveIcon className="h-6 w-6" />

            </div>

            <div>

              <h3 className="font-serif text-2xl">
                {selectedCategory.label} Settings
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-charcoal-900/60">
                {selectedCategory.description}
              </p>

            </div>

          </div>

          
{/* Save Notification */}
{saveNotification &&
  saveNotification.category === activeCategory && (

    <div
      role={
        saveNotification.type === 'error'
          ? 'alert'
          : 'status'
      }
      className={`mt-6 flex items-start gap-3 border p-4 ${
        saveNotification.type === 'success'
          ? 'border-green-200 bg-green-50 text-green-800'
          : 'border-red-200 bg-red-50 text-red-800'
      }`}
    >

      {saveNotification.type === 'success' ? (

        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />

      ) : (

        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

      )}

      <div className="min-w-0 flex-1">

        <p className="text-sm font-medium">

          {saveNotification.type === 'success'
            ? 'Settings Saved'
            : 'Unable to Save Settings'}

        </p>

        <p className="mt-1 text-xs leading-relaxed">
          {saveNotification.message}
        </p>

      </div>

      <button
        type="button"
        onClick={() => setSaveNotification(null)}
        aria-label="Dismiss notification"
        className="shrink-0 opacity-70 transition-opacity hover:opacity-100"
      >

        <X className="h-4 w-4" />

      </button>

    </div>

)}


{/* Profile Settings Form */}
{activeCategory === 'profile' ? (

  <div className="space-y-6 pt-8">

    {/* Full Name */}
    <div>
      <label
        htmlFor="profile-full-name"
        className="mb-2 block text-sm font-medium"
      >
        Full Name
      </label>

      <input
        id="profile-full-name"
        type="text"
        value={profileSettings.fullName}
        onChange={(event) =>
          setProfileSettings((previous) => ({
            ...previous,
            fullName: event.target.value,
          }))
        }
        placeholder="Enter your full name"
        className="w-full border border-charcoal-900/20 bg-white px-4 py-3 text-sm outline-none focus:border-earth-ochre"
      />
    </div>

    {/* Professional Title */}
    <div>
      <label
        htmlFor="profile-professional-title"
        className="mb-2 block text-sm font-medium"
      >
        Professional Title
      </label>

      <input
        id="profile-professional-title"
        type="text"
        value={profileSettings.professionalTitle}
        onChange={(event) =>
          setProfileSettings((previous) => ({
            ...previous,
            professionalTitle: event.target.value,
          }))
        }
        placeholder="Enter your professional title"
        className="w-full border border-charcoal-900/20 bg-white px-4 py-3 text-sm outline-none focus:border-earth-ochre"
      />
    </div>

    {/* Biography */}
    <div>
      <label
        htmlFor="profile-biography"
        className="mb-2 block text-sm font-medium"
      >
        Biography
      </label>

      <textarea
        id="profile-biography"
        rows={6}
        maxLength={3000}
        value={profileSettings.biography}
        onChange={(event) =>
          setProfileSettings((previous) => ({
            ...previous,
            biography: event.target.value,
          }))
        }
        placeholder="Enter your professional biography..."
        className="w-full resize-y border border-charcoal-900/20 bg-white px-4 py-3 text-sm outline-none focus:border-earth-ochre"
      />

      <p className="mt-1 text-right text-xs text-charcoal-900/50">
        {profileSettings.biography.length}/3000
        characters
      </p>
    </div>

    {/* Profile Image */}
    <div>
      <label
        htmlFor="profile-image"
        className="mb-2 block text-sm font-medium"
      >
        Profile Image URL
      </label>

      <input
        id="profile-image"
        type="text"
        value={profileSettings.profileImage}
        onChange={(event) =>
          setProfileSettings((previous) => ({
            ...previous,
            profileImage: event.target.value,
          }))
        }
        placeholder="Enter image URL or website image path"
        className="w-full border border-charcoal-900/20 bg-white px-4 py-3 text-sm outline-none focus:border-earth-ochre"
      />

      <p className="mt-2 text-xs text-charcoal-900/50">
        Enter an image URL or an existing website image path.
      </p>
    </div>

    {/* Form Actions */}
    <div className="flex flex-wrap justify-end gap-3 border-t border-charcoal-900/10 pt-6">

      <button
        type="button"
        onClick={() =>
          setProfileSettings({
            fullName: 'Brighton Rimba',
            professionalTitle: 'Speaker & Podcaster',
            biography: '',
            profileImage: '/brighton-portrait.png',
          })
        }
        className="border border-charcoal-900/20 px-6 py-3 text-xs uppercase tracking-wider transition-colors hover:bg-ivory-200"
      >
        Reset
      </button>

      <button
        type="button"
        onClick={handleSaveSettings}
        className="bg-charcoal-900 px-6 py-3 text-xs uppercase tracking-wider text-ivory-100 transition-colors hover:bg-charcoal-800"
      >
        Save Changes
      </button>

    </div>

  </div>


) : activeCategory === 'website' ? (

  /* Website Settings Form */
  <div className="space-y-6 pt-8">

    {/* Website Name */}
    <div>
      <label
        htmlFor="website-name"
        className="mb-2 block text-sm font-medium"
      >
        Website Name
      </label>

      <input
        id="website-name"
        type="text"
        value={websiteSettings.websiteName}
        onChange={(event) =>
          setWebsiteSettings((previous) => ({
            ...previous,
            websiteName: event.target.value,
          }))
        }
        placeholder="Enter website name"
        className="w-full border border-charcoal-900/20 bg-white px-4 py-3 text-sm outline-none focus:border-earth-ochre"
      />
    </div>

    {/* Website Domain */}
    <div>
      <label
        htmlFor="website-domain"
        className="mb-2 block text-sm font-medium"
      >
        Website Domain
      </label>

      <input
        id="website-domain"
        type="text"
        value={websiteSettings.websiteDomain}
        onChange={(event) =>
          setWebsiteSettings((previous) => ({
            ...previous,
            websiteDomain: event.target.value,
          }))
        }
        placeholder="example.com"
        className="w-full border border-charcoal-900/20 bg-white px-4 py-3 text-sm outline-none focus:border-earth-ochre"
      />

      <p className="mt-2 text-xs text-charcoal-900/50">
        Enter your website domain without https://.
        Changing this field does not configure your domain.
      </p>
    </div>

    {/* Website Description */}
    <div>
      <label
        htmlFor="website-description"
        className="mb-2 block text-sm font-medium"
      >
        Website Description
      </label>

      <textarea
        id="website-description"
        rows={5}
        maxLength={500}
        value={websiteSettings.websiteDescription}
        onChange={(event) =>
          setWebsiteSettings((previous) => ({
            ...previous,
            websiteDescription: event.target.value,
          }))
        }
        placeholder="Enter your website description..."
        className="w-full resize-y border border-charcoal-900/20 bg-white px-4 py-3 text-sm outline-none focus:border-earth-ochre"
      />

      <p className="mt-1 text-right text-xs text-charcoal-900/50">
        {websiteSettings.websiteDescription.length}/500
        characters
      </p>
    </div>

    {/* Website Contact Email */}
    <div>
      <label
        htmlFor="website-contact-email"
        className="mb-2 block text-sm font-medium"
      >
        Website Contact Email
      </label>

      <input
        id="website-contact-email"
        type="email"
        value={websiteSettings.contactEmail}
        onChange={(event) =>
          setWebsiteSettings((previous) => ({
            ...previous,
            contactEmail: event.target.value,
          }))
        }
        placeholder="contact@example.com"
        className="w-full border border-charcoal-900/20 bg-white px-4 py-3 text-sm outline-none focus:border-earth-ochre"
      />

      <p className="mt-2 text-xs text-charcoal-900/50">
        General contact email for website enquiries.
      </p>
    </div>

    {/* Form Actions */}
    <div className="flex flex-wrap justify-end gap-3 border-t border-charcoal-900/10 pt-6">

      <button
        type="button"
        onClick={() =>
          setWebsiteSettings({
            websiteName: 'Brighton Rimba',
            websiteDomain: 'brightonrimba.vercel.app',
            websiteDescription: '',
            contactEmail: '',
          })
        }
        className="border border-charcoal-900/20 px-6 py-3 text-xs uppercase tracking-wider transition-colors hover:bg-ivory-200"
      >
        Reset
      </button>

      <button
        type="button"
        onClick={handleSaveSettings}
        className="bg-charcoal-900 px-6 py-3 text-xs uppercase tracking-wider text-ivory-100 transition-colors hover:bg-charcoal-800"
      >
        Save Changes
      </button>

    </div>

  </div>


) : activeCategory === 'social' ? (

  /* Social Media Settings Form */
  <div className="space-y-6 pt-8">

    {[
      {
        key: 'youtube',
        label: 'YouTube',
        placeholder: 'https://www.youtube.com/@username',
        description: 'Your official YouTube channel.',
      },
      {
        key: 'instagram',
        label: 'Instagram',
        placeholder: 'https://www.instagram.com/username/',
        description: 'Your official Instagram profile.',
      },
      {
        key: 'facebook',
        label: 'Facebook',
        placeholder: 'https://www.facebook.com/username',
        description: 'Your official Facebook page or profile.',
      },
      {
        key: 'linkedin',
        label: 'LinkedIn',
        placeholder: 'https://www.linkedin.com/in/username/',
        description: 'Your professional LinkedIn profile.',
      },
      {
        key: 'tiktok',
        label: 'TikTok',
        placeholder: 'https://www.tiktok.com/@username',
        description: 'Your official TikTok profile.',
      },
    ].map((platform) => {

      const field =
        platform.key as keyof typeof socialSettings;

      return (
        <div key={platform.key}>

          <label
            htmlFor={`social-${platform.key}`}
            className="mb-2 block text-sm font-medium"
          >
            {platform.label}
          </label>

          <input
            id={`social-${platform.key}`}
            type="url"
            value={socialSettings[field]}
            onChange={(event) =>
              setSocialSettings((previous) => ({
                ...previous,
                [field]: event.target.value,
              }))
            }
            placeholder={platform.placeholder}
            className="w-full border border-charcoal-900/20 bg-white px-4 py-3 text-sm outline-none focus:border-earth-ochre"
          />

          <p className="mt-2 text-xs text-charcoal-900/50">
            {platform.description}
          </p>

        </div>
      );

    })}

    {/* Social Media Information */}
    <div className="border border-earth-ochre/20 bg-earth-ochre/5 p-4">

      <p className="text-xs leading-relaxed text-charcoal-900/60">
        Enter the complete URL for each social media
        platform. Leave a field empty if the platform
        is not configured. Changes will not update
        the public website until integration is completed.
      </p>

    </div>

    {/* Form Actions */}
    <div className="flex flex-wrap justify-end gap-3 border-t border-charcoal-900/10 pt-6">

      <button
        type="button"
        onClick={() =>
          setSocialSettings({ ...defaultSocialSettings })
        }
        className="border border-charcoal-900/20 px-6 py-3 text-xs uppercase tracking-wider transition-colors hover:bg-ivory-200"
      >
        Reset
      </button>

      <button
        type="button"
        onClick={handleSaveSettings}
        className="bg-charcoal-900 px-6 py-3 text-xs uppercase tracking-wider text-ivory-100 transition-colors hover:bg-charcoal-800"
      >
        Save Changes
      </button>

    </div>

  </div>


) : activeCategory === 'podcast' ? (

  /* Podcast Settings Form */
  <div className="space-y-6 pt-8">

    {/* Podcast Name */}
    <div>
      <label
        htmlFor="podcast-name"
        className="mb-2 block text-sm font-medium"
      >
        Podcast Name
      </label>

      <input
        id="podcast-name"
        type="text"
        value={podcastSettings.podcastName}
        onChange={(event) =>
          setPodcastSettings((previous) => ({
            ...previous,
            podcastName: event.target.value,
          }))
        }
        placeholder="Enter podcast name"
        className="w-full border border-charcoal-900/20 bg-white px-4 py-3 text-sm outline-none focus:border-earth-ochre"
      />
    </div>

    {/* Podcast Description */}
    <div>
      <label
        htmlFor="podcast-description"
        className="mb-2 block text-sm font-medium"
      >
        Podcast Description
      </label>

      <textarea
        id="podcast-description"
        rows={5}
        maxLength={1000}
        value={podcastSettings.podcastDescription}
        onChange={(event) =>
          setPodcastSettings((previous) => ({
            ...previous,
            podcastDescription: event.target.value,
          }))
        }
        className="w-full resize-y border border-charcoal-900/20 bg-white px-4 py-3 text-sm outline-none focus:border-earth-ochre"
      />

      <p className="mt-1 text-right text-xs text-charcoal-900/50">
        {podcastSettings.podcastDescription.length}/1000
        characters
      </p>
    </div>

    {/* YouTube Channel */}
    <div>
      <label
        htmlFor="podcast-youtube"
        className="mb-2 block text-sm font-medium"
      >
        YouTube Channel URL
      </label>

      <input
        id="podcast-youtube"
        type="url"
        value={podcastSettings.youtubeChannel}
        onChange={(event) =>
          setPodcastSettings((previous) => ({
            ...previous,
            youtubeChannel: event.target.value,
          }))
        }
        placeholder="https://www.youtube.com/@username"
        className="w-full border border-charcoal-900/20 bg-white px-4 py-3 text-sm outline-none focus:border-earth-ochre"
      />

      <p className="mt-2 text-xs text-charcoal-900/50">
        Official YouTube channel for podcast episodes.
      </p>
    </div>

    {/* RSS Feed */}
    <div>
      <label
        htmlFor="podcast-rss"
        className="mb-2 block text-sm font-medium"
      >
        Podcast RSS Feed URL
      </label>

      <input
        id="podcast-rss"
        type="url"
        value={podcastSettings.rssFeed}
        onChange={(event) =>
          setPodcastSettings((previous) => ({
            ...previous,
            rssFeed: event.target.value,
          }))
        }
        placeholder="https://example.com/feed.xml"
        className="w-full border border-charcoal-900/20 bg-white px-4 py-3 text-sm outline-none focus:border-earth-ochre"
      />

      <p className="mt-2 text-xs text-charcoal-900/50">
        RSS feed used to distribute podcast episodes
        to supported podcast platforms.
      </p>
    </div>

    {/* Hosting Provider */}
    <div>
      <label
        htmlFor="podcast-hosting"
        className="mb-2 block text-sm font-medium"
      >
        Podcast Hosting Provider
      </label>

      <select
        id="podcast-hosting"
        value={podcastSettings.hostingProvider}
        onChange={(event) =>
          setPodcastSettings((previous) => ({
            ...previous,
            hostingProvider: event.target.value,
          }))
        }
        className="w-full border border-charcoal-900/20 bg-white px-4 py-3 text-sm outline-none focus:border-earth-ochre"
      >
        <option value="">Not configured</option>
        <option value="Buzzsprout">Buzzsprout</option>
        <option value="Transistor">Transistor</option>
        <option value="Spotify for Creators">
          Spotify for Creators
        </option>
        <option value="Other">Other</option>
      </select>
    </div>

    {/* Integration Status */}
    <div className="border border-charcoal-900/10 bg-ivory-200/40 p-5">

      <h4 className="mb-4 font-serif text-lg">
        Integration Status
      </h4>

      <div className="space-y-4">

        {[
          {
            name: 'YouTube Integration',
            description:
              'Automatic episode retrieval and popularity information.',
          },
          {
            name: 'RSS Integration',
            description:
              'Podcast distribution and portable audio feeds.',
          },
          {
            name: 'Independent Video Hosting',
            description:
              'Video hosting independent of YouTube.',
          },
        ].map((integration) => (

          <div
            key={integration.name}
            className="flex flex-wrap items-center justify-between gap-3 border-b border-charcoal-900/10 pb-4 last:border-0 last:pb-0"
          >

            <div>
              <p className="text-sm font-medium">
                {integration.name}
              </p>

              <p className="mt-1 text-xs text-charcoal-900/50">
                {integration.description}
              </p>
            </div>

            <span className="bg-amber-100 px-3 py-1 text-xs text-amber-800">
              Not Connected
            </span>

          </div>

        ))}

      </div>

    </div>

    {/* Form Actions */}
    <div className="flex flex-wrap justify-end gap-3 border-t border-charcoal-900/10 pt-6">

      <button
        type="button"
        onClick={() =>
          setPodcastSettings({ ...defaultPodcastSettings })
        }
        className="border border-charcoal-900/20 px-6 py-3 text-xs uppercase tracking-wider transition-colors hover:bg-ivory-200"
      >
        Reset
      </button>

      <button
        type="button"
        onClick={handleSaveSettings}
        className="bg-charcoal-900 px-6 py-3 text-xs uppercase tracking-wider text-ivory-100 transition-colors hover:bg-charcoal-800"
      >
        Save Changes
      </button>

    </div>

  </div>


) : activeCategory === 'contact' ? (

  /* Contact & Booking Settings Form */
  <div className="space-y-6 pt-8">

    {/* Contact Information */}
    <div>
      <h4 className="font-serif text-xl">
        Contact Information
      </h4>

      <p className="mt-2 text-sm text-charcoal-900/60">
        Manage your general contact and business information.
      </p>
    </div>

    {[
      {
        key: 'contactEmail',
        label: 'General Contact Email',
        type: 'email',
        placeholder: 'contact@example.com',
        description: 'Email address for general enquiries.',
      },
      {
        key: 'bookingEmail',
        label: 'Booking Email',
        type: 'email',
        placeholder: 'bookings@example.com',
        description: 'Preferred email address for booking enquiries.',
      },
      {
        key: 'contactNumber',
        label: 'Contact Number',
        type: 'tel',
        placeholder: '+27...',
        description: 'Include your international country code.',
      },
      {
        key: 'businessLocation',
        label: 'Business Location',
        type: 'text',
        placeholder: 'City, Country',
        description: 'Your professional or business location.',
      },
    ].map((item) => {

      const field = item.key as
        | 'contactEmail'
        | 'bookingEmail'
        | 'contactNumber'
        | 'businessLocation';

      return (
        <div key={item.key}>

          <label
            htmlFor={`contact-${item.key}`}
            className="mb-2 block text-sm font-medium"
          >
            {item.label}
          </label>

          <input
            id={`contact-${item.key}`}
            type={item.type}
            value={contactSettings[field]}
            onChange={(event) =>
              setContactSettings((previous) => ({
                ...previous,
                [field]: event.target.value,
              }))
            }
            placeholder={item.placeholder}
            className="w-full border border-charcoal-900/20 bg-white px-4 py-3 text-sm outline-none focus:border-earth-ochre"
          />

          <p className="mt-2 text-xs text-charcoal-900/50">
            {item.description}
          </p>

        </div>
      );

    })}

    {/* Booking Preferences */}
    <div className="border-t border-charcoal-900/10 pt-6">

      <h4 className="font-serif text-xl">
        Booking Preferences
      </h4>

      <p className="mt-2 text-sm text-charcoal-900/60">
        Manage your availability for speaking engagements,
        workshops and other events.
      </p>

    </div>

    {/* Booking Availability */}
    <div className="border border-charcoal-900/10 bg-ivory-200/40 p-5">

      <label className="flex cursor-pointer items-start gap-3">

        <input
          type="checkbox"
          checked={contactSettings.acceptingBookings}
          onChange={(event) =>
            setContactSettings((previous) => ({
              ...previous,
              acceptingBookings: event.target.checked,
            }))
          }
          className="mt-1 h-4 w-4 accent-charcoal-900"
        />

        <div>

          <p className="text-sm font-medium">
            Accept New Bookings
          </p>

          <p className="mt-1 text-xs leading-relaxed text-charcoal-900/60">
            Control your booking availability once
            the public website is connected to these settings.
          </p>

        </div>

      </label>

      <div className="mt-4">

        <span
          className={`px-3 py-1 text-xs ${
            contactSettings.acceptingBookings
              ? 'bg-green-100 text-green-800'
              : 'bg-red-100 text-red-800'
          }`}
        >
          {contactSettings.acceptingBookings
            ? 'Available for Bookings'
            : 'Not Available for Bookings'}
        </span>

      </div>

    </div>

    {/* Availability Message */}
    <div>

      <label
        htmlFor="booking-availability-message"
        className="mb-2 block text-sm font-medium"
      >
        Booking Availability Message
      </label>

      <textarea
        id="booking-availability-message"
        rows={5}
        maxLength={500}
        value={contactSettings.availabilityMessage}
        onChange={(event) =>
          setContactSettings((previous) => ({
            ...previous,
            availabilityMessage: event.target.value,
          }))
        }
        placeholder="Enter a message for potential clients..."
        className="w-full resize-y border border-charcoal-900/20 bg-white px-4 py-3 text-sm outline-none focus:border-earth-ochre"
      />

      <p className="mt-1 text-right text-xs text-charcoal-900/50">
        {contactSettings.availabilityMessage.length}/500
        characters
      </p>

    </div>

    {/* Booking Integration Notice */}
    <div className="border border-earth-ochre/20 bg-earth-ochre/5 p-4">

      <p className="text-xs leading-relaxed text-charcoal-900/60">
        These settings are currently for demonstration
        purposes only. Changes will not modify the existing
        booking form, email delivery or public booking
        availability until integration is completed.
      </p>

    </div>

    {/* Form Actions */}
    <div className="flex flex-wrap justify-end gap-3 border-t border-charcoal-900/10 pt-6">

      <button
        type="button"
        onClick={() =>
          setContactSettings({ ...defaultContactSettings })
        }
        className="border border-charcoal-900/20 px-6 py-3 text-xs uppercase tracking-wider transition-colors hover:bg-ivory-200"
      >
        Reset
      </button>

      <button
        type="button"
        onClick={handleSaveSettings}
        className="bg-charcoal-900 px-6 py-3 text-xs uppercase tracking-wider text-ivory-100 transition-colors hover:bg-charcoal-800"
      >
        Save Changes
      </button>

    </div>

  </div>


) : activeCategory === 'seo' ? (

  /* SEO Settings Form */
  <div className="space-y-6 pt-8">

    {/* Meta Title */}
    <div>
      <label
        htmlFor="seo-meta-title"
        className="mb-2 block text-sm font-medium"
      >
        Meta Title
      </label>

      <input
        id="seo-meta-title"
        type="text"
        maxLength={60}
        value={seoSettings.metaTitle}
        onChange={(event) =>
          setSeoSettings((previous) => ({
            ...previous,
            metaTitle: event.target.value,
          }))
        }
        placeholder="Enter website meta title"
        className="w-full border border-charcoal-900/20 bg-white px-4 py-3 text-sm outline-none focus:border-earth-ochre"
      />

      <div className="mt-2 flex justify-between gap-3">
        <p className="text-xs text-charcoal-900/50">
          Aim for a clear and descriptive title.
        </p>

        <p className="text-xs text-charcoal-900/50">
          {seoSettings.metaTitle.length}/60 characters
        </p>
      </div>
    </div>

    {/* Meta Description */}
    <div>
      <label
        htmlFor="seo-meta-description"
        className="mb-2 block text-sm font-medium"
      >
        Meta Description
      </label>

      <textarea
        id="seo-meta-description"
        rows={5}
        maxLength={160}
        value={seoSettings.metaDescription}
        onChange={(event) =>
          setSeoSettings((previous) => ({
            ...previous,
            metaDescription: event.target.value,
          }))
        }
        placeholder="Enter a short description of your website..."
        className="w-full resize-y border border-charcoal-900/20 bg-white px-4 py-3 text-sm outline-none focus:border-earth-ochre"
      />

      <div className="mt-2 flex justify-between gap-3">
        <p className="text-xs text-charcoal-900/50">
          Summarise the purpose of your website.
        </p>

        <p className="text-xs text-charcoal-900/50">
          {seoSettings.metaDescription.length}/160 characters
        </p>
      </div>
    </div>

    {/* Social Sharing Image */}
    <div>
      <label
        htmlFor="seo-sharing-image"
        className="mb-2 block text-sm font-medium"
      >
        Social Sharing Image
      </label>

      <input
        id="seo-sharing-image"
        type="text"
        value={seoSettings.sharingImage}
        onChange={(event) =>
          setSeoSettings((previous) => ({
            ...previous,
            sharingImage: event.target.value,
          }))
        }
        placeholder="Enter image URL or website image path"
        className="w-full border border-charcoal-900/20 bg-white px-4 py-3 text-sm outline-none focus:border-earth-ochre"
      />

      <p className="mt-2 text-xs leading-relaxed text-charcoal-900/50">
        Recommended image dimensions: 1200 × 630 pixels.
        This image can be displayed when your website
        is shared on supported social media platforms.
      </p>
    </div>

    {/* Search Engine Preview */}
    <div className="border border-charcoal-900/10 bg-ivory-200/40 p-5">

      <h4 className="font-serif text-lg">
        Search Engine Preview
      </h4>

      <p className="mb-5 mt-2 text-xs text-charcoal-900/50">
        An approximate preview of how your website
        could appear in search results.
      </p>

      <div className="rounded-lg border border-charcoal-900/10 bg-white p-5">

        <div className="mb-3 flex items-center gap-3">

          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100">

            <Globe className="h-5 w-5 text-gray-600" />

          </div>

          <div className="min-w-0">

            <p className="break-words text-sm text-gray-800">
              {websiteSettings.websiteName || 'Website Name'}
            </p>

            <p className="break-all text-xs text-gray-500">
              https://{websiteSettings.websiteDomain || 'example.com'}
            </p>

          </div>

        </div>

        <h5 className="break-words text-lg font-medium text-blue-800">
          {seoSettings.metaTitle || 'Your Website Title'}
        </h5>

        <p className="mt-2 break-words text-sm leading-relaxed text-gray-600">
          {seoSettings.metaDescription ||
            'Your website description will appear here.'}
        </p>

      </div>

    </div>

    {/* Search Engine Indexing */}
    <div className="border border-charcoal-900/10 bg-ivory-200/40 p-5">

      <label className="flex cursor-pointer items-start gap-3">

        <input
          type="checkbox"
          checked={seoSettings.allowIndexing}
          onChange={(event) =>
            setSeoSettings((previous) => ({
              ...previous,
              allowIndexing: event.target.checked,
            }))
          }
          className="mt-1 h-4 w-4 accent-charcoal-900"
        />

        <div>

          <p className="text-sm font-medium">
            Allow Search Engine Indexing
          </p>

          <p className="mt-1 text-xs leading-relaxed text-charcoal-900/60">
            Allow search engines to discover and index
            the public website once integration is completed.
          </p>

        </div>

      </label>

      <div className="mt-4">

        <span
          className={`px-3 py-1 text-xs ${
            seoSettings.allowIndexing
              ? 'bg-green-100 text-green-800'
              : 'bg-amber-100 text-amber-800'
          }`}
        >
          {seoSettings.allowIndexing
            ? 'Indexing Enabled (Preview)'
            : 'Indexing Disabled (Preview)'}
        </span>

      </div>

    </div>

    {/* SEO Integration Notice */}
    <div className="border border-earth-ochre/20 bg-earth-ochre/5 p-4">

      <p className="text-xs leading-relaxed text-charcoal-900/60">
        These SEO settings are currently for demonstration
        purposes only. Changes will not modify the public
        website metadata, search engine indexing or social
        sharing information until integration is completed.
      </p>

    </div>

    {/* Form Actions */}
    <div className="flex flex-wrap justify-end gap-3 border-t border-charcoal-900/10 pt-6">

      <button
        type="button"
        onClick={() =>
          setSeoSettings({ ...defaultSeoSettings })
        }
        className="border border-charcoal-900/20 px-6 py-3 text-xs uppercase tracking-wider transition-colors hover:bg-ivory-200"
      >
        Reset
      </button>

      <button
        type="button"
        onClick={handleSaveSettings}
        className="bg-charcoal-900 px-6 py-3 text-xs uppercase tracking-wider text-ivory-100 transition-colors hover:bg-charcoal-800"
      >
        Save Changes
      </button>

    </div>

  </div>

) : (

  /* Other Settings Placeholders */





  <div className="py-12 text-center">

    <ActiveIcon className="mx-auto mb-4 h-10 w-10 text-earth-ochre" />

    <h4 className="font-serif text-xl">
      {selectedCategory.label} Configuration
    </h4>

    <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-charcoal-900/60">
      {activeCategory === 'security' ||
      activeCategory === 'backups'
        ? 'This configuration requires backend integration and will become available once the required services are connected.'
        : 'The configuration fields for this section will be implemented in the next development stage.'}
    </p>

  </div>

)}


        </div>

      </div>

      {/* Development Notice */}
      <div className="mt-6 border border-earth-ochre/20 bg-earth-ochre/5 p-4">

        <p className="text-xs leading-relaxed text-charcoal-900/60">

          <span className="font-medium text-charcoal-900">
            Development Notice:
          </span>{' '}

          This settings interface is currently a local
          development preview. Changes will not affect
          the live website until backend integration
          is completed.

        </p>

      </div>

    </div>
  );
}
