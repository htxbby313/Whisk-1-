import * as React from 'react';
import { HERO_HEADLINES } from '../lib/heroHeadlines';

export { HERO_HEADLINES };

export const HERO_HEADLINE_ROTATE_MS = 17000;

export const HeroRotatingHeadline: React.FC = () => {
  const [index, setIndex] = React.useState(0);
  const [reduceMotion, setReduceMotion] = React.useState(false);

  React.useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setReduceMotion(media.matches);
    syncMotion();
    media.addEventListener('change', syncMotion);
    return () => media.removeEventListener('change', syncMotion);
  }, []);

  React.useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % HERO_HEADLINES.length);
    }, HERO_HEADLINE_ROTATE_MS);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="hero-headline w-full">
      <h1
        id="homepage-hero-heading"
        className="hero-headline-title text-3xl sm:text-5xl font-black text-black tracking-tight leading-[1.08] text-balance"
      >
        <span className="sr-only">{HERO_HEADLINES[index]}</span>
        <span
          className={`hero-headline-rotator${reduceMotion ? ' hero-headline-rotator--still' : ''}`}
          aria-hidden="true"
          aria-live="off"
        >
          {HERO_HEADLINES.map((line, lineIndex) => (
            <span
              key={line}
              className={`hero-headline-line${lineIndex === index ? ' is-active' : ''}`}
            >
              {line}
            </span>
          ))}
        </span>
      </h1>
    </div>
  );
};
