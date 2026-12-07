import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CalendarRange,
  Clock3,
  Compass,
  Globe2,
  MapPin,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Users,
  Wallet,
} from 'lucide-react';
import { api, ApiError } from '../lib/api';
import type { SavedTrip, TripSummary } from '../types';
import { useToast } from '../context/ToastContext';
import { EditTripModal, type EditableTrip } from '../components/EditTripModal';
import { ConfirmDialog } from '../components/Modal';
import { GENERIC_IMAGE, INTEREST_ICON_MAP, STYLE_ICON_MAP } from '../lib/constants';
import { cn, daysUntil, formatDateRange, formatMoney, todayIso } from '../lib/format';

type FilterValue = 'all' | 'upcoming' | 'past';
type SortValue = 'soonest' | 'newest';

function tripStatus(trip: TripSummary) {
  const today = todayIso();
  if (trip.endDate < today) {
    return { label: 'Past journey', className: 'bg-white/15 text-white/75' };
  }
  if (trip.startDate <= today && trip.endDate >= today) {
    return { label: 'Happening now', className: 'bg-teal-300 text-navy-950' };
  }
  const days = daysUntil(trip.startDate);
  return {
    label: days === 1 ? 'Tomorrow' : `In ${days} days`,
    className: 'bg-sky-300 text-navy-950',
  };
}

function TripsSkeleton() {
  return (
    <div className="pt-[74px]">
      <div className="skeleton h-[340px] w-full rounded-none" />
      <div className="container-wide -mt-16 relative space-y-4">
        <div className="grid gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => <div key={index} className="skeleton h-24 rounded-2xl" />)}
        </div>
        <div className="skeleton h-16 rounded-2xl" />
        <div className="skeleton h-56 rounded-[26px]" />
        <div className="skeleton h-56 rounded-[26px]" />
      </div>
    </div>
  );
}

export default function TripsPage() {
  const { toast } = useToast();
  const [trips, setTrips] = useState<TripSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterValue>('all');
  const [sort, setSort] = useState<SortValue>('soonest');
  const [editing, setEditing] = useState<TripSummary | null>(null);
  const [deleting, setDeleting] = useState<TripSummary | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .trips()
      .then((response) => {
        if (active) {
          setTrips(response.trips);
          setError('');
        }
      })
      .catch((loadError) => {
        if (active) setError(loadError instanceof ApiError ? loadError.message : 'Could not load your trips.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    document.title = 'My trips · Wanderly';
    return () => {
      document.title = 'Wanderly — AI Travel Planner';
    };
  }, []);

  const today = todayIso();
  const upcomingTrips = trips.filter((trip) => trip.endDate >= today);
  const pastTrips = trips.filter((trip) => trip.endDate < today);
  const countries = new Set(trips.map((trip) => trip.country)).size;
  const totalDays = trips.reduce((total, trip) => total + trip.daysCount, 0);
  const totalValue = trips.reduce((total, trip) => total + trip.estimatedTotal, 0);

  const nextTrip = useMemo(
    () => [...upcomingTrips].sort((a, b) => a.startDate.localeCompare(b.startDate))[0] || null,
    [upcomingTrips],
  );

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const results = trips.filter((trip) => {
      if (filter === 'upcoming' && trip.endDate < today) return false;
      if (filter === 'past' && trip.endDate >= today) return false;
      if (!normalizedQuery) return true;
      return [trip.title, trip.destination, trip.country, trip.style, ...trip.interests]
        .join(' ')
        .toLowerCase()
        .includes(normalizedQuery);
    });

    return [...results].sort((a, b) => {
      if (sort === 'newest') return b.createdAt.localeCompare(a.createdAt);
      const aUpcoming = a.endDate >= today;
      const bUpcoming = b.endDate >= today;
      if (aUpcoming !== bUpcoming) return aUpcoming ? -1 : 1;
      return aUpcoming ? a.startDate.localeCompare(b.startDate) : b.startDate.localeCompare(a.startDate);
    });
  }, [trips, query, filter, sort, today]);

  const tabs: { value: FilterValue; label: string; count: number }[] = [
    { value: 'all', label: 'All trips', count: trips.length },
    { value: 'upcoming', label: 'Upcoming', count: upcomingTrips.length },
    { value: 'past', label: 'Past', count: pastTrips.length },
  ];

  const editable: EditableTrip | null = editing
    ? {
        id: editing.id,
        title: editing.title,
        travelers: editing.travelers,
        budgetTarget: editing.budgetTarget,
        style: editing.style,
        interests: editing.interests,
      }
    : null;

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await api.deleteTrip(deleting.id);
      setTrips((current) => current.filter((trip) => trip.id !== deleting.id));
      toast('Trip removed from your journal.');
      setDeleting(null);
    } catch (deleteError) {
      toast(deleteError instanceof ApiError ? deleteError.message : 'Could not delete this trip.', 'error');
    } finally {
      setDeleteBusy(false);
    }
  };

  if (loading) return <TripsSkeleton />;

  return (
    <div className="bg-[#f7fafc] pb-20">
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-950 pb-32 pt-32 text-white sm:pb-36 sm:pt-40">
        <img src="/images/destinations/travel-map.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/88 to-navy-950/45" />
        <div className="absolute inset-0 bg-grid-fade bg-[size:64px_64px] opacity-25" />
        <div className="noise-overlay absolute inset-0" />

        <div className="container-wide relative flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <span className="eyebrow-light"><Compass size={12} /> Your travel journal</span>
            <h1 className="mt-3 text-[40px] font-medium leading-[1.02] text-white sm:text-[56px]">
              Every trip,
              <br />
              <span className="display-italic text-sky-200">in one place.</span>
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/55">
              Itineraries you have shaped, journeys still ahead and the little plans you will want to
              remember. Everything stays right here.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row">
            <Link to="/planner" className="btn-sky">
              <Plus size={16} /> Plan a new trip
            </Link>
            <Link
              to="/explore"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/10"
            >
              Find inspiration
            </Link>
          </div>
        </div>
      </section>

      <div className="container-wide relative -mt-20">
        {/* Stats */}
        <div className="grid gap-3 rounded-[26px] border border-white/80 bg-white p-4 shadow-soft sm:grid-cols-4 sm:p-5">
          {[
            { label: 'Saved trips', value: String(trips.length), sub: `${upcomingTrips.length} still ahead`, icon: CalendarRange },
            { label: 'Countries', value: String(countries), sub: 'Across your journal', icon: Globe2 },
            { label: 'Days planned', value: String(totalDays), sub: 'Of thoughtful itineraries', icon: CalendarDays },
            { label: 'Planned value', value: formatMoney(totalValue, 'USD', true), sub: 'Estimated across trips', icon: Wallet },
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

        {error && (
          <div className="mt-4 rounded-2xl border border-rose-100 bg-rose-50 px-5 py-4 text-sm font-medium text-rose-700">{error}</div>
        )}

        {nextTrip && (
          <Link
            to={`/trips/${nextTrip.id}`}
            className="group mt-4 flex flex-col overflow-hidden rounded-[26px] border border-sky-100 bg-gradient-to-r from-sky-50 via-white to-teal-50/60 transition hover:border-sky-200 hover:shadow-soft sm:flex-row sm:items-center"
          >
            <div className="relative h-32 w-full shrink-0 overflow-hidden sm:h-auto sm:w-48 sm:self-stretch">
              <img
                src={nextTrip.image || GENERIC_IMAGE}
                alt=""
                onError={(event) => {
                  (event.currentTarget as HTMLImageElement).src = GENERIC_IMAGE;
                }}
                className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-navy-950/30 to-transparent" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-[0.16em] text-sky-700">
                  <Sparkles size={10} /> Next departure
                </p>
                <p className="mt-1 truncate text-lg font-bold text-navy-950">{nextTrip.title}</p>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-navy-500">
                  <span className="flex items-center gap-1"><MapPin size={10} /> {nextTrip.destination}, {nextTrip.country}</span>
                  <span className="flex items-center gap-1"><CalendarDays size={10} /> {nextTrip.dateRange}</span>
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <div className="text-right">
                  <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-navy-400">
                    {nextTrip.startDate <= today ? 'You are there' : 'Countdown'}
                  </p>
                  <p className="text-sm font-extrabold text-navy-950">
                    {nextTrip.startDate <= today ? 'In the moment' : `${daysUntil(nextTrip.startDate)} days`}
                  </p>
                </div>
                <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-sky-600 shadow-sm transition group-hover:bg-navy-950 group-hover:text-white">
                  <ArrowRight size={15} />
                </span>
              </div>
            </div>
          </Link>
        )}

        {/* Controls */}
        <div className="mt-5 flex flex-col gap-3 rounded-[22px] border border-navy-100 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setFilter(tab.value)}
                className={cn(
                  'flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] font-bold transition',
                  filter === tab.value ? 'bg-navy-950 text-white' : 'text-navy-500 hover:bg-navy-50 hover:text-navy-900',
                )}
                aria-pressed={filter === tab.value}
              >
                {tab.label}
                <span className={cn('rounded-full px-1.5 py-0.5 text-[9px] font-extrabold', filter === tab.value ? 'bg-white/15 text-white/70' : 'bg-navy-50 text-navy-400')}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative">
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-navy-400" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search your trips"
                aria-label="Search trips"
                className="h-10 w-full rounded-full border border-navy-200 bg-[#fbfdfe] pl-9 pr-4 text-[11px] font-semibold text-navy-900 placeholder:font-medium placeholder:text-navy-400 focus:border-sky-400 focus:ring-4 focus:ring-sky-100 sm:w-52"
              />
            </div>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as SortValue)}
              className="h-10 cursor-pointer rounded-full border border-navy-200 bg-white px-3.5 text-[11px] font-bold text-navy-800 transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
              aria-label="Sort trips"
            >
              <option value="soonest">Soonest first</option>
              <option value="newest">Recently added</option>
            </select>
          </div>
        </div>

        {/* Trip list */}
        {trips.length === 0 ? (
          <div className="mt-5 overflow-hidden rounded-[28px] border border-navy-100 bg-white">
            <div className="grid md:grid-cols-[.9fr_1.1fr]">
              <div className="relative min-h-[240px]">
                <img src="/images/destinations/travel-generic.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-navy-950/20 to-transparent" />
                <div className="absolute inset-x-5 bottom-5">
                  <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-white/55">The first page</p>
                  <p className="font-display text-2xl text-white">Your journal is waiting.</p>
                </div>
              </div>
              <div className="flex flex-col justify-center p-6 sm:p-9">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sky-50 text-sky-600"><Compass size={21} /></span>
                <h2 className="mt-4 text-2xl font-semibold tracking-[-0.03em] text-navy-950">No trips saved yet.</h2>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-navy-500">
                  Tell us where you are dreaming of, and Wanderly will shape the days, the budget and the map around you.
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  <Link to="/planner" className="btn-primary"><Sparkles size={15} /> Plan my first trip</Link>
                  <Link to="/explore" className="btn-secondary">Browse destinations</Link>
                </div>
              </div>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-5 rounded-[26px] border border-navy-100 bg-white px-6 py-14 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-navy-50 text-sky-500">
              <Search size={23} />
            </span>
            <h2 className="mt-4 text-lg font-bold text-navy-950">No trips match that search.</h2>
            <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-navy-500">
              Try a different destination or switch back to all trips.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setFilter('all');
              }}
              className="btn-secondary mt-5 !py-2.5"
            >
              Show all trips
            </button>
          </div>
        ) : (
          <div className="mt-5 space-y-3.5">
            {filtered.map((trip) => {
              const status = tripStatus(trip);
              const StyleIcon = STYLE_ICON_MAP[trip.style] || Compass;
              const usage = trip.budgetTarget > 0 ? Math.round((trip.estimatedTotal / trip.budgetTarget) * 100) : 0;
              const overBudget = usage > 100;
              return (
                <article key={trip.id} className="group overflow-hidden rounded-[26px] border border-navy-100 bg-white transition-all duration-300 hover:border-navy-200 hover:shadow-soft">
                  <div className="flex flex-col sm:flex-row">
                    <Link to={`/trips/${trip.id}`} className="relative h-48 shrink-0 overflow-hidden sm:h-auto sm:w-60">
                      <img
                        src={trip.image || GENERIC_IMAGE}
                        alt={`${trip.destination}, ${trip.country}`}
                        loading="lazy"
                        onError={(event) => {
                          (event.currentTarget as HTMLImageElement).src = GENERIC_IMAGE;
                        }}
                        className="h-full w-full object-cover transition duration-[900ms] group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-navy-950/55 via-transparent to-navy-950/10" />
                      <span className={cn('absolute left-3.5 top-3.5 rounded-full px-2.5 py-1.5 text-[9px] font-extrabold uppercase tracking-[0.08em] backdrop-blur-md', status.className)}>
                        {status.label}
                      </span>
                      <span className="absolute bottom-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold text-navy-900 backdrop-blur-md">
                        <MapPin size={10} className="text-sky-600" /> {trip.country}
                      </span>
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 rounded-full bg-navy-50 px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-navy-500">
                              <StyleIcon size={10} className="text-sky-500" /> {trip.style}
                            </span>
                            {trip.interests.slice(0, 2).map((interest) => {
                              const Icon = INTEREST_ICON_MAP[interest] || Sparkles;
                              return (
                                <span key={interest} className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-1 text-[9px] font-bold text-sky-700">
                                  <Icon size={9} /> {interest}
                                </span>
                              );
                            })}
                          </div>
                          <Link to={`/trips/${trip.id}`} className="mt-2 block truncate text-lg font-bold tracking-[-0.02em] text-navy-950 transition hover:text-sky-700 sm:text-xl">
                            {trip.title}
                          </Link>
                          <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-navy-400">
                            <span className="flex items-center gap-1"><CalendarDays size={10} /> {trip.dateRange}</span>
                            <span className="flex items-center gap-1"><Users size={10} /> {trip.travelers} {trip.travelers === 1 ? 'traveller' : 'travellers'}</span>
                            <span className="flex items-center gap-1"><Clock3 size={10} /> {trip.daysCount} days</span>
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setEditing(trip)}
                            className="grid h-8 w-8 place-items-center rounded-full text-navy-400 transition hover:bg-navy-50 hover:text-navy-900"
                            aria-label={`Edit ${trip.title}`}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleting(trip)}
                            className="grid h-8 w-8 place-items-center rounded-full text-navy-400 transition hover:bg-rose-50 hover:text-rose-600"
                            aria-label={`Delete ${trip.title}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
                        <div className="min-w-[170px] flex-1">
                          <div className="flex items-center justify-between text-[9px] font-semibold text-navy-400">
                            <span>Est. {formatMoney(trip.estimatedTotal)} <span className="font-normal">of {formatMoney(trip.budgetTarget)} target</span></span>
                            <span className={overBudget ? 'text-amber-600' : 'text-teal-600'}>{usage}%</span>
                          </div>
                          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-navy-100">
                            <div
                              className={cn('h-full rounded-full', overBudget ? 'bg-gradient-to-r from-amber-400 to-rose-400' : 'bg-gradient-to-r from-sky-500 to-teal-400')}
                              style={{ width: `${Math.min(100, usage)}%` }}
                            />
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Link
                            to={`/trips/${trip.id}/budget`}
                            className="inline-flex items-center gap-1.5 rounded-full border border-navy-200 px-3.5 py-2 text-[10px] font-bold text-navy-700 transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-800"
                          >
                            <Wallet size={12} /> Budget
                          </Link>
                          <Link
                            to={`/trips/${trip.id}`}
                            className="inline-flex items-center gap-1.5 rounded-full bg-navy-950 px-3.5 py-2 text-[10px] font-bold text-white transition hover:bg-navy-800"
                          >
                            Open itinerary <ArrowUpRight size={12} />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Footer CTA */}
        {trips.length > 0 && (
          <div className="mt-7 flex flex-col items-center justify-between gap-4 rounded-[26px] border border-navy-100 bg-white px-6 py-6 sm:flex-row">
            <div>
              <p className="text-base font-bold text-navy-950">Already thinking about the next one?</p>
              <p className="mt-1 text-[11px] text-navy-400">Start with a feeling. The planner will find the shape.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link to="/explore" className="btn-secondary !py-3">Explore destinations</Link>
              <Link to="/planner" className="btn-primary !py-3">Plan another trip <ArrowRight size={15} /></Link>
            </div>
          </div>
        )}
      </div>

      <EditTripModal
        open={Boolean(editing)}
        trip={editable}
        onClose={() => setEditing(null)}
        onSaved={(_trip: SavedTrip, summary: TripSummary) => {
          setTrips((current) => current.map((item) => (item.id === summary.id ? summary : item)));
        }}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this trip?"
        message={deleting ? `“${deleting.title}” will be permanently removed from your travel journal. This cannot be undone.` : ''}
        confirmLabel="Delete trip"
        busy={deleteBusy}
        onClose={() => {
          if (!deleteBusy) setDeleting(null);
        }}
        onConfirm={handleDelete}
      />
    </div>
  );
}
