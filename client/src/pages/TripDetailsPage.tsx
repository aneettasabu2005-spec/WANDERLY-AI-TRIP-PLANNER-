import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BedDouble,
  CalendarDays,
  Car,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleDollarSign,
  Clock3,
  Compass,
  Footprints,
  Info,
  Landmark,
  Loader2,
  MapPin,
  Mountain,
  Pencil,
  Plane,
  Printer,
  Route,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Sun,
  Ticket,
  TrainFront,
  Trash2,
  TreePine,
  Users,
  UtensilsCrossed,
  Wallet,
  Waves,
} from 'lucide-react';
import { api, ApiError } from '../lib/api';
import type { Activity, ItineraryPlan, SavedTrip } from '../types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { cn, formatDateRange, formatMoney } from '../lib/format';
import { BUDGET_CATEGORIES, GENERIC_IMAGE, INTEREST_ICON_MAP, STYLE_ICON_MAP } from '../lib/constants';
import { WeatherWidget } from '../components/WeatherWidget';
import { PlacesMap } from '../components/PlacesMap';
import { EditTripModal, type EditableTrip } from '../components/EditTripModal';
import { ConfirmDialog } from '../components/Modal';

const PREVIEW_KEY = 'wanderly_preview_plan';

function readDraft(): ItineraryPlan | null {
  try {
    const raw = sessionStorage.getItem(PREVIEW_KEY);
    return raw ? (JSON.parse(raw) as ItineraryPlan) : null;
  } catch {
    return null;
  }
}

function activityIcon(type: string) {
  const value = type.toLowerCase();
  if (value.includes('food') || value.includes('dining')) return UtensilsCrossed;
  if (value.includes('travel') || value.includes('departure')) return Plane;
  if (value.includes('beach') || value.includes('water')) return Waves;
  if (value.includes('mountain') || value.includes('hike')) return Mountain;
  if (value.includes('shop')) return ShoppingBag;
  if (value.includes('culture') || value.includes('histor')) return Landmark;
  if (value.includes('nature')) return TreePine;
  if (value.includes('relax')) return Sun;
  if (value.includes('adventure')) return Compass;
  return MapPin;
}

function transportIcon(name: string) {
  const value = name.toLowerCase();
  if (value.includes('airport') || value.includes('flight')) return Plane;
  if (value.includes('train') || value.includes('rail') || value.includes('transit')) return TrainFront;
  if (value.includes('walk')) return Footprints;
  return Car;
}

function DayCard({
  day,
  open,
  onToggle,
}: {
  day: ItineraryPlan['days'][number];
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-[24px] border bg-white transition-all duration-300',
        open ? 'border-sky-200 shadow-[0_24px_60px_-40px_rgba(6,189,241,.5)]' : 'border-navy-100 hover:border-navy-200',
      )}
    >
      <button type="button" onClick={onToggle} className="flex w-full items-center gap-3 p-4 text-left sm:gap-4 sm:p-5" aria-expanded={open}>
        <span
          className={cn(
            'grid h-12 w-12 shrink-0 place-items-center rounded-2xl transition-colors sm:h-14 sm:w-14',
            open ? 'bg-gradient-to-br from-sky-500 to-teal-400 text-white' : 'bg-navy-50 text-navy-700',
          )}
        >
          <span className="text-center leading-none">
            <span className="block text-[8px] font-bold uppercase tracking-[0.12em] opacity-90">Day</span>
            <span className="mt-0.5 block text-base font-extrabold sm:text-lg">{String(day.day).padStart(2, '0')}</span>
          </span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.11em] text-sky-600">{day.dateLabel}</span>
            <span className="h-1 w-1 rounded-full bg-navy-200" />
            <span className="text-[10px] font-semibold text-navy-400">{day.activities.length} moments</span>
          </span>
          <span className="mt-1 block truncate text-[15px] font-bold text-navy-950 sm:text-base">{day.title}</span>
        </span>
        <span className="hidden items-center gap-1 rounded-full bg-navy-50 px-3 py-1.5 text-[10px] font-bold text-navy-600 sm:flex">
          <CircleDollarSign size={11} /> {formatMoney(day.estimatedCost)}
        </span>
        <ChevronDown size={18} className={cn('shrink-0 text-navy-400 transition-transform duration-300', open && 'rotate-180 text-sky-500')} />
      </button>

      {open && (
        <div className="border-t border-navy-100 px-4 pb-5 pt-4 animate-fade-in sm:px-5">
          <p className="mb-5 text-[12px] leading-relaxed text-navy-500">{day.summary}</p>

          <div className="relative space-y-5 pl-8">
            <span className="absolute bottom-3 left-[13px] top-2 w-px bg-gradient-to-b from-sky-200 via-navy-100 to-transparent" />
            {day.activities.map((activity: Activity, index: number) => {
              const Icon = activityIcon(activity.type);
              return (
                <div key={`${activity.title}-${index}`} className="relative">
                  <span className="absolute -left-8 top-0 grid h-7 w-7 place-items-center rounded-full border border-sky-100 bg-sky-50 text-sky-600">
                    <Icon size={12} />
                  </span>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-sky-600">{activity.time}</span>
                    <span className="rounded-full bg-navy-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-navy-400">{activity.type}</span>
                  </div>
                  <p className="mt-1 text-[13px] font-bold text-navy-950">{activity.title}</p>
                  <p className="mt-1 max-w-2xl text-[12px] leading-relaxed text-navy-500">{activity.description}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[10px] text-navy-400">
                    <span className="flex items-center gap-1"><MapPin size={10} /> {activity.location}</span>
                    <span className="flex items-center gap-1"><Clock3 size={10} /> {activity.duration}</span>
                    <span className="flex items-center gap-1 font-semibold text-navy-500">
                      {activity.cost > 0 ? formatMoney(activity.cost) : 'Free'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 rounded-2xl border border-navy-100 bg-[#fafcfe] p-3.5">
            <p className="mb-3 flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-[0.13em] text-navy-400">
              <UtensilsCrossed size={11} className="text-sand-500" /> Taste of the day
            </p>
            <div className="grid gap-2 sm:grid-cols-3">
              {day.meals.map((meal, index) => (
                <div key={`${meal.type}-${index}`} className="rounded-xl border border-navy-100 bg-white p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[9px] font-bold uppercase tracking-[0.08em] text-navy-400">{meal.type}</span>
                    <span className="text-[9px] font-bold text-teal-700">{formatMoney(meal.cost)}</span>
                  </div>
                  <p className="mt-1.5 text-[11px] font-bold text-navy-900">{meal.name}</p>
                  <p className="mt-0.5 line-clamp-2 text-[10px] leading-relaxed text-navy-400">{meal.description}</p>
                </div>
              ))}
            </div>
            <p className="mt-2 text-right text-[9px] text-navy-400">Approx. per person</p>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50/80 px-3 py-2.5 text-[10px] leading-relaxed text-amber-800">
            <Sun size={12} className="mt-0.5 shrink-0" /> {day.tip}
          </div>
        </div>
      )}
    </div>
  );
}

function DetailsSkeleton() {
  return (
    <div className="pt-[74px]">
      <div className="skeleton h-[440px] w-full rounded-none" />
      <div className="container-wide -mt-20 relative">
        <div className="skeleton h-[160px] rounded-3xl" />
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="space-y-4">
            <div className="skeleton h-64 rounded-3xl" />
            <div className="skeleton h-96 rounded-3xl" />
          </div>
          <div className="skeleton h-72 rounded-3xl" />
        </div>
      </div>
    </div>
  );
}

export default function TripDetailsPage({ preview = false }: { preview?: boolean }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  const [plan, setPlan] = useState<ItineraryPlan | null>(() => (preview ? readDraft() : null));
  const [loading, setLoading] = useState(!preview);
  const [error, setError] = useState('');
  const [openDays, setOpenDays] = useState<Set<number>>(new Set([1]));
  const [saving, setSaving] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (preview) {
      const draft = readDraft();
      setPlan(draft);
      if (!draft) setError('This draft itinerary is no longer available. Create a new plan to get started.');
      return;
    }
    if (!id) return;
    let active = true;
    setLoading(true);
    api
      .trip(id)
      .then((response) => {
        if (active) {
          setPlan(response.trip.plan);
          setError('');
        }
      })
      .catch((loadError) => {
        if (active) setError(loadError instanceof ApiError ? loadError.message : 'Could not load this trip.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, preview]);

  useEffect(() => {
    if (plan) {
      setOpenDays(new Set([1]));
      document.title = `${plan.title} · Wanderly`;
    }
    return () => {
      document.title = 'Wanderly — AI Travel Planner';
    };
  }, [plan]);

  const budget = plan?.estimatedBudget;
  const budgetUsage = plan && budget && plan.budgetTarget > 0 ? Math.round((budget.total / plan.budgetTarget) * 100) : 0;
  const StyleIcon = plan ? STYLE_ICON_MAP[plan.style] || Compass : Compass;
  const editableTrip: EditableTrip | null =
    plan && id
      ? {
          id,
          title: plan.title,
          travelers: plan.travelers,
          budgetTarget: plan.budgetTarget,
          style: plan.style,
          interests: plan.interests,
          notes: plan.notes,
        }
      : null;

  const budgetCategories = useMemo(
    () =>
      budget
        ? BUDGET_CATEGORIES.map((category) => ({
            ...category,
            value: Number(budget[category.key as keyof typeof budget] || 0),
          })).filter((category) => category.value > 0)
        : [],
    [budget],
  );

  const toggleDay = (day: number) => {
    setOpenDays((current) => {
      const next = new Set(current);
      if (next.has(day)) next.delete(day);
      else next.add(day);
      return next;
    });
  };

  const handleSave = async () => {
    if (!plan) return;
    if (!user) {
      toast('Sign in to save this itinerary to your trips.', 'info');
      navigate(`/login?next=${encodeURIComponent('/preview')}`);
      return;
    }
    setSaving(true);
    try {
      const response: { trip: SavedTrip } = await api.saveTrip(plan);
      toast('Trip saved to your travel journal.');
      navigate(`/trips/${response.trip.id}`, { replace: true });
    } catch (saveError) {
      toast(saveError instanceof ApiError ? saveError.message : 'Could not save this trip.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    setDeleting(true);
    try {
      await api.deleteTrip(id);
      toast('Trip deleted.');
      navigate('/trips', { replace: true });
    } catch (deleteError) {
      toast(deleteError instanceof ApiError ? deleteError.message : 'Could not delete this trip.', 'error');
      setDeleting(false);
    }
  };

  if (loading) return <DetailsSkeleton />;

  if (!plan) {
    return (
      <div className="grid min-h-[80vh] place-items-center bg-[#f7fafc] px-5 pt-20">
        <div className="max-w-md text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-white text-sky-500 shadow-soft">
            <Compass size={28} />
          </span>
          <h1 className="mt-5 text-2xl font-semibold text-navy-950">{error || 'Itinerary not found'}</h1>
          <p className="mt-2 text-sm leading-relaxed text-navy-500">
            The plan may have been deleted, or your draft session expired. Let’s find you somewhere new.
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <Link to="/planner" className="btn-primary">Plan a trip <Sparkles size={15} /></Link>
            <Link to="/trips" className="btn-secondary">My trips</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#f7fafc] pb-20">
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-950 pb-8 pt-[74px] text-white">
        <img
          src={plan.image || GENERIC_IMAGE}
          alt={`${plan.destination} travel scene`}
          onError={(event) => {
            (event.currentTarget as HTMLImageElement).src = GENERIC_IMAGE;
          }}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/72 to-navy-950/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-transparent to-navy-950/25" />
        <div className="noise-overlay absolute inset-0" />

        <div className="container-wide relative flex min-h-[510px] flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 pt-7">
            <Link to={preview ? '/planner' : '/trips'} className="inline-flex items-center gap-2 text-[11px] font-semibold text-white/55 transition hover:text-white">
              <ArrowLeft size={13} /> {preview ? 'Back to planner' : 'My trips'}
            </Link>
            <div className="flex items-center gap-2">
              <span className="pill-light"><Sparkles size={10} className="text-teal-300" /> {plan.engine}</span>
              {preview && <span className="rounded-full bg-amber-300 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.1em] text-navy-950">Draft</span>}
            </div>
          </div>

          <div className="mt-auto max-w-3xl pb-9 pt-24">
            <div className="flex flex-wrap items-center gap-2">
              <span className="pill-light"><MapPin size={10} /> {plan.destination}, {plan.country}</span>
              {plan.interests.slice(0, 3).map((interest) => (
                <span key={interest} className="rounded-full border border-white/15 bg-white/8 px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.08em] text-white/65 backdrop-blur-md">
                  {interest}
                </span>
              ))}
            </div>
            <h1 className="mt-4 max-w-3xl text-[38px] font-medium leading-[1.03] tracking-[-0.035em] text-white sm:text-[52px] lg:text-[60px]">
              {plan.title}
            </h1>
            <p className="mt-4 max-w-xl text-[13px] leading-relaxed text-white/60 sm:text-sm">{plan.summary}</p>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-semibold text-white/70">
              <span className="flex items-center gap-1.5"><CalendarDays size={13} className="text-sky-300" /> {formatDateRange(plan.startDate, plan.endDate)}</span>
              <span className="flex items-center gap-1.5"><Users size={13} className="text-sky-300" /> {plan.travelers} {plan.travelers === 1 ? 'traveller' : 'travellers'}</span>
              <span className="flex items-center gap-1.5"><StyleIcon size={13} className="text-sky-300" /> {plan.style}</span>
              <span className="flex items-center gap-1.5"><Clock3 size={13} className="text-sky-300" /> {plan.daysCount} days · {plan.nights} nights</span>
            </div>

            <div className="mt-7 flex flex-wrap gap-2.5">
              {preview ? (
                <button type="button" onClick={handleSave} disabled={saving} className="btn-sky">
                  {saving ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
                  {saving ? 'Saving trip…' : 'Save this itinerary'}
                </button>
              ) : (
                <>
                  <button type="button" onClick={() => setEditOpen(true)} className="btn-sky">
                    <Pencil size={15} /> Edit trip
                  </button>
                  <button type="button" onClick={() => window.print()} className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-3.5 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/15">
                    <Printer size={15} /> Print
                  </button>
                </>
              )}
              <button type="button" onClick={() => window.print()} className={cn('inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-3.5 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/15', !preview && 'hidden')}>
                <Printer size={15} /> Print draft
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Quick facts */}
      <div className="border-b border-navy-100 bg-white">
        <div className="container-wide grid grid-cols-2 divide-x divide-navy-100 sm:grid-cols-4">
          {[
            { label: 'Trip estimate', value: formatMoney(budget?.total), icon: Wallet },
            { label: 'Per person', value: formatMoney(budget?.perPerson), icon: Users },
            { label: 'Travel pace', value: plan.pace, icon: Compass },
            { label: 'Best season', value: plan.bestTime.split('·')[0].trim(), icon: Sun },
          ].map((fact) => (
            <div key={fact.label} className="flex items-center gap-2.5 px-2 py-4 sm:justify-center sm:gap-3 sm:px-4">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-navy-50 text-sky-600"><fact.icon size={14} /></span>
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-navy-400">{fact.label}</p>
                <p className="text-[11px] font-bold text-navy-900 sm:text-xs">{fact.value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sticky section nav */}
      <div className="sticky top-[74px] z-40 border-b border-navy-100 bg-white/85 backdrop-blur-xl no-print">
        <div className="container-wide flex items-center justify-between gap-3">
          <div className="no-scrollbar flex items-center gap-1 overflow-x-auto py-2.5">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'itinerary', label: 'Day by day' },
              { id: 'map', label: 'Map' },
              { id: 'taste', label: 'Food' },
              { id: 'essentials', label: 'Essentials' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                className="shrink-0 rounded-full px-3.5 py-2 text-[11px] font-bold text-navy-500 transition hover:bg-navy-50 hover:text-navy-950"
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="hidden shrink-0 items-center gap-2 sm:flex">
            {preview ? (
              <button type="button" onClick={handleSave} disabled={saving} className="btn-primary !py-2">
                {saving ? <Loader2 size={13} className="animate-spin" /> : <CheckCircle2 size={13} />} Save draft
              </button>
            ) : (
              <>
                <button type="button" onClick={() => setEditOpen(true)} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[11px] font-bold text-navy-600 hover:bg-navy-50"><Pencil size={12} /> Edit</button>
                <button type="button" onClick={() => setDeleteOpen(true)} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[11px] font-bold text-rose-700 hover:bg-rose-50"><Trash2 size={12} /> Delete</button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="container-wide pt-7">
        {preview && (
          <div className="mb-6 flex flex-col items-start justify-between gap-3 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3.5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-2.5">
              <Sparkles size={16} className="mt-0.5 shrink-0 text-sky-600" />
              <p className="text-[12px] leading-relaxed text-sky-900">
                <span className="font-bold">This is your draft itinerary.</span>{' '}
                {user ? 'Save it to your travel journal to keep, edit and revisit it later.' : 'Sign in to save, edit and revisit it later.'}
              </p>
            </div>
            <button type="button" onClick={handleSave} disabled={saving} className="shrink-0 rounded-full bg-navy-950 px-4 py-2 text-[11px] font-bold text-white transition hover:bg-navy-800 disabled:opacity-60">
              {saving ? 'Saving…' : user ? 'Save to My Trips' : 'Sign in & save'}
            </button>
          </div>
        )}

        <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px] lg:gap-7">
          {/* Main content */}
          <div className="min-w-0 space-y-7">
            {/* AI insight */}
            <section className="overflow-hidden rounded-[26px] border border-sky-100 bg-gradient-to-br from-sky-50 via-white to-teal-50/50 p-5 sm:p-6">
              <div className="flex items-center gap-2.5">
                <span className="relative grid h-9 w-9 place-items-center rounded-full bg-navy-950 text-sky-300">
                  <Sparkles size={16} />
                  <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-teal-400 ring-2 ring-white" />
                </span>
                <div>
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.15em] text-sky-700">Concierge note</p>
                  <p className="text-[11px] font-bold text-navy-900">A little intelligence behind the plan</p>
                </div>
                <span className="ml-auto hidden rounded-full bg-white/80 px-2.5 py-1 text-[8px] font-bold uppercase tracking-wide text-navy-400 sm:block">{plan.engine}</span>
              </div>
              <p className="mt-4 font-display text-[18px] leading-relaxed text-navy-900 sm:text-[20px]">{plan.aiInsight}</p>
              {plan.aiNotice && (
                <p className="mt-3 flex items-start gap-1.5 text-[10px] leading-relaxed text-navy-400"><Info size={11} className="mt-0.5 shrink-0" /> {plan.aiNotice}</p>
              )}
            </section>

            {/* Overview */}
            <section id="overview" className="scroll-mt-36 rounded-[26px] border border-navy-100 bg-white p-5 sm:p-7">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <span className="eyebrow"><Compass size={11} /> The shape of your trip</span>
                  <h2 className="mt-2 text-[26px] font-semibold tracking-[-0.03em] text-navy-950">A journey with room to breathe</h2>
                </div>
                <div className="flex shrink-0 items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1.5 text-[10px] font-bold text-teal-700">
                  <Check size={11} /> Balanced for {plan.pace.toLowerCase()} days
                </div>
              </div>
              <p className="mt-4 text-[13px] leading-relaxed text-navy-600">{plan.longDescription}</p>
              <p className="mt-3 text-[13px] leading-relaxed text-navy-500">{plan.localNote}</p>

              <div className="mt-5 grid gap-2 sm:grid-cols-3">
                {plan.highlights.slice(0, 3).map((highlight, index) => (
                  <div key={highlight} className="flex items-start gap-2 rounded-xl border border-navy-100 bg-navy-50/40 px-3 py-2.5">
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white text-sky-600 shadow-sm"><Check size={10} strokeWidth={3} /></span>
                    <span className="text-[10px] font-bold leading-relaxed text-navy-700">{highlight}</span>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap gap-2 border-t border-navy-100 pt-4">
                {plan.interests.map((interest) => {
                  const Icon = INTEREST_ICON_MAP[interest] || Sparkles;
                  return (
                    <span key={interest} className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-wide text-navy-500">
                      <Icon size={10} className="text-sky-500" /> {interest}
                    </span>
                  );
                })}
              </div>
            </section>

            {/* Itinerary */}
            <section id="itinerary" className="scroll-mt-36">
              <div className="mb-4 flex items-end justify-between gap-3">
                <div>
                  <span className="eyebrow"><CalendarDays size={11} /> Day by day</span>
                  <h2 className="mt-2 text-[28px] font-semibold tracking-[-0.03em] text-navy-950 sm:text-[32px]">
                    The days, thoughtfully shaped
                  </h2>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <button type="button" onClick={() => setOpenDays(new Set(plan.days.map((day) => day.day)))} className="rounded-full border border-navy-200 bg-white px-3 py-1.5 text-[10px] font-bold text-navy-500 transition hover:border-sky-300 hover:text-sky-700">
                    Expand all
                  </button>
                  <button type="button" onClick={() => setOpenDays(new Set())} className="rounded-full border border-navy-200 bg-white px-3 py-1.5 text-[10px] font-bold text-navy-500 transition hover:border-sky-300 hover:text-sky-700">
                    Collapse
                  </button>
                </div>
              </div>
              <div className="space-y-3">
                {plan.days.map((day) => (
                  <DayCard key={day.day} day={day} open={openDays.has(day.day)} onToggle={() => toggleDay(day.day)} />
                ))}
              </div>
            </section>

            {/* Map */}
            <section id="map" className="scroll-mt-36 rounded-[26px] border border-navy-100 bg-white p-4 sm:p-6">
              <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                  <span className="eyebrow"><Route size={11} /> Your route</span>
                  <h2 className="mt-2 text-[26px] font-semibold tracking-[-0.03em] text-navy-950">Everything, mapped</h2>
                </div>
                <p className="text-[10px] text-navy-400">Tap a pin for details · {plan.attractions.length} key places</p>
              </div>
              <PlacesMap
                places={plan.attractions}
                center={plan.coordinates}
                height="390px"
                showRoute
                stayLabel={`${plan.stay.area} · ${plan.stay.type}`}
              />
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {plan.attractions.map((attraction, index) => (
                  <div key={attraction.name} className="flex items-start gap-2.5 rounded-xl border border-navy-100 bg-[#fbfdfe] p-2.5">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-sky-50 text-[10px] font-extrabold text-sky-700">{index + 1}</span>
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-bold text-navy-900">{attraction.name}</p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-[9px] text-navy-400">
                        {attraction.category} · <Star size={8} className="fill-amber-400 text-amber-400" /> {attraction.rating} · {attraction.cost > 0 ? formatMoney(attraction.cost) : 'Free'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Food */}
            <section id="taste" className="scroll-mt-36 rounded-[26px] border border-navy-100 bg-white p-5 sm:p-6">
              <span className="eyebrow"><UtensilsCrossed size={11} /> Eat like a local</span>
              <h2 className="mt-2 text-[26px] font-semibold tracking-[-0.03em] text-navy-950">The flavours to seek out</h2>
              <p className="mt-1.5 text-[12px] text-navy-500">A short list worth building a day around.</p>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {plan.foods.map((food, index) => (
                  <div key={food.name} className="group relative overflow-hidden rounded-2xl border border-navy-100 bg-gradient-to-b from-[#fbfdfe] to-white p-4 transition hover:-translate-y-0.5 hover:border-sand-300 hover:shadow-soft">
                    <div className="flex items-center justify-between">
                      <span className="grid h-8 w-8 place-items-center rounded-xl bg-sand-100 text-sand-700"><UtensilsCrossed size={14} /></span>
                      <span className="text-[9px] font-bold uppercase tracking-wide text-navy-400">0{index + 1}</span>
                    </div>
                    <p className="mt-3 text-[13px] font-bold text-navy-950">{food.name}</p>
                    <p className="mt-1 text-[10px] leading-relaxed text-navy-500">{food.description}</p>
                    <div className="mt-3 flex items-center justify-between border-t border-navy-100 pt-2.5 text-[9px]">
                      <span className="font-bold uppercase tracking-wide text-sand-700">{food.type}</span>
                      <span className="font-bold text-navy-700">~{formatMoney(food.price)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Essentials */}
            <section id="essentials" className="scroll-mt-36 grid gap-4 sm:grid-cols-2">
              <div className="rounded-[26px] border border-navy-100 bg-white p-5">
                <div className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-xl bg-sky-50 text-sky-600"><Sparkles size={15} /></span>
                  <h3 className="text-base font-bold text-navy-950">Good to know</h3>
                </div>
                <ul className="mt-4 space-y-3">
                  {plan.tips.map((tip, index) => (
                    <li key={index} className="flex items-start gap-2 text-[11px] leading-relaxed text-navy-500">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-[26px] border border-navy-100 bg-white p-5">
                <div className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-xl bg-teal-50 text-teal-600"><CheckCircle2 size={15} /></span>
                  <h3 className="text-base font-bold text-navy-950">Pack this</h3>
                </div>
                <ul className="mt-4 grid grid-cols-1 gap-2">
                  {plan.packingList.slice(0, 8).map((item) => (
                    <li key={item} className="flex items-start gap-2 text-[10px] leading-relaxed text-navy-500">
                      <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border border-navy-200 text-transparent"><Check size={9} /></span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <div className="flex items-start gap-2 rounded-2xl border border-navy-100 bg-white p-4 text-[10px] leading-relaxed text-navy-400">
              <ShieldCheck size={15} className="mt-0.5 shrink-0 text-teal-500" />
              <p>{plan.visaNote} Local prices and opening hours can change — confirm key bookings before you travel.</p>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="space-y-4 lg:sticky lg:top-[142px]">
            <WeatherWidget
              lat={plan.coordinates?.lat}
              lng={plan.coordinates?.lng}
              destination={plan.destination}
              fallbackNote={plan.weather?.note}
            />

            <div className="rounded-3xl border border-navy-100 bg-white p-5 shadow-[0_12px_40px_-30px_rgba(7,27,46,.3)]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-xl bg-teal-50 text-teal-600"><Wallet size={15} /></span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-navy-400">Trip budget</p>
                    <p className="text-[11px] font-bold text-navy-900">Your estimate</p>
                  </div>
                </div>
                <span className={cn('rounded-full px-2.5 py-1 text-[9px] font-bold', budgetUsage <= 100 ? 'bg-teal-50 text-teal-700' : 'bg-amber-50 text-amber-700')}>
                  {budgetUsage <= 100 ? 'Within target' : `${budgetUsage - 100}% over`}
                </span>
              </div>

              <div className="mt-4 flex items-end justify-between">
                <p className="font-display text-[38px] leading-none text-navy-950">{formatMoney(budget?.total)}</p>
                <p className="pb-1 text-[10px] text-navy-400">for {plan.travelers}</p>
              </div>
              <div className="mt-3">
                <div className="mb-1.5 flex items-center justify-between text-[9px] font-semibold text-navy-400">
                  <span>Target {formatMoney(plan.budgetTarget)}</span>
                  <span>{budgetUsage}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-navy-100">
                  <div
                    className={cn('h-full rounded-full transition-all duration-700', budgetUsage <= 100 ? 'bg-gradient-to-r from-sky-500 to-teal-400' : 'bg-gradient-to-r from-amber-400 to-rose-400')}
                    style={{ width: `${Math.min(100, budgetUsage)}%` }}
                  />
                </div>
              </div>

              <div className="mt-4 space-y-2">
                {budgetCategories.slice(0, 4).map((category) => (
                  <div key={category.key} className="flex items-center gap-2 text-[9px]">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: category.color }} />
                    <span className="flex-1 text-navy-500">{category.label}</span>
                    <span className="font-bold text-navy-800">{formatMoney(category.value)}</span>
                  </div>
                ))}
              </div>

              <Link
                to={preview ? '/preview/budget' : `/trips/${id}/budget`}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-navy-200 py-2.5 text-[11px] font-bold text-navy-800 transition hover:border-sky-300 hover:bg-sky-50"
              >
                Full budget breakdown <ArrowUpRight size={13} />
              </Link>
              <p className="mt-3 text-[9px] leading-relaxed text-navy-400">{budget?.note}</p>
            </div>

            <div className="rounded-3xl border border-navy-100 bg-white p-5">
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-indigo-50 text-indigo-500"><BedDouble size={15} /></span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-navy-400">Where you’ll stay</p>
                  <p className="text-[11px] font-bold text-navy-900">{plan.stay.area}</p>
                </div>
              </div>
              <p className="mt-3 text-[11px] font-semibold text-navy-700">{plan.stay.type}</p>
              <p className="mt-1 text-[10px] leading-relaxed text-navy-400">{plan.stay.why}</p>
              <div className="mt-3 flex items-center justify-between rounded-xl bg-navy-50 px-3 py-2 text-[10px]">
                <span className="text-navy-400">{plan.stay.rooms} {plan.stay.rooms === 1 ? 'room' : 'rooms'} · est. nightly</span>
                <span className="font-bold text-navy-900">{formatMoney(plan.stay.nightlyEstimate)}</span>
              </div>
            </div>

            <div className="rounded-3xl border border-navy-100 bg-white p-5">
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-sky-50 text-sky-600"><Car size={15} /></span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-navy-400">Getting around</p>
                  <p className="text-[11px] font-bold text-navy-900">Suggested transport</p>
                </div>
              </div>
              <div className="mt-3 space-y-3">
                {plan.transportation.slice(0, 3).map((transport) => {
                  const Icon = transportIcon(transport.mode);
                  return (
                    <div key={transport.mode} className="flex items-start gap-2.5">
                      <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-navy-50 text-navy-500"><Icon size={11} /></span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-bold text-navy-800">{transport.mode}</p>
                        <p className="mt-0.5 line-clamp-2 text-[9px] leading-relaxed text-navy-400">{transport.description}</p>
                      </div>
                      <span className="text-[9px] font-bold text-navy-700">{transport.estimatedCost ? formatMoney(transport.estimatedCost) : 'Free'}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {plan.phrases?.length > 0 && (
              <div className="rounded-3xl border border-navy-100 bg-navy-950 p-5 text-white">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-sky-300">A few local words</p>
                <div className="mt-3 space-y-2.5">
                  {plan.phrases.slice(0, 3).map((phrase) => (
                    <div key={phrase.phrase} className="flex items-baseline justify-between gap-3 border-b border-white/8 pb-2 last:border-0 last:pb-0">
                      <span className="font-display text-base text-white">{phrase.phrase}</span>
                      <span className="text-[9px] text-white/70">{phrase.meaning}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-navy-100 bg-white p-4">
              <div className="flex items-start gap-2">
                <ShieldCheck size={14} className="mt-0.5 shrink-0 text-teal-500" />
                <p className="text-[9px] leading-relaxed text-navy-400">
                  Your itinerary is private to your account. Prices are thoughtful estimates, not live quotes.
                </p>
              </div>
            </div>

            {!preview && (
              <button type="button" onClick={() => setDeleteOpen(true)} className="flex w-full items-center justify-center gap-2 rounded-full border border-rose-100 bg-white py-2.5 text-[10px] font-bold text-rose-700 transition hover:bg-rose-50">
                <Trash2 size={12} /> Delete this trip
              </button>
            )}
          </aside>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-[26px] border border-navy-100 bg-white px-6 py-6 sm:flex-row">
          <div>
            <p className="text-base font-bold text-navy-950">Already dreaming of the next one?</p>
            <p className="mt-1 text-[11px] text-navy-400">Your next itinerary is only a few details away.</p>
          </div>
          <div className="flex gap-2">
            {!preview && <Link to="/trips" className="btn-secondary !py-3">All my trips</Link>}
            <Link to="/planner" className="btn-primary !py-3">Plan another trip <ArrowRight size={15} /></Link>
          </div>
        </div>
      </div>

      {!preview && (
        <>
          <EditTripModal
            open={editOpen}
            trip={editableTrip}
            onClose={() => setEditOpen(false)}
            onSaved={(updatedTrip) => setPlan(updatedTrip.plan)}
          />
          <ConfirmDialog
            open={deleteOpen}
            title="Delete this trip?"
            message="This will permanently remove the itinerary from your travel journal. It cannot be undone."
            confirmLabel="Delete trip"
            busy={deleting}
            onClose={() => setDeleteOpen(false)}
            onConfirm={handleDelete}
          />
        </>
      )}
    </div>
  );
}
