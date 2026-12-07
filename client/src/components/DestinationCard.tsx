import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin, Star } from 'lucide-react';
import type { DestinationSummary } from '../types';
import { cn, formatMoney } from '../lib/format';
import { GENERIC_IMAGE } from '../lib/constants';

export function DestinationCard({
  destination,
  className,
  compact = false,
}: {
  destination: DestinationSummary;
  className?: string;
  compact?: boolean;
}) {
  return (
    <Link
      to={`/explore/${destination.slug}`}
      className={cn(
        'group relative block overflow-hidden rounded-[26px] bg-navy-900 shadow-[0_18px_50px_-28px_rgba(7,27,46,.45)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_30px_70px_-28px_rgba(7,27,46,.55)]',
        compact ? 'aspect-[4/5]' : 'aspect-[4/5]',
        className,
      )}
    >
      <img
        src={destination.image}
        alt={`${destination.name}, ${destination.country}`}
        loading="lazy"
        onError={(event) => {
          (event.currentTarget as HTMLImageElement).src = GENERIC_IMAGE;
        }}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.055]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/25 to-navy-950/5 opacity-90 transition-opacity duration-500 group-hover:opacity-100" />

      <div className="absolute inset-x-0 top-0 flex items-start justify-between p-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-white backdrop-blur-md">
          <MapPin size={10} />
          {destination.country}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1.5 text-[11px] font-extrabold text-navy-900 backdrop-blur-md">
          <Star size={11} className="fill-amber-400 text-amber-400" />
          {destination.rating.toFixed(1)}
        </span>
      </div>

      <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-6">
        <div className="mb-2 flex flex-wrap gap-1.5">
          {destination.tags.slice(0, 2).map((tag) => (
            <span key={tag} className="rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-white/80 backdrop-blur-sm">
              {tag}
            </span>
          ))}
        </div>
        <div className="flex items-end justify-between gap-3">
          <div>
            <h3 className="font-display text-[26px] font-medium leading-none tracking-tight text-white">{destination.name}</h3>
            <p className="mt-2 line-clamp-1 text-[12px] text-white/65">{destination.tagline}</p>
          </div>
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-md transition-all duration-300 group-hover:bg-white group-hover:text-navy-950">
            <ArrowUpRight size={16} />
          </span>
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-3 text-[11px]">
          <span className="text-white/55">From</span>
          <span className="font-bold text-white">
            {formatMoney(destination.dailyBudget.comfort, 'USD')}
            <span className="font-medium text-white/55"> / day</span>
          </span>
        </div>
      </div>
    </Link>
  );
}

export function DestinationCardSkeleton() {
  return (
    <div className="aspect-[4/5] overflow-hidden rounded-[26px]">
      <div className="skeleton h-full w-full rounded-[26px]" />
    </div>
  );
}
