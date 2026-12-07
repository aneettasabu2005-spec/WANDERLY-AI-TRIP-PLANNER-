import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  CircleDollarSign,
  Compass,
  Info,
  Loader2,
  MapPin,
  Minus,
  Plus,
  Sparkles,
  Star,
  Users,
  WandSparkles,
} from 'lucide-react';
import { api, ApiError } from '../lib/api';
import type { DestinationSummary } from '../types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  BUDGET_QUICK_VALUES,
  GENERIC_IMAGE,
  INTERESTS,
  TRAVEL_STYLES,
} from '../lib/constants';
import { cn, dayCount, formatDateRange, formatMoney, todayIso } from '../lib/format';
import { AiGeneratingOverlay } from '../components/AiGeneratingOverlay';

const MIN_DATE = todayIso();

export default function PlannerPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const formTopRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);

  const [destinations, setDestinations] = useState<DestinationSummary[]>([]);
  const [ai, setAi] = useState<{ enabled: boolean; model: string } | null>(null);
  const [step, setStep] = useState(1);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const [origin, setOrigin] = useState(user?.homeCity || '');
  const [destination, setDestination] = useState(searchParams.get('destination') || '');
  const [startDate, setStartDate] = useState(searchParams.get('startDate') || todayIso(30));
  const [endDate, setEndDate] = useState(searchParams.get('endDate') || todayIso(36));
  const [travelers, setTravelers] = useState(Number(searchParams.get('travelers')) || 2);
  const [budget, setBudget] = useState(4000);
  const [style, setStyle] = useState('Relaxation');
  const [interests, setInterests] = useState<string[]>(['Food', 'Culture']);
  const [openTip, setOpenTip] = useState(false);

  useEffect(() => {
    api.destinations().then((response) => setDestinations(response.destinations)).catch(() => undefined);
    api.aiStatus().then(setAi).catch(() => setAi(null));
  }, []);

  useEffect(() => {
    if (!user || initialized.current) return;
    initialized.current = true;
    if (!origin && user.homeCity) setOrigin(user.homeCity);
    const preferredStyles = user.preferences?.styles || [];
    if (preferredStyles.length && !searchParams.get('style')) setStyle(preferredStyles[0]);
    const preferredInterests = user.preferences?.interests || [];
    if (preferredInterests.length) {
      const valid = preferredInterests.filter((interest) => INTERESTS.some((entry) => entry.name === interest));
      if (valid.length) setInterests(valid.slice(0, 4));
    }
  }, [user, origin, searchParams]);

  const matchedDestination = useMemo(() => {
    if (!destination.trim()) return null;
    const query = destination.toLowerCase().trim();
    return (
      destinations.find(
        (item) =>
          item.name.toLowerCase() === query ||
          item.slug === query ||
          `${item.name}, ${item.country}`.toLowerCase() === query ||
          item.name.toLowerCase().includes(query),
      ) || null
    );
  }, [destination, destinations]);

  const days = dayCount(startDate, endDate);
  const selectedStyle = TRAVEL_STYLES.find((item) => item.name === style) || TRAVEL_STYLES[1];
  const heroImage = matchedDestination?.image || GENERIC_IMAGE;

  const handleStartDate = (value: string) => {
    setStartDate(value);
    if (value >= endDate) {
      const next = new Date(`${value}T12:00:00`);
      next.setDate(next.getDate() + 5);
      setEndDate(next.toISOString().slice(0, 10));
    }
  };

  const toggleInterest = (name: string) => {
    setInterests((current) =>
      current.includes(name) ? current.filter((item) => item !== name) : [...current, name],
    );
  };

  const validateStepOne = () => {
    if (!destination.trim()) {
      setError('Tell us where you’re dreaming of going.');
      return false;
    }
    if (!startDate || !endDate) {
      setError('Please choose your travel dates.');
      return false;
    }
    if (endDate < startDate) {
      setError('Your return date needs to be after departure.');
      return false;
    }
    if (days > 14) {
      setError('Wanderly currently plans trips of up to 14 days.');
      return false;
    }
    setError('');
    return true;
  };

  const goToStepTwo = () => {
    if (!validateStepOne()) return;
    setStep(2);
    window.setTimeout(() => formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  };

  const handleGenerate = async () => {
    if (!validateStepOne()) {
      setStep(1);
      return;
    }
    if (!interests.length) {
      setError('Choose at least one interest so we can personalise your days.');
      return;
    }
    if (!budget || budget < 100) {
      setError('Please set a budget of at least $100.');
      return;
    }

    setError('');
    setGenerating(true);
    try {
      const [response] = await Promise.all([
        api.generatePlan({
          origin: origin.trim() || 'Your home city',
          destination: destination.trim(),
          startDate,
          endDate,
          travelers,
          budget,
          style,
          interests,
        }),
        new Promise((resolve) => window.setTimeout(resolve, 2800)),
      ]);
      sessionStorage.setItem('wanderly_preview_plan', JSON.stringify(response.plan));
      sessionStorage.setItem('wanderly_preview_meta', JSON.stringify({ generatedAt: new Date().toISOString() }));
      navigate('/preview');
    } catch (generateError) {
      setGenerating(false);
      const message = generateError instanceof ApiError ? generateError.message : 'We could not build your itinerary. Please try again.';
      setError(message);
      toast(message, 'error');
    }
  };

  return (
    <div className="bg-[#f7fafc]">
      {generating && <AiGeneratingOverlay destination={destination} image={heroImage} />}

      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-950 pb-28 pt-32 text-white sm:pb-32 sm:pt-40">
        <img src="/images/destinations/travel-map.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/85 to-navy-950/45" />
        <div className="absolute inset-0 bg-grid-fade bg-[size:64px_64px] opacity-25" />
        <div className="container-wide relative">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <Link to="/" className="mb-5 inline-flex items-center gap-2 text-[11px] font-semibold text-white/45 transition hover:text-white/80">
                <ArrowLeft size={13} /> Back to Wanderly
              </Link>
              <span className="eyebrow-light"><WandSparkles size={12} /> The AI trip studio</span>
              <h1 className="mt-3 max-w-2xl text-[40px] font-medium leading-[1.02] text-white sm:text-[56px]">
                Let’s build your next
                <br />
                <span className="display-italic text-sky-200">great escape.</span>
              </h1>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/55">
                A few details is all it takes. We’ll shape the days, balance the budget and find the
                places that feel like you.
              </p>
            </div>
            <div className="hidden items-center gap-3 rounded-2xl border border-white/12 bg-white/[0.06] px-4 py-3 backdrop-blur-md sm:flex">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-teal-400/15 text-teal-200"><Sparkles size={16} /></span>
              <div>
                <p className="text-[10px] uppercase tracking-[0.12em] text-white/40">Powered by</p>
                <p className="text-xs font-bold text-white">{ai?.enabled ? ai.model : 'Wanderly Intelligence'}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative pb-20 sm:pb-28">
        <div className="container-wide -mt-16">
          <div className="grid items-start gap-5 lg:grid-cols-[1fr_350px] lg:gap-7">
            {/* Form card */}
            <div ref={formTopRef} className="overflow-hidden rounded-[30px] border border-white/80 bg-white shadow-[0_30px_80px_-36px_rgba(7,27,46,.3)]">
              <div className="border-b border-navy-100 px-5 py-5 sm:px-8">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    {[1, 2].map((number) => (
                      <div key={number} className="flex items-center gap-3">
                        <div
                          className={cn(
                            'grid h-8 w-8 place-items-center rounded-full text-xs font-extrabold transition-all',
                            step > number
                              ? 'bg-teal-400 text-navy-950'
                              : step === number
                                ? 'bg-navy-950 text-white'
                                : 'bg-navy-50 text-navy-400',
                          )}
                        >
                          {step > number ? <Check size={14} strokeWidth={3} /> : number}
                        </div>
                        <span className={cn('hidden text-[11px] font-bold uppercase tracking-[0.1em] sm:block', step === number ? 'text-navy-950' : 'text-navy-400')}>
                          {number === 1 ? 'The essentials' : 'Your style'}
                        </span>
                        {number === 1 && <span className="mx-1 h-px w-5 bg-navy-200 sm:w-8" />}
                      </div>
                    ))}
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-navy-400">Step {step} of 2</span>
                </div>
              </div>

              <div className="p-5 sm:p-8">
                {step === 1 ? (
                  <div className="animate-fade-in">
                    <div>
                      <h2 className="text-[25px] font-semibold tracking-[-0.025em] text-navy-950 sm:text-[29px]">
                        Where are we going?
                      </h2>
                      <p className="mt-1.5 text-[13px] text-navy-500">The big picture first. We’ll get to the good details next.</p>
                    </div>

                    <div className="mt-7 grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="origin" className="label">Flying from</label>
                        <div className="relative">
                          <Compass size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-navy-400" />
                          <input
                            id="origin"
                            type="text"
                            value={origin}
                            onChange={(event) => setOrigin(event.target.value)}
                            placeholder="Your home city"
                            className="input-field pl-11"
                          />
                        </div>
                      </div>
                      <div>
                        <label htmlFor="destination" className="label">Destination</label>
                        <div className="relative">
                          <MapPin size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-sky-500" />
                          <input
                            id="destination"
                            list="planner-destinations"
                            type="text"
                            value={destination}
                            onChange={(event) => setDestination(event.target.value)}
                            placeholder="Somewhere beautiful"
                            className="input-field border-sky-200 pl-11 focus:border-sky-400"
                            autoComplete="off"
                            required
                          />
                          <datalist id="planner-destinations">
                            {destinations.map((item) => (
                              <option key={item.slug} value={`${item.name}, ${item.country}`} />
                            ))}
                          </datalist>
                        </div>
                      </div>
                    </div>

                    {matchedDestination && (
                      <div className="mt-3 flex items-center gap-3 rounded-2xl border border-sky-100 bg-sky-50/60 p-2.5 pr-4 animate-fade-in">
                        <img src={matchedDestination.image} alt="" className="h-11 w-14 rounded-xl object-cover" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-bold text-navy-950">{matchedDestination.name}, {matchedDestination.country}</p>
                          <p className="flex items-center gap-1 text-[10px] text-navy-400">
                            <Star size={9} className="fill-amber-400 text-amber-400" /> {matchedDestination.rating} · {matchedDestination.bestTime}
                          </p>
                        </div>
                        <span className="hidden rounded-full bg-white px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide text-sky-700 sm:block">
                          {formatMoney(matchedDestination.dailyBudget.comfort)} / day
                        </span>
                      </div>
                    )}

                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="startDate" className="label">Departure</label>
                        <div className="relative">
                          <CalendarDays size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-navy-400" />
                          <input
                            id="startDate"
                            type="date"
                            value={startDate}
                            min={MIN_DATE}
                            onChange={(event) => handleStartDate(event.target.value)}
                            className="input-field pl-11"
                            required
                          />
                        </div>
                      </div>
                      <div>
                        <label htmlFor="endDate" className="label">Return</label>
                        <div className="relative">
                          <CalendarDays size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-navy-400" />
                          <input
                            id="endDate"
                            type="date"
                            value={endDate}
                            min={startDate}
                            onChange={(event) => setEndDate(event.target.value)}
                            className="input-field pl-11"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <div>
                        <span className="label">Travellers</span>
                        <div className="flex h-[52px] items-center justify-between rounded-2xl border border-navy-200/80 bg-white px-3">
                          <button
                            type="button"
                            onClick={() => setTravelers((value) => Math.max(1, value - 1))}
                            className="grid h-8 w-8 place-items-center rounded-full bg-navy-50 text-navy-700 transition hover:bg-navy-100"
                            aria-label="Fewer travellers"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="flex items-center gap-2 text-sm font-bold text-navy-950">
                            <Users size={15} className="text-sky-500" />
                            {travelers} {travelers === 1 ? 'traveller' : 'travellers'}
                          </span>
                          <button
                            type="button"
                            onClick={() => setTravelers((value) => Math.min(16, value + 1))}
                            className="grid h-8 w-8 place-items-center rounded-full bg-navy-50 text-navy-700 transition hover:bg-navy-100"
                            aria-label="More travellers"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>
                      <div>
                        <span className="label">Trip length</span>
                        <div className={cn('flex h-[52px] items-center justify-between rounded-2xl border px-4', days > 14 || days < 1 ? 'border-amber-200 bg-amber-50' : 'border-navy-200/80 bg-navy-50/50')}>
                          <span className="text-sm font-semibold text-navy-700">{days > 0 ? `${days} days · ${Math.max(1, days - 1)} nights` : 'Choose dates'}</span>
                          <span className="text-[10px] font-bold uppercase tracking-wide text-navy-400">{formatDateRange(startDate, endDate)}</span>
                        </div>
                      </div>
                    </div>

                    {error && (
                      <div className="mt-4 flex items-start gap-2 rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-[12px] font-medium text-rose-700">
                        <Info size={14} className="mt-0.5 shrink-0" /> {error}
                      </div>
                    )}

                    <div className="mt-7 flex flex-col-reverse items-stretch justify-between gap-3 border-t border-navy-100 pt-5 sm:flex-row sm:items-center">
                      <p className="flex items-center gap-2 text-[11px] text-navy-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-teal-400" /> Free to generate · no card required
                      </p>
                      <button type="button" onClick={goToStepTwo} className="btn-primary !px-7">
                        Continue to your style <ArrowRight size={16} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="animate-fade-in">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div>
                        <h2 className="text-[25px] font-semibold tracking-[-0.025em] text-navy-950 sm:text-[29px]">
                          How do you like to travel?
                        </h2>
                        <p className="mt-1.5 text-[13px] text-navy-500">This shapes the pace, the places and where your money goes.</p>
                      </div>
                      <button type="button" onClick={() => setStep(1)} className="inline-flex items-center gap-1.5 self-start rounded-full bg-navy-50 px-3.5 py-2 text-[11px] font-bold text-navy-600 transition hover:bg-navy-100">
                        <ArrowLeft size={12} /> Edit trip
                      </button>
                    </div>

                    <div className="mt-6">
                      <span className="label">Travel style</span>
                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                        {TRAVEL_STYLES.map((item) => {
                          const active = style === item.name;
                          return (
                            <button
                              key={item.name}
                              type="button"
                              onClick={() => setStyle(item.name)}
                              className={cn(
                                'relative rounded-2xl border p-3.5 text-left transition-all duration-300',
                                active
                                  ? 'border-sky-400 bg-sky-50/70 ring-2 ring-sky-100'
                                  : 'border-navy-100 bg-white hover:border-sky-200 hover:bg-sky-50/30',
                              )}
                              aria-pressed={active}
                            >
                              <span className={cn('grid h-8 w-8 place-items-center rounded-xl', item.bg, item.accent)}>
                                <item.icon size={16} />
                              </span>
                              <span className="mt-2.5 block text-[12px] font-bold text-navy-950">{item.name}</span>
                              <span className="mt-0.5 block text-[10px] leading-snug text-navy-400">{item.description}</span>
                              {active && (
                                <span className="absolute right-2.5 top-2.5 grid h-4 w-4 place-items-center rounded-full bg-sky-500 text-white">
                                  <Check size={9} strokeWidth={3} />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-6">
                      <div className="flex items-end justify-between">
                        <span className="label !mb-0">What are you into?</span>
                        <span className="text-[10px] font-semibold text-navy-400">Choose as many as you like</span>
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {INTERESTS.map((interest) => {
                          const active = interests.includes(interest.name);
                          return (
                            <button
                              key={interest.name}
                              type="button"
                              onClick={() => toggleInterest(interest.name)}
                              className={cn('chip', active && 'chip-active')}
                              aria-pressed={active}
                            >
                              <interest.icon size={14} className={active ? 'text-sky-600' : 'text-navy-400'} />
                              {interest.name}
                              {active && <Check size={12} className="text-sky-600" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-6 rounded-2xl border border-navy-100 bg-navy-50/50 p-4 sm:p-5">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-navy-500">
                            <CircleDollarSign size={13} className="text-teal-500" /> Total trip budget
                          </span>
                          <p className="mt-1 text-[10px] text-navy-400">For everyone, including flights. An estimate — not a commitment.</p>
                        </div>
                        <div className="relative shrink-0">
                          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-navy-400">$</span>
                          <input
                            type="number"
                            min={100}
                            max={200000}
                            step={100}
                            value={budget || ''}
                            onChange={(event) => setBudget(Number(event.target.value))}
                            className="h-12 w-[130px] rounded-xl border border-navy-200 bg-white pl-7 pr-3 text-right text-base font-extrabold text-navy-950 focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                            aria-label="Total travel budget in USD"
                          />
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {BUDGET_QUICK_VALUES.map((value) => (
                          <button
                            key={value}
                            type="button"
                            onClick={() => setBudget(value)}
                            className={cn(
                              'rounded-full border px-3 py-1.5 text-[10px] font-bold transition',
                              budget === value
                                ? 'border-teal-400 bg-teal-50 text-teal-800'
                                : 'border-navy-200 bg-white text-navy-500 hover:border-teal-200 hover:text-teal-700',
                            )}
                          >
                            {formatMoney(value, 'USD', true)}
                          </button>
                        ))}
                      </div>
                      <div className="mt-3 flex items-center justify-between text-[10px] text-navy-400">
                        <span>{formatMoney(budget / Math.max(1, days) / Math.max(1, travelers))} per person / day</span>
                        <span>{formatMoney(budget / Math.max(1, travelers))} per person</span>
                      </div>
                    </div>

                    <div className="mt-4 overflow-hidden rounded-2xl border border-navy-100">
                      <button
                        type="button"
                        onClick={() => setOpenTip((value) => !value)}
                        className="flex w-full items-center justify-between bg-white px-4 py-3 text-left text-[11px] font-bold text-navy-600"
                        aria-expanded={openTip}
                      >
                        <span className="flex items-center gap-2"><Sparkles size={13} className="text-sky-500" /> How we use your budget</span>
                        <ChevronDown size={14} className={cn('transition-transform', openTip && 'rotate-180')} />
                      </button>
                      {openTip && (
                        <p className="border-t border-navy-100 bg-navy-50/50 px-4 py-3 text-[11px] leading-relaxed text-navy-500">
                          We allocate across flights, accommodation, food, transport, activities and a little breathing room.
                          You’ll see the full breakdown before you save, and can change your style to see how costs shift.
                        </p>
                      )}
                    </div>

                    {error && (
                      <div className="mt-4 flex items-start gap-2 rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-[12px] font-medium text-rose-700">
                        <Info size={14} className="mt-0.5 shrink-0" /> {error}
                      </div>
                    )}

                    <div className="mt-7 flex flex-col-reverse items-stretch justify-between gap-3 border-t border-navy-100 pt-5 sm:flex-row sm:items-center">
                      <button type="button" onClick={() => setStep(1)} className="btn-secondary !py-3">
                        <ArrowLeft size={15} /> Back
                      </button>
                      <button type="button" onClick={handleGenerate} className="btn-sky !px-7">
                        <WandSparkles size={16} /> Create my itinerary
                      </button>
                    </div>

                    {!user && (
                      <p className="mt-3 text-center text-[10px] text-navy-400">
                        Planning as a guest. You can <Link to="/login" className="font-bold text-sky-700 hover:underline">sign in</Link> to save this trip afterwards.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar preview */}
            <aside className="lg:sticky lg:top-24">
              <div className="overflow-hidden rounded-[28px] border border-white/80 bg-white shadow-[0_24px_60px_-36px_rgba(7,27,46,.3)]">
                <div className="relative h-44 overflow-hidden">
                  <img src={heroImage} alt="" className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/15 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-white/60">Your trip so far</p>
                    <p className="mt-1 font-display text-2xl text-white">
                      {matchedDestination?.name || destination || 'Somewhere new'}
                    </p>
                    <p className="text-[10px] text-white/55">
                      {matchedDestination?.country || 'The world is wide open'}
                    </p>
                  </div>
                  <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[9px] font-extrabold text-navy-900 backdrop-blur-md">
                    {days > 0 ? `${days} days` : 'Dates to choose'}
                  </span>
                </div>

                <div className="space-y-0 divide-y divide-navy-100 p-4">
                  <div className="flex items-start justify-between gap-3 pb-3">
                    <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-navy-400">When</span>
                    <span className="text-right text-[11px] font-semibold text-navy-800">{formatDateRange(startDate, endDate)}</span>
                  </div>
                  <div className="flex items-start justify-between gap-3 py-3">
                    <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-navy-400">Who</span>
                    <span className="text-right text-[11px] font-semibold text-navy-800">{travelers} {travelers === 1 ? 'traveller' : 'travellers'}</span>
                  </div>
                  <div className="flex items-start justify-between gap-3 py-3">
                    <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-navy-400">Style</span>
                    <span className="flex items-center gap-1.5 text-right text-[11px] font-semibold text-navy-800">
                      <selectedStyle.icon size={12} className={selectedStyle.accent} /> {style}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-3 py-3">
                    <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-navy-400">Budget</span>
                    <span className="text-right text-[11px] font-semibold text-navy-800">{formatMoney(budget)}</span>
                  </div>
                  <div className="pt-3">
                    <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-navy-400">Interests</span>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {interests.length ? (
                        interests.map((interest) => (
                          <span key={interest} className="rounded-full bg-sky-50 px-2.5 py-1 text-[9px] font-bold text-sky-700">{interest}</span>
                        ))
                      ) : (
                        <span className="text-[10px] text-navy-400">Pick what you love next.</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 rounded-[24px] border border-navy-100 bg-gradient-to-br from-navy-950 to-[#0d3550] p-5 text-white">
                <div className="flex items-center gap-2 text-sky-300">
                  <Sparkles size={15} />
                  <span className="text-[10px] font-bold uppercase tracking-[0.13em]">Travel intelligence</span>
                </div>
                <p className="mt-3 text-[12px] leading-relaxed text-white/60">
                  {matchedDestination
                    ? `Best time for ${matchedDestination.name}: ${matchedDestination.bestTime}. We’ll build around the local rhythm, not just the highlights.`
                    : 'We blend destination knowledge, seasonal context and thousands of local details to make your plan feel handcrafted.'}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {['Balanced days', 'Local food', 'Smart routes'].map((tag) => (
                    <span key={tag} className="rounded-full border border-white/12 bg-white/5 px-2.5 py-1 text-[9px] font-semibold text-white/55">{tag}</span>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center gap-3 rounded-2xl border border-navy-100 bg-white p-3.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-amber-50 text-amber-500"><Star size={16} className="fill-amber-400" /></span>
                <p className="text-[10px] leading-relaxed text-navy-500">
                  <span className="font-bold text-navy-800">“Like a travel editor in my pocket.”</span>
                  <br />4.9 from 12,400+ travellers
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
