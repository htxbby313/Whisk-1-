import * as React from 'react';
import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { LANDMARK_POLAROIDS, getDestinationSrcSet } from '../data/destinationMedia';
import { getHomepageDestinationLink } from '../data/homepageDestinations';

const LOCAL_NOTES = [
  {
    label: 'The Point of View',
    text: 'Built by travelers tired of sponsored top-ten lists and airport-hotel recommendations—we look for the quiet places that define a neighborhood.',
  },
  {
    label: 'Travel ideas, with clear limits',
    text: 'Whisk uses AI to help shape travel ideas and routes. Recommendations can be incomplete or out of date. Confirm opening hours, prices, accessibility, and availability with the venue or official operator before you book.',
  },
  {
    label: 'Word of Mouth',
    text: 'Travelers turn to Whisk for neighborhood walking routes, day-by-day pacing ideas, and practical starting points to confirm before heading out.',
  },
];

const SLIDE_INTERVAL_MS = 5500;

export const DestinationSlideshow: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const totalSlides = LANDMARK_POLAROIDS.length;
  const [slideIndex, setSlideIndex] = React.useState(() =>
    Math.floor(Math.random() * totalSlides)
  );
  const [isPaused, setIsPaused] = React.useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = React.useState(false);
  const [failedIndices, setFailedIndices] = React.useState<Record<number, boolean>>({});

  React.useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(media.matches);
    const onChange = (event: MediaQueryListEvent) => setPrefersReducedMotion(event.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  React.useEffect(() => {
    if (isPaused || prefersReducedMotion || totalSlides <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % totalSlides);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, prefersReducedMotion, totalSlides]);

  const handlePrev = React.useCallback(() => {
    setSlideIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const handleNext = React.useCallback(() => {
    setSlideIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const activeSlide = LANDMARK_POLAROIDS[slideIndex] || LANDMARK_POLAROIDS[0];
  const activeHref = getHomepageDestinationLink(activeSlide.name)?.href || '/destinations';
  const hasImageFailed = Boolean(failedIndices[slideIndex]);
  const formattedIndex = String(slideIndex + 1).padStart(2, '0');
  const formattedTotal = String(totalSlides).padStart(2, '0');

  return (
    <div
      className={`relative w-full aspect-[4/3] sm:aspect-[16/9] lg:aspect-auto ${
        embedded ? 'lg:h-[460px] xl:h-[500px]' : 'lg:h-[520px] xl:h-[560px]'
      } rounded-3xl sm:rounded-[2.25rem] overflow-hidden border border-slate-200/80 shadow-xl bg-slate-900 select-none`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          handlePrev();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          handleNext();
        }
      }}
    >
      {hasImageFailed ? (
        <div
          className={`w-full h-full bg-gradient-to-br ${activeSlide.fallbackGradient} flex flex-col items-center justify-center p-8 text-white`}
        >
          <MapPin className="w-10 h-10 mb-3 opacity-90" />
          <p className="text-2xl font-extrabold tracking-tight">{activeSlide.name}</p>
          <p className="text-sm text-white/85 mt-1">{activeSlide.region}</p>
        </div>
      ) : (
        <a href={activeHref} className="block w-full h-full" aria-label={`Open the ${activeSlide.name} field guide`}>
          <img
            key={activeSlide.url}
            src={activeSlide.url}
            srcSet={getDestinationSrcSet(activeSlide.url)}
            sizes="(max-width: 1280px) 100vw, 1200px"
            width={1200}
            height={896}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setFailedIndices((prev) => ({ ...prev, [slideIndex]: true }))}
            className="w-full h-full object-cover animate-in fade-in duration-300"
            alt={`${activeSlide.name} — ${activeSlide.region}`}
          />
        </a>
      )}

      {/* Measured contrast scrim for caption & navigation legibility */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/80 via-black/35 to-transparent"
        aria-hidden="true"
      />

      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 md:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4">
        <div className="min-w-0 text-white">
          <p className="text-[11px] sm:text-xs font-medium text-white/80 tracking-wide truncate">
            Where Travelers Are Heading <span aria-hidden="true">·</span> {activeSlide.region}
          </p>
          <p className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight leading-tight mt-0.5 sm:mt-1 truncate">
            {activeSlide.name}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous destination photo"
            className="w-11 h-11 rounded-full bg-black/45 hover:bg-black/65 text-white border border-white/25 backdrop-blur-sm flex items-center justify-center transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span
            className="min-w-[4.25rem] text-center text-xs font-semibold text-white/95 tabular-nums tracking-wide"
            aria-live="polite"
          >
            {formattedIndex} / {formattedTotal}
          </span>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next destination photo"
            className="w-11 h-11 rounded-full bg-black/45 hover:bg-black/65 text-white border border-white/25 backdrop-blur-sm flex items-center justify-center transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export const WhiskEditorialNotes: React.FC = () => (
  <section aria-label="How Whisk works and local notes" className="py-10 sm:py-14 md:py-16 relative z-10">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-5 items-stretch">
        {/* How Whisk works Card with Social Media Links */}
        <article className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/90 p-6 md:p-7 flex flex-col justify-between shadow-lg">
          <div>
            <p className="text-xs font-bold text-[var(--whisk-terracotta)] mb-1.5">
              How Whisk works
            </p>
            <h2 className="text-xl md:text-2xl font-extrabold tracking-tight text-[var(--whisk-navy)] leading-snug mb-2.5">
              Thoughtful travel, without the hours of research.
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Skip the sponsored roundups and endless browser tabs. Share where you’re going and how you like to spend your days, and Whisk shapes a calm, well-paced itinerary around places worth your time.
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
            <span className="text-xs font-bold text-[var(--whisk-navy)]">
              Follow @whisk.travel
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="https://instagram.com/whisk.travel"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Whisk on Instagram"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-orange-50 text-slate-700 hover:text-[var(--whisk-orange)] border border-slate-200/80 text-xs font-bold transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                  <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5Zm8.95 1.35a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Z" />
                </svg>
                Instagram
              </a>
              <a
                href="https://tiktok.com/@whisk.travel"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Whisk on TikTok"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-900 text-slate-700 hover:text-white border border-slate-200/80 text-xs font-bold transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298 0 .593.046.88.13V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.04-.1Z" />
                </svg>
                TikTok
              </a>
              <a
                href="https://youtube.com/@whisk.travel"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Whisk on YouTube"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-rose-50 text-slate-700 hover:text-rose-600 border border-slate-200/80 text-xs font-bold transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                  <path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.38.56A3.02 3.02 0 0 0 .5 6.2 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.8 3.02 3.02 0 0 0 2.12 2.14c1.88.56 9.38.56 9.38.56s7.5 0 9.38-.56a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
                </svg>
                YouTube
              </a>
              <a
                href="https://pinterest.com/whisktravel"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Whisk on Pinterest"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-red-50 text-slate-700 hover:text-red-600 border border-slate-200/80 text-xs font-bold transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                  <path d="M12.02 2C6.49 2 2 6.49 2 12.02c0 4.24 2.64 7.86 6.36 9.32-.09-.79-.17-2.01.04-2.87.18-.78 1.2-5.08 1.2-5.08s-.31-.61-.31-1.52c0-1.42.82-2.49 1.85-2.49.87 0 1.29.66 1.29 1.44 0 .88-.56 2.19-.85 3.41-.24 1.02.51 1.85 1.52 1.85 1.82 0 3.22-1.92 3.22-4.7 0-2.46-1.77-4.18-4.29-4.18-2.92 0-4.64 2.19-4.64 4.46 0 .88.34 1.83.76 2.34.08.1.1.19.07.3-.08.32-.25 1.02-.29 1.16-.05.19-.15.23-.35.14-1.3-.61-2.12-2.51-2.12-4.04 0-3.29 2.39-6.31 6.89-6.31 3.62 0 6.43 2.58 6.43 6.03 0 3.6-2.27 6.49-5.42 6.49-1.06 0-2.05-.55-2.39-1.2l-.65 2.48c-.24.91-.88 2.04-1.31 2.74.99.31 2.03.47 3.11.47 5.53 0 10.02-4.49 10.02-10.02C22.04 6.49 17.55 2 12.02 2Z" />
                </svg>
                Pinterest
              </a>
            </div>
          </div>
        </article>

        {/* As a local... Note Card */}
        <article className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 p-6 md:p-7 flex flex-col justify-center shadow-lg">
          <div className="flex items-baseline justify-between gap-4 mb-3">
            <h3 className="text-lg md:text-xl font-extrabold tracking-tight text-[var(--whisk-navy)]">
              As a local...
            </h3>
            <span className="text-xs text-slate-400 whitespace-nowrap shrink-0">
              Notes from the road
            </span>
          </div>
          <ul className="divide-y divide-slate-100">
            {LOCAL_NOTES.map((note) => (
              <li
                key={note.label}
                className="py-2.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4"
              >
                <span className="sm:w-36 shrink-0 text-xs font-bold text-[var(--whisk-navy)]">
                  {note.label}
                </span>
                <p className="text-sm text-slate-600 leading-relaxed">{note.text}</p>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </div>
  </section>
);

export const TravelShowcaseSection: React.FC = () => (
  <>
    <section aria-label="Featured destinations" className="py-8 sm:py-12 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <DestinationSlideshow />
      </div>
    </section>
    <WhiskEditorialNotes />
  </>
);
