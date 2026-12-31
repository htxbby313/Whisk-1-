import * as React from 'react';
import { ArrowLeft, MapPin } from 'lucide-react';
import type { Day1ShareSnapshot } from '../lib/day1Share';
import { GroupChatShareButton } from './GroupChatShareButton';
import { PlannedWithWhiskStamp } from './PlannedWithWhiskStamp';
import { SavePlanEmailCapture } from './SavePlanEmailCapture';
import { buildDay1ShareUrl } from '../lib/shareLinks';
import { TripEssentials } from './TripEssentials';
import { ActivityBookingLinks } from './ActivityBookingLinks';
import { BookableStop } from './BookableStop';
import { useBookingTrip } from '../context/BookingExperienceContext';

interface SharedDayOnePageProps {
  shareId: string;
  onBackHome: () => void;
}

export const SharedDayOnePage: React.FC<SharedDayOnePageProps> = ({ shareId, onBackHome }) => {
  const [snapshot, setSnapshot] = React.useState<Day1ShareSnapshot | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    void fetch(`/api/share/day1/${encodeURIComponent(shareId)}`)
      .then(async (response) => {
        const data = (await response.json().catch(() => ({}))) as Day1ShareSnapshot & { error?: string };
        if (!response.ok) throw new Error(data.error || 'This shared Day 1 plan is no longer available.');
        if (!cancelled) setSnapshot(data);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, [shareId]);

  useBookingTrip({
    tripKey: snapshot ? `share:${snapshot.id}` : `share:${shareId}`,
    destination: snapshot?.destination || '',
  });

  if (error) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-12">
        <p className="text-sm font-medium text-slate-600">{error}</p>
        <button type="button" onClick={onBackHome} className="mt-4 text-sm font-bold text-[var(--whisk-navy)] underline">
          Back to Whisk
        </button>
      </main>
    );
  }

  if (!snapshot) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-12">
        <p className="text-sm font-bold text-[var(--whisk-navy)]">Opening this Day 1 plan…</p>
      </main>
    );
  }

  const city = snapshot.destination.split(',')[0]?.trim() || snapshot.destination;
  const shareUrl = buildDay1ShareUrl(snapshot.id);

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 font-black text-xs uppercase tracking-widest text-white bg-[var(--whisk-navy)]/75 px-4 py-2.5 rounded-2xl"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Whisk
        </button>
        <GroupChatShareButton url={shareUrl} title={snapshot.title} destination={snapshot.destination} />
      </div>

      <article className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--whisk-terracotta)]">Shared Day 1 plan</p>
        <h1 className="text-3xl font-black text-[var(--whisk-navy)] tracking-tight">{snapshot.title}</h1>
        <p className="text-sm font-medium text-slate-600 inline-flex items-center gap-1.5">
          <MapPin className="w-4 h-4" />
          {snapshot.destination}
        </p>
        <ol className="space-y-3">
          {snapshot.stops.map((stop, index) => (
            <BookableStop
              key={`${stop.location}-${index}`}
              as="li"
              className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
              id={`share-${snapshot.id}-${index}`}
              name={stop.location}
              timeBlock={stop.time || `Stop ${index + 1}`}
              detail={stop.description}
              destination={snapshot.destination}
            >
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {stop.time || `Stop ${index + 1}`}
              </p>
              <h2 className="text-base font-black text-[var(--whisk-navy)] mt-1">{stop.location}</h2>
              {stop.description && <p className="text-sm text-slate-600 mt-1 leading-relaxed">{stop.description}</p>}
              <div className="mt-3">
                <ActivityBookingLinks query={stop.location} destination={snapshot.destination} compact />
              </div>
            </BookableStop>
          ))}
        </ol>
      </article>

      <TripEssentials destination={snapshot.destination} />
      <SavePlanEmailCapture
        destination={snapshot.destination}
        previewUrl={shareUrl}
        tripLength={snapshot.tripLength}
      />
      <PlannedWithWhiskStamp
        destination={snapshot.destination}
        ctaHref={`/?destination=${encodeURIComponent(snapshot.destination)}`}
        ctaLabel={`Build your own ${city} Day 1`}
      />
    </main>
  );
};
