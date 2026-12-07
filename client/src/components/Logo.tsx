import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/format';

export function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <Link to="/" className="group inline-flex items-center gap-2.5">
      <span
        className={cn(
          'relative grid shrink-0 place-items-center rounded-[14px] transition-transform duration-500 group-hover:rotate-12',
          compact ? 'h-9 w-9' : 'h-11 w-11',
          light
            ? 'bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-md'
            : 'bg-navy-950 text-white shadow-soft',
        )}
      >
        <Compass size={compact ? 19 : 22} strokeWidth={1.8} />
        <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-teal-400 ring-2 ring-white/50" />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'font-display text-[24px] font-semibold tracking-[-0.035em]',
            light ? 'text-white' : 'text-navy-950',
          )}
        >
          wanderly<span className="text-teal-400">.</span>
        </span>
        {!compact && (
          <span
            className={cn(
              'mt-1 hidden text-[8px] font-bold uppercase tracking-[0.25em] sm:block',
              light ? 'text-white/60' : 'text-navy-400',
            )}
          >
            AI travel studio
          </span>
        )}
      </span>
    </Link>
  );
}
