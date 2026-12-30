import * as React from 'react';
import { HERO_HEADLINES } from '../lib/heroHeadlines';

export { HERO_HEADLINES };

const ROTATE_MS = 4000;

export const HeroRotatingHeadline: React.FC = () => {
  const [index, setIndex] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const [reduceMotion, setReduceMotion] = React.useState(false);

  React.useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setReduceMotion(media.matches);
    syncMotion();
    media.addEventListener('change', syncMotion);
    return () => media.removeEventListener('change', syncMotion);
  }, []);

  React.useEffect(() => {
    if (reduceMotion || paused) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % HERO_HEADLINES.length);
    }, ROTATE_MS);
    return () => window.clearInterval(timer);
  }, [paused, reduceMotion]);

  const visibleIndex = reduceMotion ? 0 : index;

  return (
    <div className="hero-headline w-full">
      <h1
        id="homepage-hero-heading"
        className="hero-headline-title text-3xl sm:text-5xl font-black text-black tracking-tight leading-[1.08] text-balance"
      >
        <span className="sr-only">{HERO_HEADLINES[0]}</span>
        <span className="hero-headline-rotator" aria-hidden="true" aria-live="off">
          {HERO_HEADLINES.map((line, lineIndex) => (
            <span
              key={line}
              className={`hero-headline-line${lineIndex === visibleIndex ? ' is-active' : ''}`}
            >
              {line}
            </span>
          ))}
        </span>
      </h1>
      {!reduceMotion && (
        <button
          type="button"
          className="hero-headline-pause"
          onClick={() => setPaused((current) => !current)}
        >
          {paused ? 'play headlines' : 'pause headlines'}
        </button>
      )}
    </div>
  );
};
