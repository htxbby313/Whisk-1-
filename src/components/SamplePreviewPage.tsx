import * as React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  Compass,
  CreditCard,
  ExternalLink,
  Info,
  Lock,
  MapPin,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { SampleItineraryData } from '../data/sampleItineraries';
import { getDestinationCardBackdrop, getExactDestinationImage } from '../data/destinationMedia';
import { LegalDocId } from '../legal/catalog';
import { getVerificationDisplay } from '../utils/verificationLabels';
import { RelatedGuides } from './RelatedGuides';
import { SavePlanEmailCapture } from './SavePlanEmailCapture';
import { GroupChatShareButton } from './GroupChatShareButton';
import { PlannedWithWhiskStamp } from './PlannedWithWhiskStamp';
import { trackFunnelEvent } from '../lib/funnelClient';
import { buildPreviewShareUrl } from '../lib/shareLinks';
import { SectionTitle } from './SectionTitle';
import { ScrollReveal } from './ScrollReveal';

interface SamplePreviewPageProps {
  sample: SampleItineraryData;
  retainedDestination?: string | null;
  isAuthenticated: boolean;
  onBackHome: () => void;
  onCreateFreeAccount: (destination: string) => void;
  onSignInExisting: (destination: string) => void;
  onStartPersonalizedPlanner: (destination: string) => void;
  onOpenLegalDoc: (docId: LegalDocId) => void;
}

export const SamplePreviewPage: React.FC<SamplePreviewPageProps> = ({
  sample,
  retainedDestination,
  isAuthenticated,
  onBackHome,
  onCreateFreeAccount,
  onSignInExisting,
  onStartPersonalizedPlanner,
  onOpenLegalDoc,
}) => {
  const [heroSrc, setHeroSrc] = React.useState<string | null>(
    () => sample.heroImageUrl || getExactDestinationImage(sample.destination)
  );
  React.useEffect(() => {
    setHeroSrc(sample.heroImageUrl || getExactDestinationImage(sample.destination));
  }, [sample.slug, sample.heroImageUrl, sample.destination]);

  React.useEffect(() => {
    trackFunnelEvent('preview_view');
  }, [sample.slug]);

  const heroBackdrop = getDestinationCardBackdrop(sample.destination);
  const targetDestination = (retainedDestination || '').trim() || sample.destination;
  const showingFallbackForOtherDestination =
    Boolean(retainedDestination) &&
    retainedDestination!.trim().toLowerCase() !== sample.destination.toLowerCase() &&
    !retainedDestination!.trim().toLowerCase().includes('sydney');

  const sampleVerification = getVerificationDisplay({
    status: sample.verificationStatus,
  });

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 font-black text-xs sm:text-sm uppercase tracking-widest text-white hover:opacity-90 transition-opacity cursor-pointer bg-[var(--whisk-navy)]/75 px-4 py-2.5 rounded-2xl border border-white/20"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Whisk
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <GroupChatShareButton
            url={buildPreviewShareUrl(sample.slug)}
            title={sample.headline}
            destination={sample.destination}
          />
          <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white text-[var(--whisk-navy)] text-xs font-bold shadow-sm border border-white">
            <Compass className="w-4 h-4 text-[var(--whisk-terracotta)]" />
            Public sample · No account required
          </span>
        </div>
      </div>

      {showingFallbackForOtherDestination && (
        <div className="mb-6 bg-white border border-sky-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
          <div className="flex items-start gap-3 text-sm text-slate-700">
            <Info className="w-5 h-5 text-[var(--whisk-azure)] shrink-0 mt-0.5" />
            <p className="font-medium leading-relaxed">
              Showing our complete <strong>Sydney</strong> example day. Your destination (
              <strong>{retainedDestination}</strong>) is saved so you can build a personalized route after you sign in.
            </p>
          </div>
        </div>
      )}

      <article className="bg-white rounded-3xl sm:rounded-[2.75rem] shadow-2xl border-2 border-white overflow-hidden">
        <div className={`relative h-64 sm:h-80 md:h-[380px] bg-gradient-to-br ${heroBackdrop} overflow-hidden`}>
          {heroSrc && (
            <img
              src={heroSrc}
              alt={sample.heroAlt}
              onError={() => {
                const localFallback = getExactDestinationImage(sample.destination);
                if (localFallback && heroSrc !== localFallback) {
                  setHeroSrc(localFallback);
                } else {
                  setHeroSrc(null);
                }
              }}
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/25 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 sm:bottom-9 sm:left-10 sm:right-10 text-white space-y-2">
            <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.18em] text-amber-300">
              {sample.subtitle}
            </p>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              {sample.headline}
            </h1>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs sm:text-sm font-semibold text-white/90">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[var(--whisk-orange)]" />
                {sample.destination}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Wallet className="w-4 h-4 text-emerald-300" />
                {sample.budgetBand}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-sky-300" />
                {sample.pace}
              </span>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-10 space-y-10">
          <div className="rounded-2xl bg-slate-50 border border-slate-200/90 p-4 sm:p-5 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-bold uppercase tracking-wider ${sampleVerification.badgeClasses}`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                {sampleVerification.label}
              </span>
              <span className="text-xs font-semibold text-slate-600">{sampleVerification.copy}</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 font-medium">
              Use this as a starting point. Check opening hours, availability, and travel conditions before you go.
            </p>
          </div>

          <section aria-label={`${sample.cityShort} planning snapshot`} className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <article className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <SectionTitle as="h2" tone="navy" className="text-sm">
                Local laws and rules
              </SectionTitle>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{sample.localLawNote}</p>
            </article>
            <article className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <SectionTitle as="h2" tone="coral" className="text-sm">
                What to confirm first
              </SectionTitle>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {sample.slug === 'rome'
                  ? 'Buy Colosseum tickets on ticketing.colosseo.it. Street sellers around Piazza del Colosseo are not the official channel.'
                  : sample.slug === 'tokyo'
                  ? 'Check Senso-ji hall hours on senso-ji.jp the same morning. Small Kiyosumi roasters often close one weekday.'
                  : 'Buy the F1 Manly ferry with a contactless tap at Circular Quay Wharf 3. Confirm the live Transport for NSW timetable before you go.'}
              </p>
            </article>
            <article className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <SectionTitle as="h2" tone="teal" className="text-sm">
                Budget snapshot
              </SectionTitle>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{sample.budgetBand}</p>
            </article>
          </section>

          <div className="rounded-2xl bg-[var(--whisk-navy)] text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-300">Plan this day in Whisk</p>
              <p className="text-sm font-semibold mt-1">
                Enter your destination, then generate a private itinerary around your dates.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                isAuthenticated
                  ? onStartPersonalizedPlanner(targetDestination)
                  : onCreateFreeAccount(targetDestination)
              }
              className="vibrant-gradient text-white px-5 py-3 rounded-2xl text-xs font-bold cursor-pointer"
            >
              Plan this {sample.cityShort} trip
            </button>
          </div>

          <section aria-labelledby="sample-day-heading" className="space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--whisk-terracotta)]">
                Complete example day
              </p>
              <SectionTitle id="sample-day-heading" tone="orange">
                {sample.dayTitle}
              </SectionTitle>
            </div>

            <div className="space-y-5">
              {sample.stops.map((stop, index) => {
                const stopBadge = getVerificationDisplay({ status: stop.verificationStatus });
                return (
                  <ScrollReveal key={stop.id} delayMs={index * 40}>
                    <article className="rounded-3xl border border-slate-200/90 bg-white overflow-hidden shadow-sm">
                      <img
                        src={stop.photo.url}
                        alt={stop.photo.caption}
                        width={1200}
                        height={800}
                        loading={index === 0 ? 'eager' : 'lazy'}
                        decoding="async"
                        className="w-full h-48 sm:h-64 object-cover"
                      />
                      <div className="p-5 sm:p-7 space-y-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-3 py-1 rounded-xl bg-[var(--whisk-navy)] text-white text-xs font-bold">
                              {stop.period}
                            </span>
                            <span className="text-xs font-bold text-slate-500 tabular-nums">{stop.timeWindow}</span>
                            <span className="text-xs font-semibold text-[var(--whisk-terracotta)]">
                              · {stop.neighborhood}
                            </span>
                          </div>
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-lg border text-[11px] font-bold ${stopBadge.badgeClasses}`}
                            title={stopBadge.copy}
                          >
                            {stopBadge.label}
                          </span>
                        </div>

                        <h3 className="text-lg sm:text-xl font-black text-[var(--whisk-navy)] tracking-tight">
                          {stop.name}
                        </h3>
                        <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-medium">
                          {stop.description}
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-600 bg-slate-50 rounded-2xl p-3.5 border border-slate-100">
                          <div className="flex items-start gap-2">
                            <Clock className="w-4 h-4 text-[var(--whisk-azure)] shrink-0 mt-0.5" />
                            <span>
                              <strong className="text-[var(--whisk-navy)]">Approximate transit:</strong>{' '}
                              {stop.transitEstimate}
                            </span>
                          </div>
                          <div className="flex items-start gap-2">
                            <Wallet className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <span>
                              <strong className="text-[var(--whisk-navy)]">Estimated spend:</strong> {stop.budgetHint}
                            </span>
                          </div>
                        </div>

                        <p className="text-xs text-slate-500 font-medium">
                          <strong className="text-slate-700">Before you go:</strong> {stop.tip}
                        </p>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
                          <a
                            href={stop.officialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--whisk-navy)] hover:text-[var(--whisk-terracotta)] underline underline-offset-4"
                          >
                            {stop.officialLabel}
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                          <a
                            href={stop.mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--whisk-azure)] hover:underline underline-offset-4"
                          >
                            <MapPin className="w-3.5 h-3.5" />
                            Open in Google Maps
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          Photo: {stop.photo.caption}. {stop.photo.attribution}, {stop.photo.license}.{' '}
                          <a
                            href={stop.photo.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline"
                          >
                            Source
                          </a>
                        </p>
                      </div>
                    </article>
                  </ScrollReveal>
                );
              })}
            </div>
          </section>

          <section aria-labelledby="sample-photo-credits" className="space-y-2">
            <SectionTitle id="sample-photo-credits" tone="purple">
              Photos and credits
            </SectionTitle>
            <p className="text-sm text-slate-600 leading-relaxed">{sample.photoCreditNote}</p>
          </section>

          <RelatedGuides currentSlug={sample.guideSlug} />

          <SavePlanEmailCapture
            destination={sample.destination}
            previewUrl={`https://whisk.travel/preview/${sample.slug}`}
            tripLength="Day 1"
          />

          <PlannedWithWhiskStamp
            destination={sample.destination}
            ctaHref={`/?destination=${encodeURIComponent(targetDestination)}`}
          />

          <section
            aria-labelledby="remaining-days-heading"
            className="rounded-3xl bg-slate-50 border border-slate-200/90 p-6 sm:p-8 space-y-6"
          >
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[var(--whisk-terracotta)]">
                <Calendar className="w-4 h-4" /> Multi-day personalized planning
              </div>
              <SectionTitle id="remaining-days-heading" tone="royal">
                Want the full trip built around you?
              </SectionTitle>
              <p className="text-sm sm:text-base text-slate-600 font-medium max-w-3xl leading-relaxed">
                This sample shows one day in {sample.cityShort}. Enter your destination, dates, budget, and pace to
                generate a custom itinerary for <strong>{targetDestination}</strong> or any destination worldwide.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sample.remainingDaysOutline.map((day) => (
                <div key={day.dayNumber} className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-1.5">
                  <div className="text-xs font-black uppercase tracking-wider text-slate-400">
                    Example multi-day structure · Day {day.dayNumber}
                  </div>
                  <h3 className="text-base font-extrabold text-[var(--whisk-navy)]">{day.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{day.focus}</p>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
              {isAuthenticated ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="text-lg sm:text-xl font-black text-[var(--whisk-navy)]">
                      Ready to personalize {targetDestination}?
                    </h3>
                    <p className="text-sm text-slate-600 font-medium">
                      Your destination is prefilled. Choose your dates, budget, and pace next. No automatic charge.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onStartPersonalizedPlanner(targetDestination)}
                    className="vibrant-gradient text-white px-7 py-4 rounded-2xl font-bold text-sm tracking-wide shadow-[var(--shadow-orange)] hover:opacity-95 transition-opacity cursor-pointer inline-flex items-center justify-center gap-2 shrink-0"
                  >
                    <span>Build my free preview</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onCreateFreeAccount(targetDestination)}
                      className="vibrant-gradient text-white px-7 py-4 rounded-2xl font-bold text-sm tracking-wide shadow-[var(--shadow-orange)] hover:opacity-95 transition-opacity cursor-pointer inline-flex items-center justify-center gap-2"
                    >
                      <span>Create a free account to plan my trip</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSignInExisting(targetDestination)}
                      className="px-5 py-3.5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[var(--whisk-navy)] font-bold text-sm transition-colors cursor-pointer"
                    >
                      Already have an account? Sign in
                    </button>
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-slate-500">
                    Your sample stays open. No payment is taken when you create an account.
                  </p>
                </div>
              )}
            </div>
          </section>

          <section aria-labelledby="sample-pricing-heading" className="space-y-4 pt-2 border-t border-slate-100">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
              <CreditCard className="w-4 h-4 text-[var(--whisk-terracotta)]" />
              Optional paid unlocks
            </div>
            <SectionTitle id="sample-pricing-heading" tone="magenta">
              Clear pricing before checkout
            </SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2">
                <div className="text-sm font-black text-[var(--whisk-navy)]">Single Trip Unlock · $4.99 once</div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Unlock every day of one itinerary. No subscription.
                </p>
                <a
                  href="/pricing"
                  className="inline-flex items-center justify-center min-h-11 px-4 rounded-xl bg-[var(--whisk-navy)] text-white text-xs font-bold no-underline"
                >
                  Start a trip, then unlock for $4.99
                </a>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2">
                <div className="text-sm font-black text-[var(--whisk-navy)]">Monthly Passport / Explorer · $9.99/month</div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Unlimited itineraries. Renews automatically until canceled.
                </p>
                <a
                  href="/pricing"
                  className="inline-flex items-center justify-center min-h-11 px-4 rounded-xl border border-slate-200 text-[var(--whisk-navy)] text-xs font-bold no-underline"
                >
                  See Monthly Passport
                </a>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2">
                <div className="text-sm font-black text-[var(--whisk-navy)]">Annual Passport / Cartographer · $79.99/year</div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  A full year of unlimited itineraries. Renews automatically until canceled.
                </p>
                <a
                  href="/pricing"
                  className="inline-flex items-center justify-center min-h-11 px-4 rounded-xl border border-slate-200 text-[var(--whisk-navy)] text-xs font-bold no-underline"
                >
                  See Annual Passport
                </a>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 font-medium">{sample.localLawNote}</p>
            <p className="text-xs text-slate-500 leading-relaxed">
              <strong className="text-slate-700">Scope:</strong> This free sample displays a fixed Day 1{' '}
              {sample.cityShort} route and Days 2–3 outline (last checked {sample.lastChecked}). It is not personalized
              to your travel dates until you generate a trip. Whisk is not a licensed travel agent. Booking options
              appear only after you enter a destination and generate an itinerary.
            </p>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-slate-500">
              <div className="flex items-center gap-1.5 font-medium">
                <Lock className="w-3.5 h-3.5 text-slate-400" />
                <span>Whisk is operated by Coleman &amp; Co. Holdings LLC.</span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenLegalDoc('refunds')}
                  className="underline font-bold text-[var(--whisk-navy)] hover:text-[var(--whisk-terracotta)] cursor-pointer"
                >
                  Refund &amp; Cancellation Policy
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLegalDoc('terms')}
                  className="underline font-bold text-[var(--whisk-navy)] hover:text-[var(--whisk-terracotta)] cursor-pointer"
                >
                  Terms of Service
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLegalDoc('privacy')}
                  className="underline font-bold text-[var(--whisk-navy)] hover:text-[var(--whisk-terracotta)] cursor-pointer"
                >
                  Privacy Policy
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLegalDoc('disclaimer')}
                  className="underline font-bold text-[var(--whisk-navy)] hover:text-[var(--whisk-terracotta)] cursor-pointer"
                >
                  Disclaimer
                </button>
              </div>
            </div>
          </section>

          <section aria-labelledby="sample-next-step-heading" className="rounded-3xl bg-[var(--whisk-navy)] text-white p-6 sm:p-8 space-y-4">
            <SectionTitle id="sample-next-step-heading" tone="orange" className="whisk-section-title--on-dark text-2xl">
              plan your own trip
            </SectionTitle>
            <p className="text-sm sm:text-base text-white/90 font-medium leading-relaxed">
              This sample is a fixed day in {sample.cityShort}. Type a destination to start a private itinerary around your dates.
            </p>
            <form
              className="flex flex-col sm:flex-row gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                const form = event.currentTarget;
                const input = form.elements.namedItem('sample-destination') as HTMLInputElement | null;
                const next = (input?.value || '').trim() || sample.destination;
                if (isAuthenticated) onStartPersonalizedPlanner(next);
                else onCreateFreeAccount(next);
              }}
            >
              <label htmlFor="sample-destination" className="sr-only">
                Where to?
              </label>
              <input
                id="sample-destination"
                name="sample-destination"
                type="text"
                defaultValue={targetDestination}
                placeholder="Where to?"
                className="flex-1 min-h-12 rounded-2xl bg-white px-4 text-[var(--whisk-navy)] font-semibold placeholder:text-slate-400"
              />
              <button
                type="submit"
                className="vibrant-gradient text-white px-5 py-3 rounded-2xl text-sm font-bold cursor-pointer"
              >
                Go
              </button>
            </form>
          </section>
        </div>
      </article>
    </main>
  );
};
