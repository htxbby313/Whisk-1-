import * as React from 'react';
import { AlertTriangle, Camera, Clock, Scale, Wallet } from 'lucide-react';
import { buildGuideCallouts, parseGuideTimedBlocks } from '../lib/guideModules';
import { ActivityBookingLinks } from './ActivityBookingLinks';
import { isTicketedActivityQuery } from '../utils/affiliates';
import { BookableStop } from './BookableStop';
import { useBookingTrip } from '../context/BookingExperienceContext';

interface GuideUtilityModulesProps {
  destination: string;
  content: string;
  geoSummary?: string;
  photos: Array<{ url: string; caption: string }>;
  onPlanTrip: () => void;
}

export const GuideUtilityModules: React.FC<GuideUtilityModulesProps> = ({
  destination,
  content,
  geoSummary,
  photos,
  onPlanTrip,
}) => {
  const city = destination.split(',')[0]?.trim() || destination;
  const blocks = parseGuideTimedBlocks(content);
  const callouts = buildGuideCallouts({ destination, content, geoSummary });
  useBookingTrip({
    tripKey: `guide:${destination}`,
    destination,
  });

  return (
    <section aria-labelledby="guide-modules-heading" className="space-y-5">
      <div className="space-y-2">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--whisk-terracotta)]">
          Timed plan
        </p>
        <h2 id="guide-modules-heading" className="text-2xl sm:text-3xl font-black text-[var(--whisk-navy)] tracking-tight">
          {city} in morning, lunch, afternoon, dinner, and evening blocks
        </h2>
        <p className="text-sm text-slate-600 font-medium">
          Place names, walking times, and the booking rules that usually sit in separate tabs.
        </p>
      </div>

      {photos.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {photos.slice(0, 3).map((photo) => (
            <figure key={photo.url} className="overflow-hidden rounded-2xl bg-slate-100">
              <img
                src={photo.url}
                alt={photo.caption}
                width={640}
                height={426}
                loading="lazy"
                decoding="async"
                className="h-32 sm:h-40 w-full object-cover"
              />
              <figcaption className="px-3 py-2 text-[11px] font-semibold text-slate-600 flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5" />
                {photo.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      {blocks.length > 0 ? (
        <ol className="space-y-3">
          {blocks.map((block, index) => (
            <BookableStop
              key={`${block.timeWindow}-${block.title}`}
              as="li"
              className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2"
              id={`guide-${destination}-${index}`}
              name={block.title}
              timeBlock={block.timeWindow}
              detail={block.detail}
              destination={destination}
            >
              {block.dayLabel && block.dayLabel !== blocks[index - 1]?.dayLabel && (
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--whisk-terracotta)]">
                  {block.dayLabel}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="px-2.5 py-1 rounded-lg bg-[var(--whisk-navy)] text-white">{block.period}</span>
                <span className="text-slate-500 tabular-nums inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {block.timeWindow}
                </span>
              </div>
              <h3 className="text-base font-black text-[var(--whisk-navy)]">{block.title}</h3>
              {block.detail !== block.title && (
                <p className="text-sm text-slate-600 leading-relaxed">{block.detail}</p>
              )}
              <div className="flex flex-wrap gap-3 text-xs font-semibold text-slate-600">
                {block.transit && !block.detail.toLowerCase().includes(block.transit.toLowerCase()) && (
                  <span>{block.transit}</span>
                )}
                {block.cost && !block.detail.includes(block.cost.replace(/[.,]$/, '')) && (
                  <span className="inline-flex items-center gap-1">
                    <Wallet className="w-3.5 h-3.5" />
                    {block.cost}
                  </span>
                )}
              </div>
              {(block.period === 'Morning' || isTicketedActivityQuery(`${block.title} ${block.detail}`)) && (
                <ActivityBookingLinks query={block.title} destination={destination} compact />
              )}
            </BookableStop>
          ))}
        </ol>
      ) : (
        <p className="text-sm text-slate-600">
          Use the neighborhood notes below, then build a timed Whisk itinerary for {city}.
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <article className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
          <h3 className="text-sm font-black text-[var(--whisk-navy)] inline-flex items-center gap-2">
            <Scale className="w-4 h-4 text-[var(--whisk-terracotta)]" />
            Local laws and rules
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{callouts.localRules}</p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
          <h3 className="text-sm font-black text-[var(--whisk-navy)] inline-flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            Booking traps to avoid
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{callouts.bookingTraps}</p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
          <h3 className="text-sm font-black text-[var(--whisk-navy)] inline-flex items-center gap-2">
            <Wallet className="w-4 h-4 text-emerald-600" />
            Budget snapshot
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{callouts.budgetSnapshot}</p>
        </article>
      </div>

      <button
        type="button"
        onClick={onPlanTrip}
        className="vibrant-gradient w-full sm:w-auto text-white px-6 py-3.5 rounded-2xl text-sm font-bold cursor-pointer"
      >
        Plan this {city} trip in Whisk
      </button>
    </section>
  );
};
