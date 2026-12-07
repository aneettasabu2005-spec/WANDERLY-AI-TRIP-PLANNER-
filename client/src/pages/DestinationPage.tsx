import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  Compass,
  Crown,
  Globe2,
  Landmark,
  Languages,
  MapPin,
  Mountain,
  Plane,
  Route,
  Sparkles,
  Star,
  Sun,
  TreePine,
  UtensilsCrossed,
  Wallet,
  Waves,
  Info,
} from 'lucide-react';
import { api, ApiError } from '../lib/api';
import type { Destination } from '../types';
import { WeatherWidget } from '../components/WeatherWidget';
import { PlacesMap } from '../components/PlacesMap';
import { Reveal } from '../components/Reveal';
import { formatMoney, todayIso } from '../lib/format';
import { GENERIC_IMAGE } from '../lib/constants';

function categoryIcon(category: string) {
  const value = category.toLowerCase();
  if (value.includes('beach') || value.includes('water')) return Waves;
  if (value.includes('nature')) return TreePine;
  if (value.includes('mountain') || value.includes('adventure')) return Mountain;
  if (value.includes('food')) return UtensilsCrossed;
  if (value.includes('histor') || value.includes('culture')) return Landmark;
  return MapPin;
}

function DestinationSkeleton() {
  return (
    <div className="pt-[74px]">
      <div className="skeleton h-[520px] w-full rounded-none" />
      <div className="container-wide -mt-16 relative">
        <div className="grid gap-6 lg:grid-cols-[1fr_350px]">
          <div className="space-y-5">
            <div className="skeleton h-56 rounded-[26px]" />
            <div className="skeleton h-80 rounded-[26px]" />
          </div>
          <div className="skeleton h-64 rounded-[26px]" />
        </div>
      </div>
    </div>
  );
}

export default function DestinationPage() {
  const { slug } = useParams();
  const [destination, setDestination] = useState<Destination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    api
      .destination(slug)
      .then((response) => {
        if (active) {
          setDestination(response.destination);
          setError('');
        }
      })
      .catch((loadError) => {
        if (active) setError(loadError instanceof ApiError ? loadError.message : 'Could not load this destination.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (destination) document.title = `${destination.name}, ${destination.country} · Wanderly`;
    return () => {
      document.title = 'Wanderly — AI Travel Planner';
    };
  }, [destination]);

  const plannerLink = useMemo(() => {
    if (!destination) return '/planner';
    const params = new URLSearchParams({
      destination: `${destination.name}, ${destination.country}`,
      startDate: todayIso(30),
      endDate: todayIso(30 + Math.max(2, destination.idealDays) - 1),
      travelers: '2',
    });
    return `/planner?${params.toString()}`;
  }, [destination]);

  const mapPlaces = useMemo(
    () =>
      destination
        ? destination.attractions.map((attraction, index) => ({ ...attraction, order: index + 1 }))
        : [],
    [destination],
  );

  if (loading) return <DestinationSkeleton />;

  if (!destination) {
    return (
      <div className="grid min-h-[80vh] place-items-center bg-[#f7fafc] px-5 pt-20">
        <div className="max-w-md text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-white text-sky-500 shadow-soft">
            <Compass size={28} />
          </span>
          <h1 className="mt-5 text-2xl font-semibold text-navy-950">This place is off the map.</h1>
          <p className="mt-2 text-sm leading-relaxed text-navy-500">
            {error || 'We could not find that destination. It may have moved, or the link may be incomplete.'}
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <Link to="/explore" className="btn-primary">Explore destinations <Compass size={15} /></Link>
            <Link to="/planner" className="btn-secondary">Plan a trip</Link>
          </div>
        </div>
      </div>
    );
  }

  const tiers = [
    { key: 'budget', label: 'Budget', description: 'Guesthouses, local tables, smart transport.', icon: Wallet },
    { key: 'comfort', label: 'Comfort', description: 'Boutique stays and a few special dinners.', icon: Sparkles },
    { key: 'luxury', label: 'Luxury', description: 'Exceptional hotels, private access, no rush.', icon: Crown },
  ] as const;

  return (
    <div className="bg-[#f7fafc] pb-20">
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-950 pt-[74px] text-white">
        <img
          src={destination.image || GENERIC_IMAGE}
          alt={`${destination.name}, ${destination.country}`}
          onError={(event) => {
            (event.currentTarget as HTMLImageElement).src = GENERIC_IMAGE;
          }}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/75 to-navy-950/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-transparent to-navy-950/30" />
        <div className="noise-overlay absolute inset-0" />

        <div className="container-wide relative flex min-h-[560px] flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 pt-7">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-white/50">
              <Link to="/explore" className="transition hover:text-white">Explore</Link>
              <span className="text-white/25">/</span>
              <span>{destination.continent}</span>
              <span className="text-white/25">/</span>
              <span className="text-white/80">{destination.name}</span>
            </div>
            <Link to="/explore" className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3.5 py-2 text-[10px] font-bold text-white/65 backdrop-blur-md transition hover:bg-white/15 hover:text-white">
              <ArrowLeft size={12} /> All destinations
            </Link>
          </div>

          <div className="mt-auto max-w-3xl pb-12 pt-28">
            <div className="flex flex-wrap items-center gap-2">
              <span className="pill-light"><MapPin size={10} /> {destination.country}</span>
              <span className="rounded-full border border-white/15 bg-white/8 px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.08em] text-white/65 backdrop-blur-md">
                {destination.continent}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1.5 text-[10px] font-extrabold text-navy-900 backdrop-blur-md">
                <Star size={10} className="fill-amber-400 text-amber-400" /> {destination.rating.toFixed(1)}
                <span className="font-semibold text-navy-400">({destination.reviews.toLocaleString()})</span>
              </span>
            </div>

            <h1 className="mt-4 text-[48px] font-medium leading-[0.97] tracking-[-0.045em] text-white sm:text-[72px] lg:text-[82px]">
              {destination.name}
            </h1>
            <p className="mt-3 max-w-xl font-display text-[20px] leading-snug text-white/75 sm:text-[24px]">
              {destination.tagline}
            </p>
            <p className="mt-4 max-w-2xl text-[13px] leading-relaxed text-white/55 sm:text-sm">
              {destination.description}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-semibold text-white/65">
              <span className="flex items-center gap-1.5"><CalendarDays size={13} className="text-sky-300" /> Best {destination.bestTime}</span>
              <span className="flex items-center gap-1.5"><Clock3 size={13} className="text-sky-300" /> {destination.idealDays} ideal days</span>
              <span className="flex items-center gap-1.5"><Wallet size={13} className="text-sky-300" /> {formatMoney(destination.dailyBudget.comfort)} / day</span>
            </div>

            <div className="mt-7 flex flex-wrap gap-2.5">
              <Link to={plannerLink} className="btn-sky">
                <Sparkles size={16} /> Plan a trip here
              </Link>
              <button
                type="button"
                onClick={() => document.getElementById('unmissable')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-3.5 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/15"
              >
                See what’s unmissable <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Quick facts */}
      <div className="border-b border-navy-100 bg-white">
        <div className="container-wide grid grid-cols-2 divide-x divide-navy-100 sm:grid-cols-4">
          {[
            { label: 'Best time', value: destination.bestTime.split('·')[0].trim(), icon: Sun },
            { label: 'Ideal stay', value: `${destination.idealDays} days`, icon: Compass },
            { label: 'Currency', value: destination.currency, icon: Wallet },
            { label: 'Language', value: destination.language, icon: Languages },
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

      <div className="container-wide pt-8">
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_350px] lg:gap-7">
          {/* Main */}
          <div className="min-w-0 space-y-6">
            <Reveal>
              <section className="rounded-[26px] border border-navy-100 bg-white p-5 sm:p-7">
                <span className="eyebrow"><Compass size={11} /> The character of the place</span>
                <h2 className="mt-2 text-[26px] font-semibold tracking-[-0.03em] text-navy-950 sm:text-[30px]">
                  Why {destination.name} stays with you
                </h2>
                <p className="mt-4 text-[13px] leading-relaxed text-navy-600">{destination.longDescription}</p>

                <div className="mt-6 grid gap-2 sm:grid-cols-3">
                  {destination.highlights.map((highlight) => (
                    <div key={highlight} className="flex items-start gap-2 rounded-xl border border-navy-100 bg-navy-50/40 px-3 py-2.5">
                      <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white text-sky-600 shadow-sm"><Check size={10} strokeWidth={3} /></span>
                      <span className="text-[10px] font-bold leading-relaxed text-navy-700">{highlight}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap gap-1.5 border-t border-navy-100 pt-4">
                  {destination.tags.map((tag) => (
                    <span key={tag} className="rounded-full bg-sky-50 px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-wide text-sky-700">{tag}</span>
                  ))}
                </div>
              </section>
            </Reveal>

            <section id="unmissable" className="scroll-mt-32">
              <div className="mb-4 flex items-end justify-between gap-3">
                <div>
                  <span className="eyebrow"><Star size={11} /> The unmissables</span>
                  <h2 className="mt-2 text-[28px] font-semibold tracking-[-0.03em] text-navy-950 sm:text-[32px]">
                    Worth building a day around
                  </h2>
                </div>
                <span className="hidden shrink-0 rounded-full bg-white px-3 py-1.5 text-[10px] font-bold text-navy-500 shadow-soft sm:block">
                  {destination.attractions.length} key places
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {destination.attractions.map((attraction, index) => {
                  const Icon = categoryIcon(attraction.category);
                  return (
                    <Reveal key={attraction.name} delay={Math.min(index * 50, 200)}>
                      <article className="group flex h-full flex-col rounded-2xl border border-navy-100 bg-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-soft">
                        <div className="flex items-start justify-between gap-3">
                          <span className="grid h-9 w-9 place-items-center rounded-xl bg-sky-50 text-sky-600"><Icon size={16} /></span>
                          <span className="flex items-center gap-1 rounded-full bg-amber-50 px-2 py-1 text-[9px] font-extrabold text-amber-700">
                            <Star size={9} className="fill-amber-500 text-amber-500" /> {attraction.rating}
                          </span>
                        </div>
                        <p className="mt-3 text-[13px] font-bold text-navy-950">{attraction.name}</p>
                        <p className="mt-1 flex-1 text-[11px] leading-relaxed text-navy-500">{attraction.description}</p>
                        <div className="mt-3 flex items-center justify-between border-t border-navy-100 pt-2.5 text-[9px] font-semibold text-navy-400">
                          <span className="flex items-center gap-2">
                            <span className="rounded-full bg-navy-50 px-2 py-0.5 uppercase tracking-wide">{attraction.category}</span>
                            <span className="flex items-center gap-1"><Clock3 size={9} /> {attraction.duration}</span>
                          </span>
                          <span className="font-bold text-navy-700">{attraction.cost > 0 ? formatMoney(attraction.cost) : 'Free'}</span>
                        </div>
                      </article>
                    </Reveal>
                  );
                })}
              </div>
            </section>

            <Reveal>
              <section className="rounded-[26px] border border-navy-100 bg-white p-4 sm:p-6">
                <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                  <div>
                    <span className="eyebrow"><Route size={11} /> The lie of the land</span>
                    <h2 className="mt-2 text-[26px] font-semibold tracking-[-0.03em] text-navy-950">Everything, mapped</h2>
                  </div>
                  <p className="text-[10px] text-navy-400">Tap a pin for details · {destination.attractions.length} places</p>
                </div>
                <PlacesMap places={mapPlaces} center={destination.coordinates} height="400px" showRoute />
              </section>
            </Reveal>

            <Reveal>
              <section className="rounded-[26px] border border-navy-100 bg-white p-5 sm:p-6">
                <span className="eyebrow"><UtensilsCrossed size={11} /> Eat like a local</span>
                <h2 className="mt-2 text-[26px] font-semibold tracking-[-0.03em] text-navy-950">The flavours to seek out</h2>
                <p className="mt-1.5 text-[12px] text-navy-500">A short list worth planning an afternoon around.</p>
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  {destination.foods.map((food, index) => (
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
            </Reveal>

            <Reveal>
              <section className="grid gap-4 sm:grid-cols-[1.1fr_.9fr]">
                <div className="rounded-[26px] border border-navy-100 bg-white p-5">
                  <div className="flex items-center gap-2">
                    <span className="grid h-8 w-8 place-items-center rounded-xl bg-sky-50 text-sky-600"><Sparkles size={15} /></span>
                    <h3 className="text-base font-bold text-navy-950">Good to know</h3>
                  </div>
                  <ul className="mt-4 space-y-3">
                    {destination.tips.map((tip, index) => (
                      <li key={index} className="flex items-start gap-2 text-[11px] leading-relaxed text-navy-500">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-[26px] border border-navy-100 bg-white p-5">
                  <div className="flex items-center gap-2">
                    <span className="grid h-8 w-8 place-items-center rounded-xl bg-teal-50 text-teal-600"><Plane size={15} /></span>
                    <h3 className="text-base font-bold text-navy-950">Arriving well</h3>
                  </div>
                  <div className="mt-4 space-y-3">
                    {[
                      { icon: Plane, label: 'Main airport', value: destination.airport },
                      { icon: Globe2, label: 'Currency', value: destination.currency },
                      { icon: Languages, label: 'Language', value: destination.language },
                      { icon: CalendarDays, label: 'Best season', value: destination.bestTime },
                    ].map((item) => (
                      <div key={item.label} className="flex items-center gap-2.5">
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-navy-50 text-navy-500"><item.icon size={12} /></span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-navy-400">{item.label}</p>
                          <p className="truncate text-[11px] font-bold text-navy-800">{item.value}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </Reveal>

            <div className="flex items-start gap-2 rounded-2xl border border-navy-100 bg-white p-4 text-[10px] leading-relaxed text-navy-400">
              <Info size={15} className="mt-0.5 shrink-0 text-sky-500" />
              <p>Prices are considered estimates in USD, not live quotes. Opening hours and local conditions can change — confirm key bookings before you travel.</p>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-[26px] border border-navy-100 bg-white shadow-[0_20px_60px_-36px_rgba(7,27,46,.35)]">
              <div className="relative h-32">
                <img src={destination.image || GENERIC_IMAGE} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 to-navy-950/10" />
                <div className="absolute inset-x-4 bottom-3">
                  <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-white/55">Your next trip</p>
                  <p className="font-display text-xl text-white">{destination.name}</p>
                </div>
              </div>
              <div className="p-5">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-navy-400">Suggested dates</span>
                    <span className="font-bold text-navy-800">Next {destination.idealDays + 5} days</span>
                  </div>
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-navy-400">Ideal length</span>
                    <span className="font-bold text-navy-800">{destination.idealDays} days</span>
                  </div>
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-navy-400">Comfort budget</span>
                    <span className="font-bold text-navy-800">{formatMoney(destination.dailyBudget.comfort)} / day</span>
                  </div>
                </div>
                <Link to={plannerLink} className="btn-sky mt-4 w-full !py-3">
                  <Sparkles size={15} /> Plan this trip
                </Link>
                <p className="mt-2.5 text-center text-[9px] text-navy-400">Prefilled with the best dates and a comfortable budget.</p>
              </div>
            </div>

            <WeatherWidget
              lat={destination.coordinates?.lat}
              lng={destination.coordinates?.lng}
              destination={destination.name}
              fallbackNote={`Live forecasts appear closer to your dates. ${destination.name} is at its best ${destination.bestTime.toLowerCase()}.`}
            />

            <div className="rounded-[26px] border border-navy-100 bg-white p-5">
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-teal-50 text-teal-600"><Wallet size={15} /></span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-navy-400">Daily budget</p>
                  <p className="text-[11px] font-bold text-navy-900">Per person, per day</p>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                {tiers.map((tier) => (
                  <div
                    key={tier.key}
                    className={`rounded-xl border p-3 ${tier.key === 'comfort' ? 'border-sky-200 bg-sky-50/60' : 'border-navy-100 bg-[#fbfdfe]'}`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-[11px] font-bold text-navy-900">
                        <tier.icon size={13} className={tier.key === 'comfort' ? 'text-sky-600' : 'text-navy-400'} /> {tier.label}
                      </span>
                      <span className="text-[12px] font-extrabold text-navy-950">{formatMoney(destination.dailyBudget[tier.key])}</span>
                    </div>
                    <p className="mt-1 text-[9px] leading-relaxed text-navy-400">{tier.description}</p>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[9px] leading-relaxed text-navy-400">Excludes international flights. The planner builds a full estimate for your dates and group.</p>
            </div>

            <div className="rounded-[26px] border border-navy-100 bg-white p-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-navy-400">At a glance</p>
              <div className="mt-3 divide-y divide-navy-100">
                {[
                  { icon: MapPin, label: 'Where', value: `${destination.name}, ${destination.country}` },
                  { icon: Globe2, label: 'Continent', value: destination.continent },
                  { icon: Plane, label: 'Airport', value: destination.airport },
                  { icon: Languages, label: 'Language', value: destination.language },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-2.5 py-2.5 first:pt-0 last:pb-0">
                    <item.icon size={13} className="shrink-0 text-sky-500" />
                    <span className="min-w-0 flex-1 text-[10px] text-navy-400">{item.label}</span>
                    <span className="max-w-[60%] truncate text-right text-[10px] font-bold text-navy-800">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>

        {/* Bottom CTA */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-[26px] border border-navy-100 bg-white px-6 py-6 sm:flex-row">
          <div>
            <p className="text-base font-bold text-navy-950">Ready to see it in days, not tabs?</p>
            <p className="mt-1 text-[11px] text-navy-400">A full itinerary with food, budget and routes is about a minute away.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/explore" className="btn-secondary !py-3">Keep exploring</Link>
            <Link to={plannerLink} className="btn-primary !py-3">Plan {destination.name} <ArrowRight size={15} /></Link>
          </div>
        </div>
      </div>
    </div>
  );
}
