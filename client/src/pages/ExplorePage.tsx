import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  LayoutGrid,
  MapPin,
  Search,
  SlidersHorizontal,
  Sparkles,
  Stars,
  X,
} from 'lucide-react';
import { api } from '../lib/api';
import type { DestinationSummary } from '../types';
import { DestinationCard, DestinationCardSkeleton } from '../components/DestinationCard';
import { Reveal } from '../components/Reveal';
import { cn } from '../lib/format';

const CONTINENTS = [
  'All',
  'Europe',
  'Asia',
  'Africa',
  'North America',
  'South America',
  'Oceania',
  'Middle East',
];

const MOODS = [
  'Beaches',
  'Nature',
  'Mountains',
  'Historical Places',
  'Shopping',
  'Food',
  'Culture',
  'Adventure',
  'Relaxation',
  'Luxury',
];

const SORT_OPTIONS = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'rating', label: 'Highest rated' },
  { value: 'price-low', label: 'Most affordable' },
  { value: 'price-high', label: 'Most indulgent' },
  { value: 'az', label: 'A to Z' },
] as const;

type SortValue = (typeof SORT_OPTIONS)[number]['value'];

export default function ExplorePage() {
  const [searchParams] = useSearchParams();
  const [destinations, setDestinations] = useState<DestinationSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [continent, setContinent] = useState('All');
  const [moods, setMoods] = useState<string[]>(() => {
    const initial = searchParams.get('mood');
    return initial ? [initial] : [];
  });
  const [sort, setSort] = useState<SortValue>('recommended');

  useEffect(() => {
    let active = true;
    api
      .destinations()
      .then((response) => {
        if (active) {
          setDestinations(response.destinations);
          setError('');
        }
      })
      .catch(() => {
        if (active) setError('We could not load the destination library. Check that the Wanderly server is running.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    document.title = 'Explore destinations · Wanderly';
    return () => {
      document.title = 'Wanderly — AI Travel Planner';
    };
  }, []);

  const availableContinents = useMemo(
    () => CONTINENTS.filter((item) => item === 'All' || destinations.some((destination) => destination.continent === item)),
    [destinations],
  );

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const results = destinations.filter((destination) => {
      if (continent !== 'All' && destination.continent !== continent) return false;
      if (moods.length && !moods.every((mood) => destination.tags.includes(mood))) return false;
      if (!normalizedQuery) return true;
      return [destination.name, destination.country, destination.continent, destination.tagline, ...destination.tags]
        .join(' ')
        .toLowerCase()
        .includes(normalizedQuery);
    });

    return [...results].sort((a, b) => {
      switch (sort) {
        case 'rating':
          return b.rating - a.rating || b.reviews - a.reviews;
        case 'price-low':
          return a.dailyBudget.comfort - b.dailyBudget.comfort;
        case 'price-high':
          return b.dailyBudget.comfort - a.dailyBudget.comfort;
        case 'az':
          return a.name.localeCompare(b.name);
        default:
          return b.rating * Math.log10(b.reviews + 10) - a.rating * Math.log10(a.reviews + 10);
      }
    });
  }, [destinations, query, continent, moods, sort]);

  const toggleMood = (mood: string) => {
    setMoods((current) => (current.includes(mood) ? current.filter((item) => item !== mood) : [...current, mood]));
  };

  const hasFilters = Boolean(query.trim()) || continent !== 'All' || moods.length > 0;

  const clearFilters = () => {
    setQuery('');
    setContinent('All');
    setMoods([]);
  };

  return (
    <div className="bg-[#f7fafc]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-950 pb-24 pt-32 text-white sm:pb-28 sm:pt-40">
        <img src="/images/destinations/travel-map.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/88 to-navy-950/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-transparent to-navy-950/30" />
        <div className="absolute inset-0 bg-grid-fade bg-[size:64px_64px] opacity-25" />
        <div className="noise-overlay absolute inset-0" />

        <div className="container-wide relative">
          <span className="eyebrow-light animate-fade-up"><Compass size={12} /> The destination library</span>
          <h1 className="mt-4 max-w-3xl text-[44px] font-medium leading-[0.99] tracking-[-0.045em] text-white animate-fade-up [animation-delay:80ms] sm:text-[62px] lg:text-[72px]">
            Find your
            <br />
            <span className="display-italic text-sky-200">somewhere.</span>
          </h1>
          <p className="mt-5 max-w-xl text-[14px] leading-relaxed text-white/60 animate-fade-up [animation-delay:150ms] sm:text-[15px]">
            A small, considered collection of places we know well — each with the neighbourhoods, meals
            and moments worth building a trip around.
          </p>

          <div className="mt-8 max-w-2xl animate-fade-up [animation-delay:220ms]">
            <div className="flex items-center gap-3 rounded-full border border-white/60 bg-white/95 p-2 pl-5 shadow-[0_24px_70px_-28px_rgba(0,0,0,.55)] backdrop-blur-2xl">
              <Search size={19} className="shrink-0 text-sky-500" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search a city, country or feeling…"
                aria-label="Search destinations"
                className="h-10 min-w-0 flex-1 bg-transparent text-sm font-semibold text-navy-950 placeholder:font-medium placeholder:text-navy-400 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-navy-50 text-navy-400 transition hover:bg-navy-100 hover:text-navy-700"
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
              <span className="hidden shrink-0 rounded-full bg-navy-950 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.08em] text-white sm:block">
                {loading ? 'Finding places' : `${filtered.length} ${filtered.length === 1 ? 'place' : 'places'}`}
              </span>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-white/10 pt-5 text-[10px] font-bold uppercase tracking-[0.15em] text-white/40 animate-fade-up [animation-delay:280ms]">
            <span className="flex items-center gap-2"><MapPin size={12} /> 18 handpicked destinations</span>
            <span className="flex items-center gap-2"><Stars size={12} /> Local-first recommendations</span>
            <span className="flex items-center gap-2"><Sparkles size={12} /> Ready to plan in one click</span>
          </div>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-wide">
          {error && (
            <div className="mb-6 rounded-2xl border border-rose-100 bg-rose-50 px-5 py-4 text-sm font-medium text-rose-700">
              {error}
            </div>
          )}

          <div className="grid items-start gap-8 lg:grid-cols-[250px_1fr] lg:gap-10">
            {/* Filters */}
            <aside className="lg:sticky lg:top-24">
              <div className="rounded-[26px] border border-navy-100 bg-[#fbfdfe] p-5">
                <div className="flex items-center justify-between">
                  <p className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-navy-600">
                    <SlidersHorizontal size={13} /> Refine
                  </p>
                  {hasFilters && (
                    <button type="button" onClick={clearFilters} className="text-[10px] font-bold text-sky-700 transition hover:text-sky-900">
                      Reset
                    </button>
                  )}
                </div>

                <div className="mt-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-navy-600">Region</p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5 lg:flex-col lg:items-stretch">
                    {availableContinents.map((item) => {
                      const active = continent === item;
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setContinent(item)}
                          className={cn(
                            'flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-[11px] font-bold transition',
                            active
                              ? 'border-navy-950 bg-navy-950 text-white'
                              : 'border-navy-100 bg-white text-navy-600 hover:border-sky-200 hover:text-sky-700',
                          )}
                          aria-pressed={active}
                        >
                          {item}
                          <span className={cn('text-[9px] font-extrabold', active ? 'text-white/60' : 'text-navy-400')}>
                            {item === 'All'
                              ? destinations.length
                              : destinations.filter((destination) => destination.continent === item).length}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-6">
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-navy-600">In the mood for</p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {MOODS.map((mood) => {
                      const active = moods.includes(mood);
                      return (
                        <button
                          key={mood}
                          type="button"
                          onClick={() => toggleMood(mood)}
                          className={cn(
                            'rounded-full border px-2.5 py-1.5 text-[10px] font-bold transition',
                            active
                              ? 'border-teal-400 bg-teal-50 text-teal-800'
                              : 'border-navy-200 bg-white text-navy-600 hover:border-teal-200 hover:text-teal-700',
                          )}
                          aria-pressed={active}
                        >
                          {mood}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-4 hidden rounded-[24px] border border-navy-100 bg-gradient-to-br from-navy-950 to-[#0d3550] p-5 text-white lg:block">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-sky-300"><Sparkles size={16} /></span>
                <p className="mt-3 text-[13px] font-bold text-white">Let the concierge decide.</p>
                <p className="mt-1.5 text-[10px] leading-relaxed text-white/50">
                  Tell us your dates and tastes. We’ll turn any of these places into a day-by-day plan.
                </p>
                <Link to="/planner" className="mt-4 inline-flex items-center gap-1.5 text-[10px] font-bold text-sky-300 transition hover:gap-2.5 hover:text-white">
                  Open the planner <ArrowRight size={12} />
                </Link>
              </div>
            </aside>

            {/* Results */}
            <div className="min-w-0">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-sky-700">
                    <LayoutGrid size={12} /> Browse the collection
                  </div>
                  <h2 className="mt-1.5 text-2xl font-semibold tracking-[-0.03em] text-navy-950 sm:text-[28px]">
                    {loading
                      ? 'Gathering beautiful places…'
                      : hasFilters
                        ? `${filtered.length} ${filtered.length === 1 ? 'place' : 'places'} match your mood`
                        : 'Places worth the passport stamp'}
                  </h2>
                </div>
                <label className="flex shrink-0 items-center gap-2 text-[10px] font-bold uppercase tracking-[0.1em] text-navy-600">
                  Sort
                  <select
                    value={sort}
                    onChange={(event) => setSort(event.target.value as SortValue)}
                    className="h-10 cursor-pointer rounded-full border border-navy-200 bg-white px-3.5 text-[11px] font-bold normal-case tracking-normal text-navy-800 transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                    aria-label="Sort destinations"
                  >
                    {SORT_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </label>
              </div>

              {loading ? (
                <div className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-5 xl:grid-cols-3">
                  {Array.from({ length: 6 }, (_, index) => <DestinationCardSkeleton key={index} />)}
                </div>
              ) : filtered.length ? (
                <div className="stagger mt-6 grid grid-cols-2 gap-3.5 sm:gap-5 xl:grid-cols-3">
                  {filtered.map((destination) => (
                    <DestinationCard key={destination.slug} destination={destination} />
                  ))}
                </div>
              ) : (
                <div className="mt-6 rounded-[26px] border border-navy-100 bg-[#fbfdfe] px-6 py-14 text-center">
                  <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-white text-sky-500 shadow-soft">
                    <Search size={23} />
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-navy-950">No places quite match that yet.</h3>
                  <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-navy-600">
                    Try a broader region, remove a mood or search for a country instead. There are still plenty of good doors open.
                  </p>
                  <button type="button" onClick={clearFilters} className="btn-secondary mt-5 !py-2.5">
                    Clear all filters
                  </button>
                </div>
              )}

              {!loading && filtered.length > 0 && (
                <p className="mt-5 flex items-center gap-2 text-[10px] leading-relaxed text-navy-600">
                  <Compass size={12} className="shrink-0 text-sky-500" />
                  Every destination includes a curated planner with local food, transport and budget guidance.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-20 sm:pb-24">
        <div className="container-wide">
          <Reveal>
            <div className="relative overflow-hidden rounded-[32px] bg-navy-950 px-6 py-14 text-white sm:rounded-[40px] sm:px-12 sm:py-16">
              <img src="/images/destinations/queenstown.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-50" />
              <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/82 to-navy-950/25" />
              <div className="relative flex flex-col justify-between gap-7 lg:flex-row lg:items-center">
                <div className="max-w-xl">
                  <span className="pill-light"><Sparkles size={11} className="text-teal-300" /> Can’t choose?</span>
                  <h2 className="mt-4 text-[32px] font-medium leading-[1.04] text-white sm:text-[44px]">
                    Describe the feeling.
                    <br />
                    <span className="display-italic text-sky-200">We’ll find the place.</span>
                  </h2>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-white/55">
                    Somewhere quiet, somewhere adventurous, somewhere with excellent bread — start with a mood and let the planner do the rest.
                  </p>
                </div>
                <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row">
                  <Link to="/planner" className="btn-sky">Plan a trip <ArrowRight size={15} /></Link>
                  <button
                    type="button"
                    onClick={() => {
                      const random = destinations[Math.floor(Math.random() * destinations.length)];
                      if (random) window.location.assign(`/explore/${random.slug}`);
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/10"
                  >
                    <Compass size={15} /> Surprise me
                  </button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
