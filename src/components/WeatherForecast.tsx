import * as React from 'react';
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  RefreshCw,
  Sun,
} from 'lucide-react';

interface WeatherDay {
  date: string;
  tempMaxC: number;
  tempMinC: number;
  precipProb: number;
  windKmh: number;
  condition: string;
  icon: string;
  isRainy?: boolean;
  rainRisk?: 'none' | 'moderate' | 'high';
}

interface WeatherResponse {
  locationName: string;
  country: string;
  timezone: string;
  provider?: string;
  current: {
    tempC: number;
    condition: string;
    icon: string;
  };
  days: WeatherDay[];
}

function WeatherIcon({ icon, className = 'w-4 h-4' }: { icon: string; className?: string }) {
  switch (icon) {
    case 'clear':
      return <Sun className={`${className} text-amber-500`} />;
    case 'partly-cloudy':
      return <CloudSun className={`${className} text-orange-400`} />;
    case 'cloudy':
      return <Cloud className={`${className} text-slate-400`} />;
    case 'fog':
      return <CloudFog className={`${className} text-slate-400`} />;
    case 'drizzle':
      return <CloudDrizzle className={`${className} text-sky-400`} />;
    case 'rain':
      return <CloudRain className={`${className} text-sky-500`} />;
    case 'snow':
      return <CloudSnow className={`${className} text-cyan-400`} />;
    case 'storm':
      return <CloudLightning className={`${className} text-purple-500`} />;
    default:
      return <CloudSun className={`${className} text-orange-400`} />;
  }
}

export const WeatherForecast: React.FC<{ destination: string }> = ({ destination }) => {
  const [weather, setWeather] = React.useState<WeatherResponse | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [unit, setUnit] = React.useState<'F' | 'C'>('F');

  const fetchWeather = React.useCallback(async () => {
    if (!destination) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/weather?destination=${encodeURIComponent(destination)}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Weather forecast unavailable');
      }
      setWeather(data);
    } catch (err: any) {
      setError(err?.message || 'Unable to load forecast');
    } finally {
      setLoading(false);
    }
  }, [destination]);

  React.useEffect(() => {
    fetchWeather();
  }, [fetchWeather]);

  const formatTemp = (tempC: number) =>
    unit === 'F' ? `${Math.round((tempC * 9) / 5 + 32)}°` : `${Math.round(tempC)}°`;

  const formatDayLabel = (dateStr: string, index: number) => {
    if (index === 0) return 'Today';
    const d = new Date(`${dateStr}T12:00:00`);
    return d.toLocaleDateString('en-US', { weekday: 'short' });
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 px-5 py-3.5 flex items-center justify-between gap-4">
        <div className="h-4 w-36 bg-slate-100 rounded animate-pulse" />
        <div className="flex items-center gap-3">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="h-8 w-12 bg-slate-100 rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !weather) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 px-5 py-3 flex items-center justify-between gap-3 text-xs text-slate-500">
        <span className="font-medium">{error || 'Forecast unavailable'}</span>
        <button
          type="button"
          onClick={fetchWeather}
          className="inline-flex items-center gap-1.5 font-bold text-[var(--whisk-navy)] hover:text-[var(--whisk-orange)] cursor-pointer whitespace-nowrap"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Retry
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 px-4 sm:px-5 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3.5">
      <div className="flex items-center justify-between md:justify-start gap-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <WeatherIcon icon={weather.current.icon} className="w-5 h-5 shrink-0" />
          <div className="flex items-baseline gap-2">
            <span className="text-base font-black text-[var(--whisk-navy)] tabular-nums">
              {formatTemp(weather.current.tempC)}{unit}
            </span>
            <span className="text-xs font-semibold text-slate-500">
              {weather.current.condition}
            </span>
          </div>
        </div>

        <div className="flex items-center bg-slate-100 p-0.5 rounded-lg text-[11px] font-bold">
          <button
            type="button"
            onClick={() => setUnit('F')}
            className={`px-2 py-0.5 rounded-md transition-colors cursor-pointer ${
              unit === 'F' ? 'bg-white text-[var(--whisk-navy)] shadow-2xs' : 'text-slate-500'
            }`}
          >
            °F
          </button>
          <button
            type="button"
            onClick={() => setUnit('C')}
            className={`px-2 py-0.5 rounded-md transition-colors cursor-pointer ${
              unit === 'C' ? 'bg-white text-[var(--whisk-navy)] shadow-2xs' : 'text-slate-500'
            }`}
          >
            °C
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto pb-0.5 md:pb-0">
        {weather.days.slice(0, 7).map((day, idx) => (
          <div
            key={day.date}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl shrink-0 text-xs ${
              idx === 0 ? 'bg-slate-50 text-[var(--whisk-navy)]' : 'text-slate-600'
            }`}
            title={`${day.condition} · ${day.precipProb}% rain`}
          >
            <span className="text-[11px] font-semibold text-slate-400">
              {formatDayLabel(day.date, idx)}
            </span>
            <WeatherIcon icon={day.icon} className="w-3.5 h-3.5 shrink-0" />
            <span className="font-bold text-[var(--whisk-navy)] tabular-nums">
              {formatTemp(day.tempMaxC)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
