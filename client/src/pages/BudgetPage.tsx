import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Car,
  CheckCircle2,
  Download,
  Info,
  PieChart as PieChartIcon,
  Plane,
  ShoppingBag,
  Sparkles,
  Ticket,
  TrendingUp,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api, ApiError } from '../lib/api';
import type { ItineraryPlan } from '../types';
import { budgetPercent, cn, formatMoney } from '../lib/format';
import { BUDGET_CATEGORIES } from '../lib/constants';

const PREVIEW_KEY = 'wanderly_preview_plan';

const CATEGORY_ICONS: Record<string, typeof Plane> = {
  flights: Plane,
  accommodation: BedDouble,
  food: UtensilsCrossed,
  activities: Ticket,
  transportation: Car,
  shopping: ShoppingBag,
  misc: Sparkles,
};

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number; color?: string; payload?: { color?: string; name?: string } }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-navy-100 bg-white/95 px-3.5 py-2.5 shadow-lift backdrop-blur-md">
      <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-navy-400">{label || payload[0]?.name}</p>
      <p className="mt-1 text-sm font-extrabold text-navy-950">{formatMoney(payload[0]?.value)}</p>
    </div>
  );
}

function BudgetSkeleton() {
  return (
    <div className="pt-[74px]">
      <div className="skeleton h-[360px] w-full rounded-none" />
      <div className="container-wide -mt-14 space-y-5">
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => <div key={index} className="skeleton h-32 rounded-3xl" />)}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="skeleton h-96 rounded-3xl" />
          <div className="skeleton h-96 rounded-3xl" />
        </div>
      </div>
    </div>
  );
}

export default function BudgetPage({ preview = false }: { preview?: boolean }) {
  const { id } = useParams();
  const [plan, setPlan] = useState<ItineraryPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (preview) {
      try {
        const raw = sessionStorage.getItem(PREVIEW_KEY);
        if (raw) setPlan(JSON.parse(raw));
        else setError('This draft itinerary is no longer available.');
      } catch {
        setError('This draft itinerary could not be read.');
      }
      setLoading(false);
      return;
    }
    if (!id) return;
    let active = true;
    api
      .trip(id)
      .then((response) => {
        if (active) setPlan(response.trip.plan);
      })
      .catch((loadError) => {
        if (active) setError(loadError instanceof ApiError ? loadError.message : 'Could not load the budget.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, preview]);

  useEffect(() => {
    if (plan) document.title = `Budget · ${plan.destination} · Wanderly`;
    return () => {
      document.title = 'Wanderly — AI Travel Planner';
    };
  }, [plan]);

  const budget = plan?.estimatedBudget;
  const pieData = useMemo(
    () =>
      budget
        ? BUDGET_CATEGORIES.map((category) => ({
            ...category,
            value: Number(budget[category.key as keyof typeof budget] || 0),
          })).filter((category) => category.value > 0)
        : [],
    [budget],
  );

  const dailyData = useMemo(
    () =>
      plan?.days.map((day) => ({
        day: `D${day.day}`,
        cost: day.estimatedCost,
      })) || [],
    [plan],
  );

  if (loading) return <BudgetSkeleton />;

  if (!plan || !budget) {
    return (
      <div className="grid min-h-[80vh] place-items-center bg-[#f7fafc] px-5 pt-20">
        <div className="max-w-md text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-white text-sky-500 shadow-soft">
            <Wallet size={27} />
          </span>
          <h1 className="mt-5 text-2xl font-semibold text-navy-950">Budget unavailable</h1>
          <p className="mt-2 text-sm leading-relaxed text-navy-500">{error || 'We could not find this itinerary.'}</p>
          <div className="mt-6 flex justify-center gap-2">
            <Link to="/planner" className="btn-primary">Plan a trip <Sparkles size={15} /></Link>
            <Link to="/trips" className="btn-secondary">My trips</Link>
          </div>
        </div>
      </div>
    );
  }

  const overBudget = budget.total > plan.budgetTarget;
  const difference = Math.abs(budget.total - plan.budgetTarget);
  const usage = plan.budgetTarget > 0 ? Math.round((budget.total / plan.budgetTarget) * 100) : 0;
  const backLink = preview ? '/preview' : `/trips/${id}`;

  const savingTips = [
    {
      icon: BedDouble,
      title: 'Shift the stay, keep the trip',
      text: 'A well-located guesthouse instead of a full-service hotel can save 20–30% without changing your days.',
    },
    {
      icon: UtensilsCrossed,
      title: 'Eat where the locals eat',
      text: 'A market lunch and one standout dinner usually beats three tourist-menu meals — and tastes better.',
    },
    {
      icon: Car,
      title: 'Use the city’s rhythm',
      text: 'Transit passes, early-bird tickets and one paid highlight per day keep costs down without dulling the trip.',
    },
  ];

  return (
    <div className="bg-[#f7fafc] pb-20">
      {/* Header */}
      <section className="relative overflow-hidden bg-navy-950 pb-24 pt-[74px] text-white">
        <img src={plan.image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/93 to-navy-950/60" />
        <div className="absolute inset-0 bg-grid-fade bg-[size:64px_64px] opacity-25" />
        <div className="container-wide relative pt-8">
          <Link to={backLink} className="inline-flex items-center gap-2 text-[11px] font-semibold text-white/50 transition hover:text-white">
            <ArrowLeft size={13} /> Back to itinerary
          </Link>

          <div className="mt-8 grid items-end gap-8 lg:grid-cols-[1fr_380px]">
            <div>
              <span className="eyebrow-light"><Wallet size={12} /> Budget dashboard</span>
              <h1 className="mt-3 text-[38px] font-medium leading-[1.03] text-white sm:text-[52px]">
                Where your money
                <br />
                <span className="display-italic text-sky-200">takes you.</span>
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/55">
                A clear, considered view of your {plan.daysCount}-day journey to {plan.destination} for{' '}
                {plan.travelers} {plan.travelers === 1 ? 'traveller' : 'travellers'}.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="pill-light"><span className="h-1.5 w-1.5 rounded-full bg-teal-300" /> Price estimates in USD</span>
                <span className="pill-light"><Info size={10} /> Not live quotes</span>
                {preview && <span className="rounded-full bg-amber-300 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.1em] text-navy-950">Draft</span>}
              </div>
            </div>

            <div className="rounded-[26px] border border-white/15 bg-white/10 p-5 backdrop-blur-2xl sm:p-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-white/45">Estimated total</p>
              <p className="mt-2 font-display text-[48px] leading-none text-white sm:text-[54px]">{formatMoney(budget.total)}</p>
              <div className="mt-4 flex items-center justify-between text-[11px]">
                <span className="text-white/45">Your target</span>
                <span className="font-bold text-white">{formatMoney(plan.budgetTarget)}</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/15">
                <div
                  className={cn('h-full rounded-full', overBudget ? 'bg-gradient-to-r from-amber-300 to-rose-300' : 'bg-gradient-to-r from-sky-300 to-teal-300')}
                  style={{ width: `${Math.min(100, usage)}%` }}
                />
              </div>
              <div className={cn('mt-3 flex items-center gap-2 rounded-xl px-3 py-2 text-[10px] font-semibold', overBudget ? 'bg-amber-400/15 text-amber-200' : 'bg-teal-400/15 text-teal-200')}>
                {overBudget ? <AlertCircle size={13} /> : <CheckCircle2 size={13} />}
                {overBudget ? `${formatMoney(difference)} above target` : `${formatMoney(difference)} still in the budget`}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container-wide relative -mt-12">
        {/* Stats */}
        <div className="grid gap-3 rounded-[26px] border border-white/80 bg-white p-4 shadow-soft sm:grid-cols-3 sm:p-5">
          {[
            { label: 'Per person', value: formatMoney(budget.perPerson), sub: `${plan.travelers} travellers`, icon: Wallet },
            { label: 'Per day', value: formatMoney(budget.perDay), sub: `${plan.daysCount} days`, icon: TrendingUp },
            { label: 'Daily average / person', value: formatMoney(budget.perDay / Math.max(1, plan.travelers)), sub: 'Excluding flights', icon: PieChartIcon },
          ].map((stat) => (
            <div key={stat.label} className="flex items-center gap-3 rounded-2xl bg-navy-50/60 p-3.5">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-sky-600 shadow-sm"><stat.icon size={17} /></span>
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-navy-400">{stat.label}</p>
                <p className="mt-0.5 text-base font-extrabold text-navy-950">{stat.value}</p>
                <p className="text-[9px] text-navy-400">{stat.sub}</p>
              </div>
            </div>
          ))}
        </div>

        {overBudget && (
          <div className="mt-4 flex flex-col items-start justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-2.5">
              <AlertCircle size={17} className="mt-0.5 shrink-0 text-amber-600" />
              <div>
                <p className="text-xs font-bold text-amber-900">This plan is {formatMoney(difference)} above your target.</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-amber-700">Try a quieter stay area, one fewer paid activity, or a different season to bring it back in line.</p>
              </div>
            </div>
            <Link to="/planner" className="shrink-0 rounded-full bg-amber-900 px-4 py-2 text-[10px] font-bold text-white transition hover:bg-amber-950">
              Adjust my plan
            </Link>
          </div>
        )}

        <div className="mt-5 grid gap-4 lg:grid-cols-[1.05fr_.95fr]">
          {/* Pie */}
          <div className="rounded-[26px] border border-navy-100 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <span className="eyebrow"><PieChartIcon size={11} /> Breakdown</span>
                <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-navy-950">Where it goes</h2>
              </div>
              <span className="rounded-full bg-navy-50 px-2.5 py-1 text-[9px] font-bold text-navy-500">{pieData.length} categories</span>
            </div>
            <div className="relative mt-2 h-[270px]" aria-hidden="true">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="label"
                    cx="50%"
                    cy="50%"
                    innerRadius={74}
                    outerRadius={105}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.key} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip content={<ChartTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-[9px] font-bold uppercase tracking-[0.13em] text-navy-400">Total estimate</p>
                <p className="mt-1 font-display text-3xl text-navy-950">{formatMoney(budget.total)}</p>
                <p className="text-[9px] text-navy-400">{formatMoney(budget.perPerson)} pp</p>
              </div>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2.5">
              {pieData.map((entry) => (
                <div key={entry.key} className="flex items-center gap-2">
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: entry.color }} />
                  <span className="flex-1 text-[10px] text-navy-500">{entry.label}</span>
                  <span className="text-[10px] font-bold text-navy-800">{budgetPercent(entry.value, budget.total)}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Daily bar */}
          <div className="rounded-[26px] border border-navy-100 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <span className="eyebrow"><TrendingUp size={11} /> Daily rhythm</span>
                <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-navy-950">Spend by day</h2>
              </div>
              <span className="rounded-full bg-teal-50 px-2.5 py-1 text-[9px] font-bold text-teal-700">Excludes flights</span>
            </div>
            <div className="mt-4 h-[290px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyData} margin={{ top: 10, right: 4, left: -12, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="#e8eff5" strokeDasharray="4 4" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#94a3b8' }} tickFormatter={(value) => `$${value}`} />
                  <RechartsTooltip content={<ChartTooltip />} cursor={{ fill: '#f1f5f9' }} />
                  <Bar dataKey="cost" name="Estimated cost" fill="#06bdf1" radius={[6, 6, 0, 0]} maxBarSize={38}>
                    {dailyData.map((entry, index) => (
                      <Cell key={entry.day} fill={index === 0 ? '#0bc4ae' : index === dailyData.length - 1 ? '#0ea5e9' : '#38bdf8'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 flex items-center justify-between rounded-xl bg-navy-50 px-3 py-2.5">
              <span className="text-[10px] text-navy-500">Average per day</span>
              <span className="text-xs font-extrabold text-navy-950">{formatMoney(budget.perDay)}</span>
            </div>
          </div>
        </div>

        {/* Category cards */}
        <div className="mt-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold tracking-tight text-navy-950">The line items</h2>
            <span className="text-[10px] text-navy-400">Estimates per trip</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {BUDGET_CATEGORIES.map((category) => {
              const Icon = CATEGORY_ICONS[category.key] || Sparkles;
              const value = Number(budget[category.key as keyof typeof budget] || 0);
              const percent = budgetPercent(value, budget.total);
              return (
                <div key={category.key} className="group rounded-2xl border border-navy-100 bg-white p-4 transition hover:-translate-y-0.5 hover:border-navy-200 hover:shadow-soft">
                  <div className="flex items-center justify-between">
                    <span className="grid h-8 w-8 place-items-center rounded-xl" style={{ backgroundColor: `${category.color}18`, color: category.color }}>
                      <Icon size={15} />
                    </span>
                    <span className="text-[9px] font-bold text-navy-400">{percent}%</span>
                  </div>
                  <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.08em] text-navy-400">{category.label}</p>
                  <p className="mt-0.5 text-lg font-extrabold text-navy-950">{formatMoney(value)}</p>
                  <div className="mt-2 h-1 overflow-hidden rounded-full bg-navy-100">
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${percent}%`, backgroundColor: category.color }} />
                  </div>
                  <p className="mt-1.5 text-[9px] text-navy-400">{formatMoney(value / Math.max(1, plan.travelers))} per person</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-[1.1fr_.9fr]">
          {/* Table */}
          <div className="overflow-hidden rounded-[26px] border border-navy-100 bg-white">
            <div className="border-b border-navy-100 p-5">
              <h2 className="text-lg font-semibold tracking-tight text-navy-950">Full cost summary</h2>
              <p className="mt-0.5 text-[11px] text-navy-400">What the number above is made of.</p>
            </div>
            <div className="divide-y divide-navy-50">
              {BUDGET_CATEGORIES.map((category) => {
                const value = Number(budget[category.key as keyof typeof budget] || 0);
                return (
                  <div key={category.key} className="flex items-center justify-between px-5 py-3">
                    <span className="flex items-center gap-2 text-[11px] font-semibold text-navy-600">
                      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: category.color }} />
                      {category.label}
                    </span>
                    <span className="flex items-center gap-6">
                      <span className="hidden w-16 text-right text-[10px] text-navy-400 sm:block">{formatMoney(value / Math.max(1, plan.travelers))} pp</span>
                      <span className="w-20 text-right text-[11px] font-bold text-navy-900">{formatMoney(value)}</span>
                    </span>
                  </div>
                );
              })}
              <div className="flex items-center justify-between bg-navy-950 px-5 py-4 text-white">
                <span className="text-xs font-bold uppercase tracking-[0.1em]">Total estimate</span>
                <span className="text-base font-extrabold">{formatMoney(budget.total)}</span>
              </div>
            </div>
          </div>

          {/* Save smarter */}
          <div className="rounded-[26px] border border-navy-100 bg-gradient-to-br from-white to-sky-50/60 p-5 sm:p-6">
            <span className="eyebrow"><Sparkles size={11} /> Spend smarter</span>
            <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-navy-950">Small shifts, big difference</h2>
            <div className="mt-4 space-y-3">
              {savingTips.map((tip) => (
                <div key={tip.title} className="flex gap-3 rounded-2xl border border-white bg-white/75 p-3.5">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-600"><tip.icon size={14} /></span>
                  <div>
                    <p className="text-[11px] font-bold text-navy-900">{tip.title}</p>
                    <p className="mt-0.5 text-[10px] leading-relaxed text-navy-400">{tip.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-[9px] leading-relaxed text-amber-800">
              <Info size={12} className="mt-0.5 shrink-0" /> Estimates use average seasonal prices. Flights vary most; check live fares before booking.
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-3 rounded-[26px] border border-navy-100 bg-white p-5 sm:flex-row">
          <Link to={backLink} className="inline-flex items-center gap-2 text-xs font-bold text-navy-700 transition hover:text-sky-700">
            <ArrowLeft size={14} /> Back to the itinerary
          </Link>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => window.print()} className="btn-secondary !py-2.5">
              <Download size={14} /> Save as PDF
            </button>
            <Link to="/planner" className="btn-primary !py-2.5">
              Plan another trip <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
