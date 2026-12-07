import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Compass, Home, MapPin, Sparkles } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="relative overflow-hidden bg-navy-950 pb-20 pt-[74px] text-white">
      <img src="/images/destinations/travel-generic.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
      <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/88 to-navy-950/40" />
      <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-transparent to-navy-950/25" />
      <div className="absolute inset-0 bg-grid-fade bg-[size:64px_64px] opacity-25" />
      <div className="noise-overlay absolute inset-0" />

      <div className="container-wide relative flex min-h-[calc(100vh-220px)] flex-col justify-center py-20">
        <div className="max-w-2xl">
          <span className="eyebrow-light"><Compass size={12} /> A small detour</span>
          <p className="mt-5 font-display text-[96px] leading-none tracking-[-0.06em] text-white/10 sm:text-[150px]">404</p>
          <h1 className="mt-2 text-[40px] font-medium leading-[1.02] text-white sm:text-[58px]">
            This page
            <br />
            <span className="display-italic text-sky-200">wandered off.</span>
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/55">
            The link may be out of date, or the page has found a quieter corner of the map. Either way,
            there is plenty more worth seeing from here.
          </p>

          <div className="mt-8 flex flex-wrap gap-2.5">
            <Link to="/" className="btn-sky">
              <Home size={15} /> Back home
            </Link>
            <Link
              to="/explore"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/10"
            >
              <Compass size={15} /> Explore destinations
            </Link>
          </div>

          <div className="mt-10 grid gap-2.5 sm:grid-cols-3">
            {[
              { to: '/planner', icon: Sparkles, label: 'Plan a trip', text: 'A new itinerary in minutes.' },
              { to: '/trips', icon: MapPin, label: 'My trips', text: 'Pick up where you left off.' },
              { to: '/login', icon: ArrowLeft, label: 'Sign in', text: 'Return to your travel journal.' },
            ].map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="group rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md transition hover:border-white/20 hover:bg-white/10"
              >
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-white/10 text-sky-200"><item.icon size={15} /></span>
                <p className="mt-2.5 flex items-center gap-1.5 text-[11px] font-bold text-white">
                  {item.label} <ArrowRight size={11} className="transition group-hover:translate-x-0.5" />
                </p>
                <p className="mt-0.5 text-[9px] leading-relaxed text-white/40">{item.text}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
