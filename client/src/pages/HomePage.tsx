import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  Check,
  ChevronDown,
  CircleDollarSign,
  Clock3,
  Compass,
  Heart,
  MapPin,
  Route,
  Sparkles,
  Star,
  Sun,
  Ticket,
  UtensilsCrossed,
  Users,
  WandSparkles,
} from 'lucide-react';
import { api } from '../lib/api';
import type { DestinationSummary } from '../types';
import { SearchWidget } from '../components/SearchWidget';
import { DestinationCard, DestinationCardSkeleton } from '../components/DestinationCard';
import { Reveal } from '../components/Reveal';
import { FEATURES, HOW_IT_WORKS, TESTIMONIALS } from '../lib/constants';
import { formatMoney } from '../lib/format';

const AVATARS = [
  { initials: 'SL', color: 'bg-sky-400' },
  { initials: 'MK', color: 'bg-teal-400' },
  { initials: 'JR', color: 'bg-amber-400' },
  { initials: 'AN', color: 'bg-violet-400' },
];

export default function HomePage() {
  const [destinations, setDestinations] = useState<DestinationSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .destinations()
      .then((response) => {
        if (active) setDestinations(response.destinations);
      })
      .catch(() => {
        // The empty state is handled gracefully below.
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const popular = destinations.slice(0, 8);

  return (
    <div>
      {/* ───────────────────────── HERO ───────────────────────── */}
      <section className="relative min-h-[820px] overflow-hidden bg-navy-950 pb-20 pt-32 text-white sm:min-h-[860px] sm:pt-40 lg:min-h-[900px]">
        <img
          src="/images/destinations/hero-santorini.jpg"
          alt="Whitewashed Santorini village overlooking the Aegean sea"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/78 to-navy-950/15" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-transparent to-navy-950/35" />
        <div className="noise-overlay absolute inset-0" />

        <div className="container-wide relative">
          <div className="max-w-[760px]">
            <div className="animate-fade-up">
              <span className="pill-light">
                <Sparkles size={12} className="text-teal-300" />
                Your personal AI travel concierge
              </span>
            </div>

            <h1 className="mt-6 max-w-[720px] text-[48px] font-medium leading-[0.98] tracking-[-0.045em] text-white text-shadow-hero sm:text-[68px] lg:text-[82px] animate-fade-up [animation-delay:80ms]">
              Travel further.
              <br />
              <span className="display-italic text-sky-200">Wander beautifully.</span>
            </h1>

            <p className="mt-6 max-w-[530px] text-[15px] leading-relaxed text-white/70 sm:text-[17px] animate-fade-up [animation-delay:160ms]">
              Tell us where you’re dreaming of. Wanderly crafts a personal, day-by-day itinerary around
              your budget, your pace and the things you actually love.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 text-[12px] font-semibold text-white/65 animate-fade-up [animation-delay:220ms]">
              <span className="flex items-center gap-1.5"><Check size={14} className="text-teal-300" /> Personalised in minutes</span>
              <span className="flex items-center gap-1.5"><Check size={14} className="text-teal-300" /> Budget-aware planning</span>
              <span className="flex items-center gap-1.5"><Check size={14} className="text-teal-300" /> Free to start</span>
            </div>
          </div>

          <div className="relative mt-10 max-w-[1040px] animate-fade-up [animation-delay:280ms] sm:mt-12">
            <SearchWidget compact />
            <div className="mt-4 flex flex-col justify-between gap-3 px-1 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  {AVATARS.map((avatar) => (
                    <span
                      key={avatar.initials}
                      className={`grid h-8 w-8 place-items-center rounded-full border-2 border-navy-950 text-[9px] font-extrabold text-navy-950 ${avatar.color}`}
                    >
                      {avatar.initials}
                    </span>
                  ))}
                </div>
                <div className="text-[11px] leading-tight">
                  <span className="flex items-center gap-1 font-bold text-white">
                    4.9 <Star size={10} className="fill-amber-300 text-amber-300" />
                  </span>
                  <span className="text-white/55">from 12,400+ happy travellers</span>
                </div>
              </div>
              <p className="text-[11px] text-white/45">
                Currently exploring <span className="font-semibold text-white/75">Santorini, Greece</span>
              </p>
            </div>
          </div>

          <div className="mt-16 hidden items-center justify-between border-t border-white/10 pt-6 sm:flex">
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white/40">
              <Compass size={14} />
              18 handpicked destinations · 60+ local insights
            </div>
            <a href="#destinations" className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white/40 transition hover:text-white/75">
              Scroll to explore <ChevronDown size={14} />
            </a>
          </div>
        </div>
      </section>

      {/* ───────────────────── DESTINATIONS ───────────────────── */}
      <section id="destinations" className="section-pad relative overflow-hidden">
        <div className="pointer-events-none absolute left-1/2 top-0 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-sky-100/40 blur-3xl" />
        <div className="container-wide relative">
          <Reveal className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <span className="eyebrow"><MapPin size={12} /> Places worth the passport stamp</span>
              <h2 className="mt-3 max-w-2xl text-[36px] font-medium leading-[1.05] sm:text-[50px]">
                Your next great story
                <br className="hidden sm:block" /> starts <span className="display-italic text-sky-600">somewhere.</span>
              </h2>
            </div>
            <Link to="/explore" className="link-arrow shrink-0 pb-1">
              Explore all destinations <ArrowRight size={16} />
            </Link>
          </Reveal>

          <div className="mt-9 grid grid-cols-2 gap-3.5 sm:mt-12 sm:gap-5 lg:grid-cols-4">
            {loading
              ? Array.from({ length: 8 }, (_, index) => <DestinationCardSkeleton key={index} />)
              : popular.map((destination, index) => (
                  <Reveal key={destination.slug} delay={Math.min(index * 60, 240)}>
                    <DestinationCard destination={destination} />
                  </Reveal>
                ))}
          </div>

          {!loading && !popular.length && (
            <div className="mt-10 rounded-3xl border border-navy-100 bg-white p-10 text-center">
              <p className="font-semibold text-navy-700">Destinations will appear here once the API is running.</p>
              <p className="mt-1 text-sm text-navy-400">Run <code className="rounded bg-navy-50 px-1.5 py-0.5">npm run dev</code> to start both services.</p>
            </div>
          )}
        </div>
      </section>

      {/* ─────────────────── AI SHOWCASE ─────────────────── */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div className="pointer-events-none absolute inset-0 bg-grid-fade bg-[size:72px_72px] opacity-30" />
        <div className="pointer-events-none absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-sky-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-32 bottom-0 h-[420px] w-[420px] rounded-full bg-teal-400/10 blur-3xl" />

        <div className="container-wide relative grid items-center gap-14 py-20 lg:grid-cols-[.92fr_1.08fr] lg:gap-20 lg:py-28">
          <Reveal>
            <span className="eyebrow-light"><WandSparkles size={12} /> More than a list of places</span>
            <h2 className="mt-4 max-w-lg text-[38px] font-medium leading-[1.04] text-white sm:text-[52px]">
              Plan less.
              <br />
              <span className="display-italic text-sky-200">Experience more.</span>
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-white/60">
              Wanderly thinks like a well-connected local friend: it knows when to book the iconic
              thing, when to skip the queue, and when the best plan is a long lunch.
            </p>

            <div className="mt-8 space-y-4">
              {[
                {
                  icon: Sparkles,
                  title: 'Every day has a point of view',
                  text: 'A real rhythm of highlights, food and breathing room — not a checklist.',
                },
                {
                  icon: CircleDollarSign,
                  title: 'Built around your real budget',
                  text: 'See the whole trip before you commit, then adjust the style, stay or pace.',
                },
                {
                  icon: Route,
                  title: 'Everything mapped and connected',
                  text: 'Attractions, local favourites and routes in one easy, interactive view.',
                },
              ].map((item) => (
                <div key={item.title} className="flex gap-4 rounded-2xl border border-white/8 bg-white/[0.045] p-4 transition hover:border-white/15 hover:bg-white/[0.07]">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-sky-400/20 to-teal-400/15 text-sky-200 ring-1 ring-white/10">
                    <item.icon size={18} />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-white">{item.title}</p>
                    <p className="mt-1 text-[12px] leading-relaxed text-white/45">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <Link to="/planner" className="btn-sky mt-8">
              Design my itinerary <Sparkles size={16} />
            </Link>
          </Reveal>

          <Reveal delay={120} className="relative">
            <div className="relative mx-auto max-w-[520px] lg:mr-0">
              <div className="absolute -inset-8 rounded-full bg-gradient-to-br from-sky-500/20 via-teal-400/5 to-transparent blur-3xl" />
              <div className="relative ml-auto w-[84%] overflow-hidden rounded-[32px] border border-white/15 shadow-[0_40px_100px_-30px_rgba(0,0,0,.65)]">
                <img src="/images/destinations/bali.jpg" alt="Aerial view of Bali rice terraces" className="aspect-[4/5] w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-transparent to-navy-950/15" />
                <div className="absolute left-5 top-5">
                  <span className="pill-light"><Sparkles size={11} /> AI curated</span>
                </div>
                <div className="absolute inset-x-5 bottom-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/60">Your journey</p>
                  <p className="mt-1 font-display text-3xl text-white">Bali, unhurried</p>
                  <p className="mt-1 text-xs text-white/60">8 days · Ubud to Uluwatu · 2 travellers</p>
                </div>
              </div>

              <div className="absolute -left-2 bottom-10 w-[78%] max-w-[320px] rounded-[24px] border border-white/70 bg-white/95 p-5 text-navy-950 shadow-[0_30px_80px_-28px_rgba(0,0,0,.55)] backdrop-blur-xl sm:left-0">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-sky-600">Day 03 · Ubud</p>
                    <p className="mt-1 font-display text-xl font-medium">Rice terraces & river calm</p>
                  </div>
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-teal-50 text-teal-600">
                    <Sun size={16} />
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  {[
                    { time: '07:30', icon: Sun, title: 'Sunrise over Tegalalang', meta: '2 hrs · from $5' },
                    { time: '12:30', icon: UtensilsCrossed, title: 'Warung lunch in Ubud', meta: 'Local favourite · $8' },
                    { time: '16:00', icon: Ticket, title: 'Tirta Empul purification', meta: '2 hrs · $5' },
                  ].map((activity, index) => (
                    <div key={activity.title} className="flex items-start gap-3">
                      <div className="flex flex-col items-center">
                        <span className="grid h-7 w-7 place-items-center rounded-full bg-sky-50 text-sky-600">
                          <activity.icon size={13} />
                        </span>
                        {index < 2 && <span className="mt-1 h-5 w-px bg-navy-100" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-bold text-navy-900">{activity.title}</p>
                        <p className="text-[9px] text-navy-400">{activity.time} · {activity.meta}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between rounded-xl bg-navy-950 px-3.5 py-2.5 text-white">
                  <span className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.1em] text-white/55"><CircleDollarSign size={11} /> Day estimate</span>
                  <span className="text-xs font-bold">$86</span>
                </div>
              </div>

              <div className="absolute -right-2 top-1/3 rounded-2xl border border-white/15 bg-white/10 p-3 text-white shadow-soft backdrop-blur-xl sm:-right-5">
                <div className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-teal-400/20 text-teal-200"><CalendarCheck size={15} /></span>
                  <div>
                    <p className="text-[9px] uppercase tracking-wider text-white/45">Trip readiness</p>
                    <p className="text-xs font-bold">Fully planned</p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ───────────────────────── FEATURES ───────────────────────── */}
      <section className="section-pad bg-white">
        <div className="container-wide">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="eyebrow justify-center"><Sparkles size={12} /> A smarter way to go</span>
            <h2 className="mt-3 text-[36px] font-medium leading-[1.06] sm:text-[48px]">
              Everything between dreaming
              <br className="hidden sm:block" /> and <span className="display-italic text-sky-600">departing.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-navy-500">
              One calm place for the itinerary, the budget, the map and the small details that make a trip feel effortless.
            </p>
          </Reveal>

          <div className="mt-10 grid gap-4 sm:mt-14 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature, index) => (
              <Reveal key={feature.title} delay={Math.min(index * 60, 300)}>
                <div className="group relative h-full overflow-hidden rounded-[26px] border border-navy-100 bg-gradient-to-b from-white to-navy-50/40 p-6 transition-all duration-500 hover:-translate-y-1 hover:border-sky-200 hover:shadow-lift sm:p-7">
                  <div className={`mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br ${feature.accent} text-white shadow-[0_10px_24px_-10px_rgba(6,189,241,.5)]`}>
                    <feature.icon size={21} strokeWidth={1.8} />
                  </div>
                  <h3 className="text-[17px] font-bold tracking-tight text-navy-950">{feature.title}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-navy-500">{feature.description}</p>
                  <div className="mt-6 flex items-center gap-1.5 text-[11px] font-bold text-sky-700 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    Included with every trip <ArrowRight size={12} />
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────────────────── HOW IT WORKS ───────────────────────── */}
      <section id="how-it-works" className="relative overflow-hidden bg-[#f4f9fc] py-20 sm:py-28">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-navy-200 to-transparent" />
        <div className="pointer-events-none absolute right-0 top-10 h-72 w-72 rounded-full bg-teal-100/50 blur-3xl" />
        <div className="container-wide relative">
          <div className="grid gap-12 lg:grid-cols-[.85fr_1.15fr] lg:gap-20">
            <Reveal>
              <span className="eyebrow"><Compass size={12} /> From idea to itinerary</span>
              <h2 className="mt-3 text-[36px] font-medium leading-[1.06] sm:text-[48px]">
                Three steps.
                <br />
                <span className="display-italic text-sky-600">A whole trip, handled.</span>
              </h2>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-navy-500">
                No twenty tabs, no spreadsheet, no decision fatigue. Just a thoughtful plan you can make your own.
              </p>
              <div className="mt-7 rounded-2xl border border-navy-100 bg-white p-4">
                <div className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-amber-50 text-amber-500"><Star size={16} className="fill-amber-500" /></span>
                  <div>
                    <p className="text-xs font-bold text-navy-900">“It felt like a friend who happens to be a travel editor.”</p>
                    <p className="mt-1 text-[10px] text-navy-400">Sofia M. · 14 trips planned with Wanderly</p>
                  </div>
                </div>
              </div>
            </Reveal>

            <div className="space-y-4">
              {HOW_IT_WORKS.map((step, index) => (
                <Reveal key={step.step} delay={index * 100}>
                  <div className="group relative flex gap-5 rounded-[26px] border border-white bg-white/90 p-5 shadow-[0_10px_36px_-30px_rgba(7,27,46,.35)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-soft sm:p-6">
                    <div className="flex flex-col items-center">
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-navy-950 text-white transition-colors group-hover:bg-sky-500">
                        <step.icon size={20} strokeWidth={1.8} />
                      </span>
                      {index < HOW_IT_WORKS.length - 1 && <span className="mt-3 hidden h-full w-px bg-navy-100 sm:block" />}
                    </div>
                    <div className="pb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-extrabold tracking-[0.15em] text-sky-600">{step.step}</span>
                        <span className="h-px w-7 bg-sky-200" />
                      </div>
                      <h3 className="mt-2 text-base font-bold text-navy-950">{step.title}</h3>
                      <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-navy-500">{step.description}</p>
                    </div>
                    <ArrowUpRight size={17} className="ml-auto hidden self-center text-navy-200 transition group-hover:text-sky-500 sm:block" />
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ───────────────────────── TESTIMONIALS ───────────────────────── */}
      <section className="section-pad bg-white">
        <div className="container-wide">
          <Reveal className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <span className="eyebrow"><Heart size={12} /> Notes from the road</span>
              <h2 className="mt-3 text-[36px] font-medium leading-[1.06] sm:text-[48px]">
                Trips they still
                <span className="display-italic text-sky-600"> talk about.</span>
              </h2>
            </div>
            <div className="flex items-center gap-3 rounded-full border border-navy-100 bg-white px-4 py-2.5 shadow-soft">
              <div className="flex text-amber-400">
                {Array.from({ length: 5 }, (_, index) => <Star key={index} size={13} className="fill-amber-400" />)}
              </div>
              <span className="text-xs font-bold text-navy-700">4.9/5</span>
              <span className="text-xs text-navy-400">· 12,400 travellers</span>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {TESTIMONIALS.map((testimonial, index) => (
              <Reveal key={testimonial.name} delay={index * 80}>
                <figure className="flex h-full flex-col justify-between rounded-[26px] border border-navy-100 bg-[#f9fcfe] p-6 sm:p-7">
                  <div>
                    <div className="flex gap-1 text-amber-400">
                      {Array.from({ length: 5 }, (_, star) => <Star key={star} size={12} className="fill-amber-400" />)}
                    </div>
                    <blockquote className="mt-5 font-display text-[19px] leading-snug tracking-[-0.01em] text-navy-900">
                      “{testimonial.quote}”
                    </blockquote>
                  </div>
                  <figcaption className="mt-7 flex items-center gap-3 border-t border-navy-100 pt-5">
                    <span className={`grid h-10 w-10 place-items-center rounded-full text-xs font-extrabold ${testimonial.color}`}>
                      {testimonial.initials}
                    </span>
                    <div>
                      <p className="text-xs font-bold text-navy-900">{testimonial.name}</p>
                      <p className="text-[10px] text-navy-400">{testimonial.detail}</p>
                    </div>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────────────────── CTA ───────────────────────── */}
      <section className="pb-20 pt-4 sm:pb-28">
        <div className="container-wide">
          <Reveal>
            <div className="relative overflow-hidden rounded-[32px] bg-navy-950 px-6 py-16 text-center text-white shadow-lift sm:rounded-[42px] sm:px-10 sm:py-24">
              <img src="/images/destinations/maldives.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/72 to-navy-950/35" />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950/70 via-transparent to-navy-950/20" />
              <div className="relative mx-auto max-w-2xl">
                <span className="pill-light"><Sparkles size={11} className="text-teal-300" /> Your next chapter</span>
                <h2 className="mt-5 text-[38px] font-medium leading-[1.02] text-white sm:text-[58px]">
                  The world is waiting.
                  <br />
                  <span className="display-italic text-sky-200">Bring a better plan.</span>
                </h2>
                <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-white/60">
                  Tell us what you love and how you like to travel. We’ll take it from there.
                </p>
                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <Link to="/planner" className="btn-sky w-full sm:w-auto">
                    Plan my trip <ArrowRight size={16} />
                  </Link>
                  <Link to="/explore" className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/10 sm:w-auto">
                    Find inspiration
                  </Link>
                </div>
                <p className="mt-5 flex items-center justify-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/35">
                  <Clock3 size={11} /> A first itinerary in under two minutes
                  <span className="hidden sm:inline">·</span>
                  <Users size={11} className="hidden sm:inline" /> Made for every kind of traveller
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
