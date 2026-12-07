import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, MapPin, Search, Users } from 'lucide-react';
import { cn, todayIso } from '../lib/format';
import { POPULAR_DESTINATIONS } from '../lib/constants';

export function SearchWidget({ compact = false, className }: { compact?: boolean; className?: string }) {
  const navigate = useNavigate();
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState(todayIso(30));
  const [endDate, setEndDate] = useState(todayIso(36));
  const [travelers, setTravelers] = useState(2);

  const handleStartChange = (value: string) => {
    setStartDate(value);
    if (value >= endDate) {
      const next = new Date(`${value}T12:00:00`);
      next.setDate(next.getDate() + 5);
      setEndDate(next.toISOString().slice(0, 10));
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const params = new URLSearchParams({
      destination,
      startDate,
      endDate,
      travelers: String(travelers),
    });
    navigate(`/planner?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        'rounded-[26px] border border-white/55 bg-white/90 p-2.5 shadow-[0_24px_70px_-28px_rgba(7,27,46,.5)] backdrop-blur-2xl sm:rounded-full',
        compact ? 'sm:p-2' : 'sm:p-2.5',
        className,
      )}
    >
      <div className={cn('grid gap-1 sm:grid-cols-[1.25fr_1.1fr_.65fr_auto] sm:items-center', compact && 'sm:grid-cols-[1.2fr_1fr_.6fr_auto]')}>
        <label className="group flex min-w-0 items-center gap-3 rounded-2xl px-4 py-2.5 transition hover:bg-navy-50/70 sm:rounded-full">
          <MapPin size={18} className="shrink-0 text-sky-500" />
          <span className="min-w-0 flex-1">
            <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-navy-400">Where to</span>
            <input
              list="popular-destinations"
              value={destination}
              onChange={(event) => setDestination(event.target.value)}
              placeholder="Anywhere beautiful"
              aria-label="Destination"
              className="mt-0.5 w-full border-0 bg-transparent p-0 text-[14px] font-semibold text-navy-950 placeholder:font-medium placeholder:text-navy-400 focus:outline-none"
              required
            />
            <datalist id="popular-destinations">
              {POPULAR_DESTINATIONS.map((place) => (
                <option key={place} value={place} />
              ))}
            </datalist>
          </span>
        </label>

        <div className="group flex min-w-0 items-center gap-3 rounded-2xl px-4 py-2.5 transition hover:bg-navy-50/70 sm:rounded-full sm:border-l sm:border-navy-100">
          <CalendarDays size={18} className="shrink-0 text-sky-500" />
          <div className="min-w-0 flex-1">
            <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-navy-400">When</span>
            <div className="flex items-center gap-1.5">
              <input
                type="date"
                value={startDate}
                min={todayIso()}
                onChange={(event) => handleStartChange(event.target.value)}
                aria-label="Departure date"
                className="w-[112px] min-w-0 border-0 bg-transparent p-0 text-[12px] font-semibold text-navy-950 focus:outline-none sm:w-[104px]"
                required
              />
              <span className="text-navy-300">–</span>
              <input
                type="date"
                value={endDate}
                min={startDate}
                onChange={(event) => setEndDate(event.target.value)}
                aria-label="Return date"
                className="w-[112px] min-w-0 border-0 bg-transparent p-0 text-[12px] font-semibold text-navy-950 focus:outline-none sm:w-[104px]"
                required
              />
            </div>
          </div>
        </div>

        <label className="group flex min-w-0 items-center gap-3 rounded-2xl px-4 py-2.5 transition hover:bg-navy-50/70 sm:rounded-full sm:border-l sm:border-navy-100">
          <Users size={18} className="shrink-0 text-sky-500" />
          <span className="min-w-0 flex-1">
            <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-navy-400">Travellers</span>
            <select
              value={travelers}
              onChange={(event) => setTravelers(Number(event.target.value))}
              aria-label="Number of travellers"
              className="mt-0.5 w-full cursor-pointer appearance-none border-0 bg-transparent p-0 text-[14px] font-semibold text-navy-950 focus:outline-none"
            >
              {Array.from({ length: 10 }, (_, index) => index + 1).map((count) => (
                <option key={count} value={count}>
                  {count} {count === 1 ? 'person' : 'people'}
                </option>
              ))}
            </select>
          </span>
        </label>

        <button
          type="submit"
          aria-label="Search destinations and plan my trip"
          className="group flex h-[52px] items-center justify-center gap-2 rounded-full bg-navy-950 px-6 text-sm font-bold text-white shadow-soft transition-all hover:bg-navy-800 hover:shadow-lift sm:h-[56px] sm:w-[56px] sm:px-0"
        >
          <Search size={19} className="transition group-hover:scale-110" />
          <span className="sm:hidden">Plan my trip</span>
        </button>
      </div>
    </form>
  );
}
