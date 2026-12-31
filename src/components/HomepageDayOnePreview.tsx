import * as React from 'react';
import { Clock, MapPin, Wallet } from 'lucide-react';
import { SYDNEY_SAMPLE_ITINERARY } from '../data/sampleItineraries';
import { BookableStop } from './BookableStop';
import { useBookingTrip } from '../context/BookingExperienceContext';

export const HomepageDayOnePreview: React.FC<{ onOpenSample: () => void }> = ({ onOpenSample }) => {
  const sample = SYDNEY_SAMPLE_ITINERARY;
  useBookingTrip({
    tripKey: 'homepage-day1-sydney',
    destination: sample.destination,
  });
  return (
    <section
      aria-labelledby="homepage-day-one-heading"
      className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-7 shadow-sm space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--whisk-terracotta)]">
            Free Day 1 example
          </p>
          <h2
            id="homepage-day-one-heading"
            className="text-2xl sm:text-3xl font-black text-[var(--whisk-navy)] tracking-tight"
          >
            A real timed day in Sydney
          </h2>
          <p className="text-sm text-slate-600 font-medium mt-1">
            Times, transit, and costs. No account needed to read the sample.
          </p>
        </div>
        <a
          href="/preview/sydney"
          onClick={(event) => {
            if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
              event.preventDefault();
              onOpenSample();
            }
          }}
          className="text-xs font-bold text-[var(--whisk-navy)] underline underline-offset-4"
        >
          Open the full Sydney sample
        </a>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {sample.stops.map((stop) => (
          <BookableStop
            key={stop.id}
            as="article"
            className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2"
            id={`home-${stop.id}`}
            name={stop.name}
            timeBlock={stop.timeWindow}
            detail={`${stop.description} ${stop.tip}`}
            destination={sample.destination}
            lat={stop.latitude}
            lng={stop.longitude}
            address={`${stop.neighborhood}, ${sample.destination}`}
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {stop.period} · {stop.timeWindow}
            </p>
            <h3 className="text-sm font-black text-[var(--whisk-navy)] leading-snug">{stop.name}</h3>
            <p className="text-xs text-slate-600 flex items-start gap-1.5">
              <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              {stop.neighborhood}
            </p>
            <p className="text-xs text-slate-600 flex items-start gap-1.5">
              <Clock className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              {stop.transitEstimate}
            </p>
            <p className="text-xs text-slate-600 flex items-start gap-1.5">
              <Wallet className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              {stop.budgetHint}
            </p>
          </BookableStop>
        ))}
      </div>
    </section>
  );
};
