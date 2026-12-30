import * as React from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  Compass,
  CreditCard,
  HelpCircle,
  Mail,
  Plane,
  ShieldCheck,
} from 'lucide-react';
import { WHISK_CAPABILITY_MATRIX } from '../data/priorityGeoArticles';
import { LegalDocId } from '../legal/catalog';

export interface FaqItem {
  category: 'pricing' | 'planning' | 'trust';
  question: string;
  answer: string;
}

export const WHISK_FAQ_ITEMS: FaqItem[] = [
  {
    category: 'pricing',
    question: 'What does the Free Sample (/preview/sydney) include?',
    answer:
      'The free sample is $0 with no account or payment card required. It includes a complete Day 1 Sydney itinerary with Morning, Afternoon, and Evening stops, realistic walking and public transit estimates, AUD budget guidance, official source links, a Days 2–3 route outline, and an interactive Stay22 hotel map. Because it is a fixed example route, it is not personalized to your travel dates until you generate your own trip.',
  },
  {
    category: 'pricing',
    question: 'What do I get with a free Whisk account?',
    answer:
      'Signing up for a free Wanderer account lets you generate a personalized trip tailored to your destination, dates, budget, and pace with Day 1 unlocked for free, plus unlimited access to all Community Field Guides, the Whisk Blog, and Places Explorer.',
  },
  {
    category: 'pricing',
    question: 'What does the $4.99 Single Trip Unlock open?',
    answer:
      'A one-time $4.99 payment (no subscription, never auto-renews) unlocks every day, neighborhood walking loop, interactive map pin, local dining and stay recommendations, Commuter Hub transit links, and print/PDF export for one tailored itinerary.',
  },
  {
    category: 'pricing',
    question: 'How do Monthly ($9.99/mo) and Annual ($79.99/yr) Passports renew and cancel?',
    answer:
      'Passport memberships unlock unlimited multi-day itineraries and saved routes and renew automatically via Stripe at the end of each monthly or annual billing cycle until canceled. You can cancel anytime in one click via "Manage Billing & Invoices" in the Passport & Billing section or by emailing privacy@whisk.travel. Canceling stops future renewals while your active access continues through the end of your paid period.',
  },
  {
    category: 'planning',
    question: 'How is Whisk different from pasting a prompt into a general AI chatbot?',
    answer:
      'General chatbots output plain text lists that often bounce across opposite sides of a city. Whisk structures trips around geographic neighborhood clustering ("Travel better, not busier"), plots your daily route on an interactive Google Map, pairs days with local weather forecasts and Stay22 neighborhood hotel maps, and exports clean printable PDFs.',
  },
  {
    category: 'planning',
    question: 'What travel logistics tools are built into Whisk (whisk.travel)?',
    answer:
      'Every unlocked Whisk itinerary pairs neighborhood-clustered Morning, Afternoon, and Evening schedules with interactive Google Maps route pins, Stay22 neighborhood hotel maps, Commuter Hub airport transfers and local transit links, weather context, persistent packing checklists, trip notes, local currency cost ranges, and clean print/PDF export.',
  },
  {
    category: 'planning',
    question: 'Does Whisk support native mobile apps, offline mode, or live group editing?',
    answer:
      'Whisk runs as a fast responsive web application in desktop and mobile browsers with clean browser print/PDF exports for offline reference. Native app-store downloads, booking-email forwarding, two-way calendar sync, and live multi-user group voting or bill splitting are not currently offered. See the full Public Capability Matrix below.',
  },
  {
    category: 'trust',
    question: 'Is Whisk (whisk.travel) affiliated with Whisk.com?',
    answer:
      'No. Whisk at whisk.travel is a dedicated AI travel itinerary planner and local destination field-guide platform operated by Coleman & Co. Holdings LLC. It is completely separate from and unaffiliated with Whisk.com (the recipe and grocery platform).',
  },
  {
    category: 'trust',
    question: 'Is Whisk a travel agent, and are opening hours or transit times live?',
    answer:
      'Whisk (whisk.travel, operated by Coleman & Co. Holdings LLC) is a dedicated AI itinerary planning and trip logistics service, not a licensed travel agent or booking merchant of record. Commuter Hub provides direct links to official transit and airport transfer providers rather than real-time delay feeds. Always confirm live opening hours, timed-entry tickets, transit timetables, and accessibility directly with official operators.',
  },
  {
    category: 'trust',
    question: 'How do affiliate links work on Whisk?',
    answer:
      'Some outbound links to hotels, tours, travel medical insurance, eSIMs, and airport lounges (such as Stay22, GetYourGuide, Viator, SafetyWing, Airalo, and Priority Pass) are affiliate links that may earn Whisk a commission at no extra cost to you. Commercial relationships never determine which neighborhoods, walking loops, or public transit routes we recommend.',
  },
  {
    category: 'trust',
    question: 'How do I report an outdated fare, venue change, or broken link?',
    answer:
      'Email privacy@whisk.travel with the guide title or page URL and the official source link. Our editorial reviewers verify reported updates and revise affected guides with a refreshed last-checked date.',
  },
];

interface WhiskFaqPageProps {
  onBackHome: () => void;
  onOpenBlog: () => void;
  onOpenSamplePreview: () => void;
  onStartPlanning: () => void;
  onOpenLegalDoc: (docId: LegalDocId) => void;
}

export const WhiskFaqPage: React.FC<WhiskFaqPageProps> = ({
  onBackHome,
  onOpenBlog,
  onOpenSamplePreview,
  onStartPlanning,
  onOpenLegalDoc,
}) => {
  const [activeCategory, setActiveCategory] = React.useState<'all' | 'pricing' | 'planning' | 'trust'>('all');
  const [openIndex, setOpenIndex] = React.useState<number>(0);

  const visibleItems = React.useMemo(() => {
    if (activeCategory === 'all') return WHISK_FAQ_ITEMS;
    return WHISK_FAQ_ITEMS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12 lg:py-14 space-y-8 sm:space-y-10 animate-in fade-in duration-500">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 font-black text-xs sm:text-sm uppercase tracking-widest text-[var(--whisk-orange)] hover:-translate-x-1 transition-transform cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" /> Back to Homepage
        </button>
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-slate-200/80 text-xs font-bold text-slate-600 shadow-2xs">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Last checked: December 16, 2026</span>
        </div>
      </div>

      {/* Hero Header */}
      <header className="bg-white rounded-3xl sm:rounded-[2.75rem] p-6 sm:p-10 lg:p-12 shadow-xl border border-slate-200/80 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-[var(--whisk-terracotta)] text-xs font-bold uppercase tracking-[0.2em]">
              <HelpCircle className="w-4 h-4" /> Whisk Help &amp; Transparency
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-[var(--whisk-navy)] leading-tight text-balance">
              Pricing, Free Sample &amp; Capability FAQ
            </h1>
            <p className="text-slate-600 text-sm sm:text-base font-medium leading-relaxed">
              Clear answers about what is free, how one-time unlocks and Passport renewals work, what Whisk supports today, and how we handle privacy and affiliate links.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href="/preview/sydney"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onOpenSamplePreview();
                }
              }}
              className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-[var(--whisk-navy)] text-xs font-bold transition-colors no-underline cursor-pointer inline-flex items-center gap-1.5"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Free Sydney Sample</span>
            </a>
            <button
              type="button"
              onClick={onStartPlanning}
              className="vibrant-gradient text-white px-5 py-2.5 rounded-2xl text-xs font-bold uppercase tracking-wider shadow-md hover:opacity-95 transition-opacity cursor-pointer inline-flex items-center gap-2"
            >
              <Plane className="w-3.5 h-3.5" />
              <span>Plan a Trip</span>
            </button>
          </div>
        </div>

        {/* Category Filter */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2">
          {[
            { id: 'all' as const, label: `All Questions (${WHISK_FAQ_ITEMS.length})` },
            { id: 'pricing' as const, label: 'Pricing & Billing' },
            { id: 'planning' as const, label: 'Planning & Features' },
            { id: 'trust' as const, label: 'Verification & Disclosures' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveCategory(tab.id);
                setOpenIndex(0);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                activeCategory === tab.id
                  ? 'bg-[var(--whisk-navy)] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* Pricing Snapshot Strip */}
      <section aria-label="Whisk pricing summary" className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-md space-y-2">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-emerald-700">
            <CheckCircle2 className="w-3.5 h-3.5" /> $0 · No Card Needed
          </div>
          <h2 className="text-lg font-black text-[var(--whisk-navy)]">Free Sample &amp; Guides</h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Explore the full Day 1 Sydney sample route, all Blog &amp; Field Guides, and generate your first custom trip Day 1 preview for free.
          </p>
        </div>
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-md space-y-2">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[var(--whisk-terracotta)]">
            <CreditCard className="w-3.5 h-3.5" /> $4.99 Once · No Subscription
          </div>
          <h2 className="text-lg font-black text-[var(--whisk-navy)]">Single Trip Unlock</h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            One-time payment that unlocks all days, map pins, local picks, Commuter Hub links, and PDF export for one itinerary. Never auto-renews.
          </p>
        </div>
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-md space-y-2">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-sky-700">
            <ShieldCheck className="w-3.5 h-3.5" /> $9.99/mo or $79.99/yr
          </div>
          <h2 className="text-lg font-black text-[var(--whisk-navy)]">Whisk Passport</h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Unlimited multi-day itineraries. Renews automatically via Stripe until canceled; one-click cancellation stops future renewals immediately.
          </p>
        </div>
      </section>

      {/* Accordion FAQ List */}
      <section aria-labelledby="faq-accordion-heading" className="bg-white rounded-3xl sm:rounded-[2.5rem] p-6 sm:p-9 lg:p-10 shadow-xl border border-slate-200/80 space-y-4">
        <h2 id="faq-accordion-heading" className="text-xl sm:text-2xl font-black text-[var(--whisk-navy)] tracking-tight">
          Frequently Asked Questions
        </h2>
        <div className="divide-y divide-slate-100 border-y border-slate-100">
          {visibleItems.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.question} className="py-4">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="font-extrabold text-sm sm:text-base text-[var(--whisk-navy)] leading-snug">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[var(--whisk-terracotta)]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-2.5 pr-6">
                    {item.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Public Capability Matrix */}
      <section aria-labelledby="capability-matrix-heading" className="bg-white rounded-3xl sm:rounded-[2.5rem] p-6 sm:p-9 lg:p-10 shadow-xl border border-slate-200/80 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="capability-matrix-heading" className="text-xl sm:text-2xl font-black text-[var(--whisk-navy)] tracking-tight">
              Public Capability Matrix — What Whisk Supports Today
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Transparent status of Supported, Partner Link Only, Unsupported, and Not Yet Verified features (checked December 6, 2026).
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-black uppercase tracking-wider text-slate-500">
                <th className="py-2.5 pr-4">Capability</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5">Verification &amp; Scope Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-600">
              {WHISK_CAPABILITY_MATRIX.map((row) => (
                <tr key={row.capability}>
                  <td className="py-3 pr-4 font-bold text-[var(--whisk-navy)] align-top">
                    {row.capability}
                  </td>
                  <td className="py-3 pr-4 align-top whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-md font-bold text-[11px] ${
                        row.status === 'Supported'
                          ? 'bg-emerald-100 text-emerald-800'
                          : row.status === 'Partner Link Only'
                          ? 'bg-sky-100 text-sky-800'
                          : row.status === 'Not Yet Verified'
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="py-3 align-top leading-relaxed">{row.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Contact, Corrections & Policies Card */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-md border border-slate-200/80 flex flex-col md:flex-row md:items-center justify-between gap-5 text-xs sm:text-sm text-slate-600">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 font-black text-[var(--whisk-navy)]">
            <Mail className="w-4 h-4 text-[var(--whisk-terracotta)]" />
            <span>Need help or want to report a correction?</span>
          </div>
          <p className="leading-relaxed">
            Email{' '}
            <a
              href="mailto:privacy@whisk.travel"
              className="font-bold text-[var(--whisk-navy)] underline underline-offset-2 hover:text-[var(--whisk-terracotta)]"
            >
              privacy@whisk.travel
            </a>{' '}
            for billing questions, cancellation assistance, or editorial corrections. Operated by Coleman &amp; Co. Holdings LLC.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs font-bold shrink-0">
          <a
            href="/blog"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onOpenBlog();
              }
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[var(--whisk-navy)] no-underline transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Read Blog</span>
          </a>
          <button
            type="button"
            onClick={() => onOpenLegalDoc('refunds')}
            className="underline text-[var(--whisk-navy)] hover:text-[var(--whisk-terracotta)] cursor-pointer"
          >
            Refund Policy
          </button>
          <button
            type="button"
            onClick={() => onOpenLegalDoc('privacy')}
            className="underline text-[var(--whisk-navy)] hover:text-[var(--whisk-terracotta)] cursor-pointer"
          >
            Privacy
          </button>
          <button
            type="button"
            onClick={() => onOpenLegalDoc('disclaimer')}
            className="underline text-[var(--whisk-navy)] hover:text-[var(--whisk-terracotta)] cursor-pointer"
          >
            Disclaimer
          </button>
        </div>
      </section>
    </main>
  );
};
