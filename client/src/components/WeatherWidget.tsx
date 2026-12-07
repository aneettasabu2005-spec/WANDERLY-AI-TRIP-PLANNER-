import { useEffect, useState } from 'react';
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Droplets,
  Snowflake,
  Sun,
  Wind,
  MapPin,
} from 'lucide-react';
import { api } from '../lib/api';
import type { WeatherData } from '../types';
import { cn } from '../lib/format';

function WeatherIcon({ name, size = 28, className = '' }: { name?: string; size?: number; className?: string }) {
  const props = { size, className, strokeWidth: 1.6 };
  switch (name) {
    case 'sun':
      return <Sun {...props} />;
    case 'cloud-sun':
      return <CloudSun {...props} />;
    case 'fog':
      return <CloudFog {...props} />;
    case 'drizzle':
      return <CloudDrizzle {...props} />;
    case 'rain':
      return <CloudRain {...props} />;
    case 'snow':
      return <Snowflake {...props} />;
    case 'storm':
      return <CloudLightning {...props} />;
    default:
      return <Cloud {...props} />;
  }
}

function dayLabel(date: string, index: number) {
  if (index === 0) return 'Today';
  return new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(new Date(`${date}T12:00:00`));
}

export function WeatherWidget({
  lat,
  lng,
  destination,
  fallbackNote,
  variant = 'light',
  compact = false,
  className,
}: {
  lat?: number | null;
  lng?: number | null;
  destination?: string;
  fallbackNote?: string;
  variant?: 'light' | 'dark';
  compact?: boolean;
  className?: string;
}) {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(Boolean(lat && lng));
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!lat || !lng) {
      setLoading(false);
      setFailed(true);
      return;
    }
    let active = true;
    setLoading(true);
    setFailed(false);
    api
      .weather(lat, lng)
      .then((data) => {
        if (active) setWeather(data);
      })
      .catch(() => {
        if (active) setFailed(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [lat, lng]);

  const dark = variant === 'dark';

  if (loading) {
    return (
      <div className={cn('rounded-3xl border p-5', dark ? 'border-white/10 bg-white/10' : 'border-navy-100 bg-white', className)}>
        <div className="flex items-center justify-between">
          <div className="skeleton h-4 w-28" />
          <div className="skeleton h-8 w-8 rounded-full" />
        </div>
        <div className="mt-4 flex items-end gap-3">
          <div className="skeleton h-16 w-24" />
          <div className="mb-1 space-y-2">
            <div className="skeleton h-3 w-20" />
            <div className="skeleton h-3 w-16" />
          </div>
        </div>
        <div className="mt-5 grid grid-cols-5 gap-2">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="skeleton h-16 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!weather || failed) {
    return (
      <div className={cn('rounded-3xl border p-5', dark ? 'border-white/10 bg-white/10' : 'border-navy-100 bg-white', className)}>
        <div className="flex items-center gap-2">
          <CloudSun size={18} className={dark ? 'text-sky-300' : 'text-sky-500'} />
          <p className={cn('text-sm font-bold', dark ? 'text-white' : 'text-navy-950')}>Weather guide</p>
        </div>
        <p className={cn('mt-3 text-sm leading-relaxed', dark ? 'text-white/60' : 'text-navy-500')}>
          {fallbackNote || 'Live forecasts will be available as your trip gets closer. Check the local forecast before you pack.'}
        </p>
      </div>
    );
  }

  const daily = weather.daily.slice(0, compact ? 4 : 5);

  return (
    <div
      className={cn(
        'overflow-hidden rounded-3xl border',
        dark ? 'border-white/10 bg-white/10 backdrop-blur-xl' : 'border-navy-100 bg-white shadow-[0_12px_40px_-30px_rgba(7,27,46,.3)]',
        className,
      )}
    >
      <div className="p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <MapPin size={12} className={dark ? 'text-sky-300' : 'text-sky-500'} />
            <p className={cn('text-[11px] font-bold uppercase tracking-[0.13em]', dark ? 'text-white/60' : 'text-navy-400')}>
              {destination || 'Destination'} · live
            </p>
          </div>
          <span className={cn('h-2 w-2 rounded-full', dark ? 'bg-emerald-300' : 'bg-emerald-400')} />
        </div>

        <div className="mt-4 flex items-center justify-between gap-4">
          <div>
            <div className="flex items-start">
              <span className={cn('font-display text-[52px] leading-none tracking-tight', dark ? 'text-white' : 'text-navy-950')}>
                {weather.current.temperature}°
              </span>
              <span className={cn('mt-1 text-sm font-semibold', dark ? 'text-white/40' : 'text-navy-400')}>C</span>
            </div>
            <p className={cn('mt-1 text-sm font-semibold', dark ? 'text-white/80' : 'text-navy-700')}>{weather.current.label}</p>
            <p className={cn('mt-0.5 text-xs', dark ? 'text-white/40' : 'text-navy-400')}>
              Feels like {weather.current.feelsLike}° · H {weather.daily[0]?.max}° L {weather.daily[0]?.min}°
            </p>
          </div>
          <div className={cn('grid h-16 w-16 place-items-center rounded-full', dark ? 'bg-white/10 text-sky-200' : 'bg-gradient-to-br from-sky-50 to-teal-50 text-sky-500')}>
            <WeatherIcon name={weather.current.icon} size={34} />
          </div>
        </div>

        <div className={cn('mt-4 flex items-center gap-4 border-t pt-3 text-[11px]', dark ? 'border-white/10 text-white/50' : 'border-navy-100 text-navy-400')}>
          <span className="flex items-center gap-1"><Wind size={12} /> {weather.current.windSpeed} km/h</span>
          <span className="flex items-center gap-1"><Droplets size={12} /> {weather.current.humidity}%</span>
          <span className="flex items-center gap-1">Rain {weather.daily[0]?.precipitationProbability ?? 0}%</span>
        </div>
      </div>

      <div className={cn('grid border-t', dark ? 'border-white/10 bg-navy-950/20' : 'border-navy-100 bg-navy-50/50', daily.length === 4 ? 'grid-cols-4' : 'grid-cols-5')}>
        {daily.map((day, index) => (
          <div key={day.date} className={cn('flex flex-col items-center gap-1.5 py-3', index < daily.length - 1 && (dark ? 'border-r border-white/5' : 'border-r border-navy-100/80'))}>
            <span className={cn('text-[9px] font-bold uppercase tracking-wide', dark ? 'text-white/40' : 'text-navy-400')}>
              {dayLabel(day.date, index)}
            </span>
            <WeatherIcon name={day.icon} size={17} className={dark ? 'text-sky-200' : 'text-sky-500'} />
            <span className={cn('text-[11px] font-bold', dark ? 'text-white/80' : 'text-navy-700')}>{day.max}°</span>
            <span className={cn('text-[10px]', dark ? 'text-white/35' : 'text-navy-400')}>{day.min}°</span>
          </div>
        ))}
      </div>
    </div>
  );
}
