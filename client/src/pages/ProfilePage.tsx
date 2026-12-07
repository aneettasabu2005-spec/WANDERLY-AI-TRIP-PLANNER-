import { useEffect, useState } from 'react';
import {
  Bell,
  CalendarRange,
  Check,
  Clock3,
  Compass,
  Eye,
  EyeOff,
  Globe2,
  Info,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  Save,
  ShieldCheck,
  Sparkles,
  User as UserIcon,
  Wallet,
} from 'lucide-react';
import { api, ApiError } from '../lib/api';
import type { TripSummary } from '../types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PageLoader } from '../components/ProtectedRoute';
import { INTERESTS, PACE_OPTIONS, TRAVEL_STYLES } from '../lib/constants';
import { cn, formatMoney, initials } from '../lib/format';

const CURRENCIES = [
  { value: 'USD', label: 'USD · US Dollar' },
  { value: 'EUR', label: 'EUR · Euro' },
  { value: 'GBP', label: 'GBP · British Pound' },
  { value: 'CAD', label: 'CAD · Canadian Dollar' },
  { value: 'AUD', label: 'AUD · Australian Dollar' },
  { value: 'JPY', label: 'JPY · Japanese Yen' },
  { value: 'INR', label: 'INR · Indian Rupee' },
];

function memberSince(createdAt?: string) {
  if (!createdAt) return 'Recently joined';
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return 'Recently joined';
  return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(date);
}

function SectionHeading({
  icon: Icon,
  eyebrow,
  title,
  description,
}: {
  icon: typeof UserIcon;
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-sky-50 text-sky-600">
        <Icon size={18} />
      </span>
      <div>
        <p className="text-[9px] font-extrabold uppercase tracking-[0.15em] text-sky-700">{eyebrow}</p>
        <h2 className="mt-0.5 text-lg font-bold tracking-[-0.02em] text-navy-950">{title}</h2>
        <p className="mt-0.5 text-[11px] leading-relaxed text-navy-400">{description}</p>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const { user, setUser, signOut } = useAuth();
  const { toast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [homeCity, setHomeCity] = useState(user?.homeCity || '');
  const [styles, setStyles] = useState<string[]>(user?.preferences?.styles || []);
  const [interests, setInterests] = useState<string[]>(user?.preferences?.interests || []);
  const [currency, setCurrency] = useState(user?.preferences?.currency || 'USD');
  const [pace, setPace] = useState(user?.preferences?.pace || 'Balanced');
  const [notifications, setNotifications] = useState(Boolean(user?.preferences?.notifications));

  const [profileError, setProfileError] = useState('');
  const [preferencesError, setPreferencesError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPreferences, setSavingPreferences] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [trips, setTrips] = useState<TripSummary[]>([]);
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    document.title = 'Profile & preferences · Wanderly';
    return () => {
      document.title = 'Wanderly — AI Travel Planner';
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setHomeCity(user.homeCity || '');
    setStyles(user.preferences?.styles || []);
    setInterests(user.preferences?.interests || []);
    setCurrency(user.preferences?.currency || 'USD');
    setPace(user.preferences?.pace || 'Balanced');
    setNotifications(Boolean(user.preferences?.notifications));
  }, [user]);

  useEffect(() => {
    let active = true;
    api
      .trips()
      .then((response) => {
        if (active) setTrips(response.trips);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setStatsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!user) return <PageLoader label="Opening your profile" />;

  const countries = new Set(trips.map((trip) => trip.country)).size;
  const daysPlanned = trips.reduce((total, trip) => total + trip.daysCount, 0);
  const totalValue = trips.reduce((total, trip) => total + trip.estimatedTotal, 0);
  const firstName = user.name.split(' ')[0];

  const toggleStyle = (style: string) => {
    setStyles((current) => (current.includes(style) ? current.filter((item) => item !== style) : [...current, style]));
  };

  const toggleInterest = (interest: string) => {
    setInterests((current) => (current.includes(interest) ? current.filter((item) => item !== interest) : [...current, interest]));
  };

  const handleProfileSave = async () => {
    if (name.trim().length < 2) {
      setProfileError('Please enter your full name.');
      return;
    }
    setSavingProfile(true);
    setProfileError('');
    try {
      const response = await api.updateProfile({ name: name.trim(), homeCity: homeCity.trim() });
      setUser(response.user);
      toast('Your details are up to date.');
    } catch (saveError) {
      setProfileError(saveError instanceof ApiError ? saveError.message : 'Could not update your profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePreferencesSave = async () => {
    setSavingPreferences(true);
    setPreferencesError('');
    try {
      const response = await api.updateProfile({
        preferences: { styles, interests, currency, pace, notifications },
      });
      setUser(response.user);
      toast('Travel preferences saved. The planner will use them.');
    } catch (saveError) {
      setPreferencesError(saveError instanceof ApiError ? saveError.message : 'Could not save your preferences.');
    } finally {
      setSavingPreferences(false);
    }
  };

  const handlePasswordSave = async () => {
    if (!currentPassword) {
      setPasswordError('Enter your current password.');
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError('Your new password needs at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('The new passwords do not match.');
      return;
    }
    if (newPassword === currentPassword) {
      setPasswordError('Choose a new password that is different from the current one.');
      return;
    }
    setSavingPassword(true);
    setPasswordError('');
    try {
      await api.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast('Password updated successfully.');
    } catch (saveError) {
      setPasswordError(saveError instanceof ApiError ? saveError.message : 'Could not update your password.');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="bg-[#f7fafc] pb-20">
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-950 pb-32 pt-32 text-white sm:pb-36 sm:pt-40">
        <img src="/images/destinations/travel-map.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/90 to-navy-950/50" />
        <div className="absolute inset-0 bg-grid-fade bg-[size:64px_64px] opacity-25" />
        <div className="noise-overlay absolute inset-0" />

        <div className="container-wide relative">
          <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
            <div className="flex items-end gap-5">
              <span
                className="grid h-20 w-20 shrink-0 place-items-center rounded-[26px] text-2xl font-extrabold text-navy-950 shadow-lift ring-4 ring-white/10 sm:h-24 sm:w-24 sm:text-3xl"
                style={{ backgroundColor: user.avatarColor || '#06bdf1' }}
              >
                {initials(user.name)}
              </span>
              <div className="pb-1">
                <span className="eyebrow-light"><UserIcon size={12} /> Your travel profile</span>
                <h1 className="mt-2 text-[36px] font-medium leading-[1.02] text-white sm:text-[48px]">
                  Hello, <span className="display-italic text-sky-200">{firstName}.</span>
                </h1>
                <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-white/55">
                  <span className="flex items-center gap-1.5"><Mail size={11} /> {user.email}</span>
                  <span className="flex items-center gap-1.5"><MapPin size={11} /> {user.homeCity || 'Home city not set'}</span>
                  <span className="flex items-center gap-1.5"><Sparkles size={11} className="text-teal-300" /> Member since {memberSince(user.createdAt)}</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={signOut}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/8 px-5 py-3 text-sm font-bold text-white/75 backdrop-blur-md transition hover:bg-white/15 hover:text-white"
            >
              <LogOut size={15} /> Sign out
            </button>
          </div>
        </div>
      </section>

      <div className="container-wide relative -mt-20">
        {/* Stats */}
        <div className="grid gap-3 rounded-[26px] border border-white/80 bg-white p-4 shadow-soft sm:grid-cols-4 sm:p-5">
          {[
            { label: 'Saved trips', value: statsLoading ? '—' : String(trips.length), sub: 'In your journal', icon: CalendarRange },
            { label: 'Countries', value: statsLoading ? '—' : String(countries), sub: 'Places explored', icon: Globe2 },
            { label: 'Days planned', value: statsLoading ? '—' : String(daysPlanned), sub: 'Thoughtfully shaped', icon: Clock3 },
            { label: 'Travel value', value: statsLoading ? '—' : formatMoney(totalValue, 'USD', true), sub: 'Estimated total', icon: Wallet },
          ].map((stat) => (
            <div key={stat.label} className="flex items-center gap-3 rounded-2xl bg-navy-50/60 p-3.5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-sky-600 shadow-sm"><stat.icon size={17} /></span>
              <div className="min-w-0">
                <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-navy-400">{stat.label}</p>
                <p className="mt-0.5 truncate text-lg font-extrabold text-navy-950">{stat.value}</p>
                <p className="truncate text-[9px] text-navy-400">{stat.sub}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 grid items-start gap-5 lg:grid-cols-[1fr_340px] lg:gap-6">
          {/* Main forms */}
          <div className="min-w-0 space-y-5">
            {/* Personal details */}
            <section className="rounded-[26px] border border-navy-100 bg-white p-5 sm:p-6">
              <SectionHeading
                icon={UserIcon}
                eyebrow="Personal details"
                title="The person behind the passport"
                description="This is how Wanderly addresses you and where your journeys tend to begin."
              />

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="profile-name" className="label">Full name</label>
                  <div className="relative">
                    <UserIcon size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-navy-400" />
                    <input
                      id="profile-name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      className="input-field pl-11"
                      maxLength={70}
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="profile-city" className="label">Home city</label>
                  <div className="relative">
                    <MapPin size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-navy-400" />
                    <input
                      id="profile-city"
                      type="text"
                      autoComplete="address-level2"
                      value={homeCity}
                      onChange={(event) => setHomeCity(event.target.value)}
                      placeholder="Where do you usually fly from?"
                      className="input-field pl-11"
                      maxLength={100}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl bg-navy-50/70 px-4 py-3">
                <Mail size={14} className="shrink-0 text-navy-400" />
                <span className="text-[11px] font-semibold text-navy-700">{user.email}</span>
                <span className="ml-auto rounded-full bg-white px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide text-navy-400">Sign-in email</span>
              </div>

              {profileError && (
                <div className="mt-4 rounded-xl border border-rose-100 bg-rose-50 px-3.5 py-2.5 text-[11px] font-medium text-rose-700">{profileError}</div>
              )}

              <div className="mt-5 flex justify-end border-t border-navy-100 pt-4">
                <button type="button" onClick={handleProfileSave} disabled={savingProfile} className="btn-primary !py-3">
                  {savingProfile ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                  {savingProfile ? 'Saving…' : 'Save details'}
                </button>
              </div>
            </section>

            {/* Preferences */}
            <section className="rounded-[26px] border border-navy-100 bg-white p-5 sm:p-6">
              <SectionHeading
                icon={Compass}
                eyebrow="Travel preferences"
                title="How you like to go"
                description="We use these as thoughtful defaults when you start a new itinerary."
              />

              <div className="mt-5">
                <span className="label">Favourite travel styles</span>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {TRAVEL_STYLES.map((item) => {
                    const active = styles.includes(item.name);
                    return (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => toggleStyle(item.name)}
                        className={cn(
                          'relative flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-[11px] font-bold transition',
                          active
                            ? 'border-sky-400 bg-sky-50 text-navy-950 ring-1 ring-sky-100'
                            : 'border-navy-100 text-navy-600 hover:border-sky-200',
                        )}
                        aria-pressed={active}
                      >
                        <item.icon size={14} className={active ? 'text-sky-600' : 'text-navy-400'} />
                        {item.name}
                        {active && <Check size={11} className="ml-auto text-sky-600" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5">
                <div className="flex items-end justify-between">
                  <span className="label !mb-0">Interests</span>
                  <span className="mb-2 text-[9px] font-semibold text-navy-400">Used to personalise your days</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {INTERESTS.map((item) => {
                    const active = interests.includes(item.name);
                    return (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => toggleInterest(item.name)}
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-bold transition',
                          active
                            ? 'border-teal-400 bg-teal-50 text-teal-800'
                            : 'border-navy-200 text-navy-500 hover:border-teal-200',
                        )}
                        aria-pressed={active}
                      >
                        <item.icon size={11} />
                        {item.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="profile-currency" className="label">Preferred currency</label>
                  <select
                    id="profile-currency"
                    value={currency}
                    onChange={(event) => setCurrency(event.target.value)}
                    className="select-field"
                  >
                    {CURRENCIES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="profile-pace" className="label">Usual pace</label>
                  <select
                    id="profile-pace"
                    value={pace}
                    onChange={(event) => setPace(event.target.value)}
                    className="select-field"
                  >
                    {PACE_OPTIONS.map((item) => <option key={item} value={item}>{item}</option>)}
                  </select>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-4 rounded-2xl border border-navy-100 bg-[#fbfdfe] px-4 py-3.5">
                <div className="flex items-start gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-600"><Bell size={14} /></span>
                  <div>
                    <p className="text-[11px] font-bold text-navy-900">Gentle travel nudges</p>
                    <p className="mt-0.5 text-[10px] leading-relaxed text-navy-400">Seasonal ideas, trip reminders and the occasional beautiful place.</p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={notifications}
                  aria-label="Toggle travel notifications"
                  onClick={() => setNotifications((value) => !value)}
                  className={cn(
                    'relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300',
                    notifications ? 'bg-teal-500' : 'bg-navy-200',
                  )}
                >
                  <span className={cn('absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-all duration-300', notifications ? 'left-6' : 'left-1')} />
                </button>
              </div>

              {preferencesError && (
                <div className="mt-4 rounded-xl border border-rose-100 bg-rose-50 px-3.5 py-2.5 text-[11px] font-medium text-rose-700">{preferencesError}</div>
              )}

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-navy-100 pt-4">
                <p className="flex items-center gap-1.5 text-[10px] text-navy-400">
                  <Info size={11} className="shrink-0" /> The first style becomes your planner default.
                </p>
                <button type="button" onClick={handlePreferencesSave} disabled={savingPreferences} className="btn-primary shrink-0 !py-3">
                  {savingPreferences ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                  {savingPreferences ? 'Saving…' : 'Save preferences'}
                </button>
              </div>
            </section>

            {/* Security */}
            <section className="rounded-[26px] border border-navy-100 bg-white p-5 sm:p-6">
              <SectionHeading
                icon={KeyRound}
                eyebrow="Security"
                title="Keep your journal private"
                description="A fresh password is a good habit. Your trips stay visible only to you."
              />

              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="current-password" className="label">Current password</label>
                  <input
                    id="current-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                    className="input-field"
                    placeholder="••••••••"
                  />
                </div>
                <div>
                  <label htmlFor="new-password" className="label">New password</label>
                  <input
                    id="new-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    className="input-field"
                    placeholder="At least 8 characters"
                  />
                </div>
                <div>
                  <label htmlFor="confirm-password" className="label">Confirm new</label>
                  <input
                    id="confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    className="input-field"
                    placeholder="Repeat new password"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-bold text-navy-400 transition hover:text-navy-700"
              >
                {showPassword ? <EyeOff size={12} /> : <Eye size={12} />}
                {showPassword ? 'Hide passwords' : 'Show passwords'}
              </button>

              {passwordError && (
                <div className="mt-4 rounded-xl border border-rose-100 bg-rose-50 px-3.5 py-2.5 text-[11px] font-medium text-rose-700">{passwordError}</div>
              )}

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-navy-100 pt-4">
                <p className="flex items-center gap-1.5 text-[10px] text-navy-400">
                  <ShieldCheck size={12} className="shrink-0 text-teal-500" /> Encrypted, never shared.
                </p>
                <button type="button" onClick={handlePasswordSave} disabled={savingPassword} className="btn-primary shrink-0 !py-3">
                  {savingPassword ? <Loader2 size={15} className="animate-spin" /> : <KeyRound size={15} />}
                  {savingPassword ? 'Updating…' : 'Update password'}
                </button>
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-[26px] border border-navy-100 bg-white">
              <div className="relative h-28">
                <img src="/images/destinations/travel-auth.jpg" alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 to-navy-950/10" />
                <span className="absolute bottom-3 left-4 text-[9px] font-bold uppercase tracking-[0.15em] text-white/60">Wanderly member</span>
              </div>
              <div className="p-5">
                <div className="flex items-center gap-3">
                  <span
                    className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-sm font-extrabold text-navy-950"
                    style={{ backgroundColor: user.avatarColor || '#06bdf1' }}
                  >
                    {initials(user.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-navy-950">{user.name}</p>
                    <p className="truncate text-[10px] text-navy-400">{user.email}</p>
                  </div>
                </div>
                <div className="mt-4 space-y-2.5 border-t border-navy-100 pt-4">
                  {[
                    { icon: MapPin, label: 'Home city', value: user.homeCity || 'Not set' },
                    { icon: Sparkles, label: 'Member since', value: memberSince(user.createdAt) },
                    { icon: Globe2, label: 'Currency', value: user.preferences?.currency || 'USD' },
                    { icon: Clock3, label: 'Pace', value: user.preferences?.pace || 'Balanced' },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-2.5">
                      <item.icon size={12} className="shrink-0 text-sky-500" />
                      <span className="flex-1 text-[10px] text-navy-400">{item.label}</span>
                      <span className="max-w-[55%] truncate text-right text-[10px] font-bold text-navy-800">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-[26px] border border-navy-100 bg-white p-5">
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-teal-50 text-teal-600"><Compass size={15} /></span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-navy-400">Travel fingerprint</p>
                  <p className="text-[11px] font-bold text-navy-900">What you gravitate toward</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {[...styles, ...interests].length ? (
                  <>
                    {styles.map((style) => (
                      <span key={`style-${style}`} className="rounded-full bg-navy-950 px-2.5 py-1 text-[9px] font-bold text-white">{style}</span>
                    ))}
                    {interests.map((interest) => (
                      <span key={`interest-${interest}`} className="rounded-full bg-sky-50 px-2.5 py-1 text-[9px] font-bold text-sky-700">{interest}</span>
                    ))}
                  </>
                ) : (
                  <p className="text-[10px] leading-relaxed text-navy-400">Choose a few styles and interests above — we will use them to shape your next itinerary.</p>
                )}
              </div>
            </div>

            <div className="rounded-[26px] border border-sky-100 bg-gradient-to-br from-sky-50 via-white to-teal-50/50 p-5">
              <div className="flex items-center gap-2 text-sky-700">
                <Sparkles size={14} />
                <span className="text-[9px] font-extrabold uppercase tracking-[0.14em]">A small reminder</span>
              </div>
              <p className="mt-2.5 font-display text-[17px] leading-snug text-navy-900">
                The best trips are not always the longest ones.
              </p>
              <p className="mt-1.5 text-[10px] leading-relaxed text-navy-400">
                Five well-paced days, a good neighbourhood and one long lunch can be enough to change a year.
              </p>
            </div>

            <div className="rounded-[26px] border border-navy-100 bg-white p-5">
              <div className="flex items-start gap-2.5">
                <ShieldCheck size={16} className="mt-0.5 shrink-0 text-teal-500" />
                <div>
                  <p className="text-[11px] font-bold text-navy-900">Your data, held lightly</p>
                  <p className="mt-1 text-[10px] leading-relaxed text-navy-400">
                    Your profile and itineraries are private to your account. We never sell your travel plans.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={signOut}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border border-rose-100 py-2.5 text-[10px] font-bold text-rose-700 transition hover:bg-rose-50"
              >
                <LogOut size={12} /> Sign out of this device
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
