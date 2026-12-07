import { useEffect, useState } from 'react';
import { Check, Compass, Loader2, MapPin, Plane, Sparkles, UtensilsCrossed, Wallet } from 'lucide-react';
import { Logo } from './Logo';
import { cn } from '../lib/format';

const STAGES = [
  { label: 'Reading your travel personality', icon: Compass },
  { label: 'Finding places worth your time', icon: MapPin },
  { label: 'Balancing the days and the budget', icon: Wallet },
  { label: 'Mapping your route', icon: Plane },
  { label: 'Adding local flavour', icon: UtensilsCrossed },
];

export function AiGeneratingOverlay({ destination, image }: { destination: string; image?: string }) {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setStage((current) => Math.min(current + 1, STAGES.length - 1));
    }, 2600);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-[1100] overflow-hidden bg-navy-950">
      <img
        src={image || '/images/destinations/travel-generic.jpg'}
        alt=""
        className="absolute inset-0 h-full w-full scale-110 object-cover opacity-30 blur-[3px]"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-navy-950/95 via-navy-950/85 to-navy-950/75" />
      <div className="absolute inset-0 bg-grid-fade bg-[size:80px_80px] opacity-30" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-500/10 blur-3xl" />
      <div className="pointer-events-none absolute right-[12%] top-[20%] h-48 w-48 rounded-full bg-teal-400/10 blur-3xl" />

      <div className="container-wide relative flex min-h-screen flex-col">
        <div className="flex items-center justify-between py-6">
          <Logo light compact />
          <span className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-white/65 backdrop-blur-md">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-300 opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-teal-300" />
            </span>
            AI concierge at work
          </span>
        </div>

        <div className="flex flex-1 items-center justify-center pb-16">
          <div className="w-full max-w-2xl text-center">
            <div className="relative mx-auto mb-9 h-36 w-36">
              <div className="absolute inset-0 rounded-full border border-white/10" />
              <div className="absolute inset-4 rounded-full border border-dashed border-white/15 animate-orbit" />
              <div className="absolute inset-8 rounded-full border border-white/10" />
              <div className="absolute inset-0 grid place-items-center">
                <div className="relative grid h-20 w-20 place-items-center rounded-full border border-white/20 bg-white/10 shadow-[0_0_60px_rgba(6,189,241,.3)] backdrop-blur-xl">
                  <span className="absolute inset-0 animate-pulse-ring rounded-full border border-sky-300/50" />
                  <Compass size={33} className="text-sky-200" strokeWidth={1.3} />
                </div>
              </div>
              <span className="absolute left-2 top-6 grid h-7 w-7 place-items-center rounded-full bg-white/10 text-teal-200 ring-1 ring-white/15 backdrop-blur-md">
                <Sparkles size={13} />
              </span>
              <span className="absolute bottom-4 right-1 grid h-8 w-8 place-items-center rounded-full bg-white/10 text-sky-200 ring-1 ring-white/15 backdrop-blur-md">
                <Plane size={14} />
              </span>
            </div>

            <span className="eyebrow-light justify-center">
              <Loader2 size={11} className="animate-spin" /> Crafting something personal
            </span>
            <h1 className="mt-3 text-[34px] font-medium leading-tight text-white sm:text-[46px]">
              Designing your
              <br className="sm:hidden" /> <span className="display-italic text-sky-200">{destination}</span> escape.
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-white/50">
              We’re choosing the right places, protecting your downtime and making every day flow.
            </p>

            <div className="mx-auto mt-9 max-w-md rounded-[24px] border border-white/10 bg-white/[0.055] p-5 text-left backdrop-blur-xl">
              <div className="space-y-3">
                {STAGES.map((item, index) => {
                  const done = index < stage;
                  const active = index === stage;
                  return (
                    <div
                      key={item.label}
                      className={cn(
                        'flex items-center gap-3 transition-all duration-500',
                        active ? 'opacity-100' : done ? 'opacity-70' : 'opacity-30',
                      )}
                    >
                      <span
                        className={cn(
                          'grid h-7 w-7 shrink-0 place-items-center rounded-full transition-all duration-500',
                          done
                            ? 'bg-teal-400 text-navy-950'
                            : active
                              ? 'bg-sky-400/20 text-sky-200 ring-1 ring-sky-300/30'
                              : 'bg-white/5 text-white/40',
                        )}
                      >
                        {done ? <Check size={13} strokeWidth={3} /> : active ? <Loader2 size={13} className="animate-spin" /> : <item.icon size={12} />}
                      </span>
                      <span className={cn('text-[12px] font-semibold', active ? 'text-white' : 'text-white/60')}>
                        {item.label}
                      </span>
                      {active && <span className="ml-auto text-[9px] font-bold uppercase tracking-wider text-sky-300">In progress</span>}
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 h-1 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-400 to-teal-300 transition-all duration-[2000ms] ease-out"
                  style={{ width: `${14 + stage * 18}%` }}
                />
              </div>
            </div>

            <p className="mt-7 text-[11px] text-white/30">
              Good travel takes a little thought. This usually takes 10–20 seconds.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
