import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyBookableKind,
  detectBookableItem,
  toastAnnouncement,
} from '../src/lib/bookableItems.ts';
import fs from 'node:fs';
import path from 'node:path';
import {
  clearActiveToast,
  dismissToastItem,
  emptyToastQueue,
  getSafeBookingStorage,
  memoryBookingStorage,
  offerToast,
  readDismissedIds,
  replaceToast,
  writeDismissedIds,
} from '../src/lib/bookingToastQueue.ts';
import {
  airaloBookingVisible,
  buildGygActivitiesWidgetUrl,
  buildSafetyWingEmbedUrl,
  buildViatorPartnerWidgetUrl,
  defaultBookingWidgetConfig,
  isSafeCheckoutUrl,
  isSafePartnerHttpsUrl,
  itemHasConfiguredPartner,
  partnersForKind,
  planPartnerEmbed,
  resolveAiraloCheckoutUrl,
} from '../src/lib/bookingWidgets.ts';
import {
  emptyBookingTripHolders,
  flushBookingTripHolders,
  registerBookingTripHolder,
  releaseBookingTripHolder,
} from '../src/lib/bookingTripHolders.ts';
import { OUTBOUND_CHECKOUT_FUNNEL_EVENT } from '../src/lib/bookingAnalytics.ts';
import { DEFAULT_GETYOURGUIDE_PARTNER_ID, DEFAULT_VIATOR_PID } from '../src/utils/affiliates.ts';

test('classifies ticketed, stay, insurance, and eSIM blocks and skips dinner', () => {
  assert.equal(classifyBookableKind({ name: 'Colosseum timed entry', detail: 'reserve tickets' }), 'ticket');
  assert.equal(classifyBookableKind({ name: 'Trastevere trattoria dinner', detail: 'pasta and wine' }), null);
  assert.equal(classifyBookableKind({ name: 'Hotel Artemide check-in' }), 'stay');
  assert.equal(classifyBookableKind({ name: 'Travel insurance', detail: 'SafetyWing' }), 'insurance');
  assert.equal(classifyBookableKind({ name: 'Airport eSIM', detail: 'Airalo data' }), 'esim');
  assert.equal(
    classifyBookableKind({ name: 'Uffizi', ticketSlots: ['8:30 AM'] }),
    'ticket'
  );
});

test('toast copy includes name, time, reason, and no em dash', () => {
  const item = detectBookableItem({
    id: 'rome-1',
    name: 'Colosseum, Roman Forum & Palatine Hill',
    timeBlock: '8:30 AM – 11:00 AM',
    detail: 'timed ticket',
    destination: 'Rome, Italy',
  });
  assert.ok(item);
  const announcement = toastAnnouncement(item!);
  assert.match(announcement, /Colosseum/);
  assert.match(announcement, /8:30 AM/);
  assert.match(announcement, /timed ticket/);
  assert.equal(announcement.includes('—'), false);
  assert.equal(item!.reason.includes('—'), false);
});

test('toast queue shows one item, remembers dismissals, and lets a tap replace', () => {
  let state = emptyToastQueue();
  state = offerToast(state, 'a');
  assert.equal(state.activeId, 'a');
  state = offerToast(state, 'b');
  assert.equal(state.activeId, 'a');
  state = replaceToast(state, 'b');
  assert.equal(state.activeId, 'b');
  state = dismissToastItem(state, 'b');
  assert.equal(state.activeId, null);
  state = offerToast(state, 'b');
  assert.equal(state.activeId, null);
  state = offerToast(state, 'c', { sheetOpen: true });
  assert.equal(state.activeId, null);
  state = offerToast(state, 'c');
  state = clearActiveToast(state);
  assert.equal(state.activeId, null);
});

test('dismissals persist per trip key', () => {
  const memory = new Map<string, string>();
  const storage = {
    getItem: (key: string) => memory.get(key) ?? null,
    setItem: (key: string, value: string) => {
      memory.set(key, value);
    },
  };
  writeDismissedIds('preview:rome', ['rome-morning-1'], storage);
  assert.deepEqual(readDismissedIds('preview:rome', storage), ['rome-morning-1']);
  assert.deepEqual(readDismissedIds('preview:tokyo', storage), []);
});

test('official widget URLs keep Whisk partner IDs and hide Airalo when unset', () => {
  const gyg = buildGygActivitiesWidgetUrl('Colosseum Rome', DEFAULT_GETYOURGUIDE_PARTNER_ID);
  assert.match(gyg, /^https:\/\/widget\.getyourguide\.com\/default\/activities\.frame\?/);
  assert.match(gyg, /partner_id=0QQALRV/);
  assert.equal(buildViatorPartnerWidgetUrl('Colosseum', DEFAULT_VIATOR_PID, ''), null);
  assert.match(
    buildViatorPartnerWidgetUrl('Colosseum', DEFAULT_VIATOR_PID, 'W-d221060c-7906-45a8-891a-f3c2bf6f5146') || '',
    /P00341775/
  );
  assert.match(buildSafetyWingEmbedUrl('26670879'), /safetywing\.com\/nomad-insurance/);
  assert.match(buildSafetyWingEmbedUrl('26670879'), /referenceID=26670879/);
  assert.equal(airaloBookingVisible(''), false);
  assert.deepEqual(partnersForKind('esim', defaultBookingWidgetConfig()), []);
  assert.deepEqual(partnersForKind('tour', defaultBookingWidgetConfig()), ['getyourguide', 'viator']);
});

test('partner embed plans never invent prices and keep checkout labeled', () => {
  const item = detectBookableItem({
    id: 'rome-1',
    name: 'Colosseum',
    timeBlock: '8:30 AM',
    detail: 'timed ticket tour',
    destination: 'Rome, Italy',
  });
  assert.ok(item);
  const gyg = planPartnerEmbed('getyourguide', item!, defaultBookingWidgetConfig());
  assert.equal(gyg.mode, 'partial');
  assert.match(gyg.iframeSrc || '', /widget\.getyourguide\.com/);
  assert.match(gyg.checkoutLabel, /GetYourGuide/);
  assert.equal(/\€|\$\d/.test(gyg.note), false);
  const stay = planPartnerEmbed(
    'stay22',
    { ...item!, kind: 'stay', lat: 41.89, lng: 12.49 },
    defaultBookingWidgetConfig()
  );
  assert.equal(stay.mode, 'full');
  assert.match(stay.iframeSrc || '', /stay22\.com\/embed\/gm/);
  assert.match(stay.iframeSrc || '', /aid=whisk/);
});

test('checkout overlay records one outbound partner click', () => {
  assert.equal(OUTBOUND_CHECKOUT_FUNNEL_EVENT, 'partner_click');
  const host = fs.readFileSync(path.join(process.cwd(), 'src/components/BookingExperienceHost.tsx'), 'utf8');
  const analytics = fs.readFileSync(path.join(process.cwd(), 'src/lib/bookingAnalytics.ts'), 'utf8');
  const server = fs.readFileSync(path.join(process.cwd(), 'server.ts'), 'utf8');
  assert.match(host, /trackOutboundPartnerCheckout\(/);
  assert.equal(host.includes('trackAffiliateClick'), false);
  assert.equal((host.match(/trackOutboundPartnerCheckout\(/g) || []).length, 1);
  assert.match(analytics, /trackBookingEvent\(OUTBOUND_CHECKOUT_FUNNEL_EVENT/);
  assert.equal(analytics.includes("event: 'affiliate_click'"), false);
  assert.match(server, /if \(event === 'affiliate_click' \|\| event === 'partner_click'\)/);
  assert.match(server, /recordAffiliateClick\(provider, destination\);/);
});

test('Airalo referral IDs and HTTPS redirects resolve to a safe checkout URL', () => {
  const item = detectBookableItem({
    id: 'esim-1',
    name: 'Airport eSIM',
    timeBlock: 'before landing',
    detail: 'Airalo data',
    destination: 'Rome, Italy',
  });
  assert.ok(item);

  assert.equal(resolveAiraloCheckoutUrl('whiskref'), 'https://www.airalo.com/?ref=whiskref');
  assert.equal(airaloBookingVisible('whiskref'), true);
  const referralConfig = { ...defaultBookingWidgetConfig(), airaloAffiliateUrl: 'whiskref' };
  assert.deepEqual(partnersForKind('esim', referralConfig), ['airalo']);
  const referralPlan = planPartnerEmbed('airalo', item!, referralConfig);
  assert.equal(referralPlan.checkoutUrl, 'https://www.airalo.com/?ref=whiskref');
  assert.equal(isSafeCheckoutUrl(referralPlan.checkoutUrl, 'airalo', referralConfig), true);
  assert.equal(isSafePartnerHttpsUrl(referralPlan.checkoutUrl), true);

  const redirect = 'https://airalo.tp.st/whisk-esim';
  assert.equal(resolveAiraloCheckoutUrl(redirect), redirect);
  const redirectConfig = { ...defaultBookingWidgetConfig(), airaloAffiliateUrl: redirect };
  const redirectPlan = planPartnerEmbed('airalo', item!, redirectConfig);
  assert.equal(redirectPlan.checkoutUrl, redirect);
  assert.equal(isSafePartnerHttpsUrl(redirect), false);
  assert.equal(isSafeCheckoutUrl(redirectPlan.checkoutUrl, 'airalo', redirectConfig), true);
  assert.equal(isSafeCheckoutUrl('https://evil.example/phish', 'airalo', redirectConfig), false);
  assert.equal(isSafeCheckoutUrl('http://www.airalo.com/?ref=whiskref', 'airalo', referralConfig), false);

  const httpsAiralo = 'https://www.airalo.com/?ref=whisk';
  assert.equal(resolveAiraloCheckoutUrl(httpsAiralo), httpsAiralo);
  assert.equal(resolveAiraloCheckoutUrl('http://evil.example/phish'), '');
  assert.equal(resolveAiraloCheckoutUrl(''), '');
});

test('eSIM booking controls stay hidden when no Airalo partner is configured', () => {
  const item = detectBookableItem({
    id: 'esim-1',
    name: 'Airport eSIM',
    detail: 'travel sim',
    destination: 'Tokyo, Japan',
  });
  assert.ok(item);
  assert.equal(itemHasConfiguredPartner(item, defaultBookingWidgetConfig()), false);
  assert.equal(
    itemHasConfiguredPartner(item, { ...defaultBookingWidgetConfig(), airaloAffiliateUrl: 'whiskref' }),
    true
  );
  const stop = fs.readFileSync(path.join(process.cwd(), 'src/components/BookableStop.tsx'), 'utf8');
  const context = fs.readFileSync(path.join(process.cwd(), 'src/context/BookingExperienceContext.tsx'), 'utf8');
  assert.match(stop, /itemHasConfiguredPartner\(item, booking\.config\)/);
  assert.match(stop, /if \(!item \|\| !canBook\)/);
  assert.match(context, /if \(!itemHasConfiguredPartner\(item, configRef\.current\)\) return;/);
});

test('leaving the last bookable surface clears booking holders', () => {
  let holders = emptyBookingTripHolders();
  holders = registerBookingTripHolder(holders);
  holders = registerBookingTripHolder(holders);
  holders = releaseBookingTripHolder(holders);
  let flushed = flushBookingTripHolders(holders);
  assert.equal(flushed.shouldClear, false);
  holders = releaseBookingTripHolder(flushed.state);
  flushed = flushBookingTripHolders(holders);
  assert.equal(flushed.shouldClear, true);

  holders = registerBookingTripHolder(emptyBookingTripHolders());
  holders = releaseBookingTripHolder(holders);
  holders = registerBookingTripHolder(holders);
  flushed = flushBookingTripHolders(holders);
  assert.equal(flushed.shouldClear, false);

  const context = fs.readFileSync(path.join(process.cwd(), 'src/context/BookingExperienceContext.tsx'), 'utf8');
  assert.match(context, /releaseTrip\?\.\(\)/);
  assert.match(context, /clearBookingSurface/);
  assert.match(context, /setTripState\(DEFAULT_TRIP\)/);
});

test('blocked localStorage property access falls back to memory and never throws', () => {
  const blockedWindow = {
    get localStorage(): Pick<Storage, 'getItem' | 'setItem'> {
      throw new DOMException('The operation is insecure.', 'SecurityError');
    },
  };
  assert.doesNotThrow(() => getSafeBookingStorage(blockedWindow));
  const storage = getSafeBookingStorage(blockedWindow);
  assert.equal(storage, memoryBookingStorage);
  writeDismissedIds('preview:rome', ['rome-esim-1'], storage);
  assert.deepEqual(readDismissedIds('preview:rome', storage), ['rome-esim-1']);

  const throwingStorage = {
    getItem: () => {
      throw new DOMException('The operation is insecure.', 'SecurityError');
    },
    setItem: () => {
      throw new DOMException('The operation is insecure.', 'SecurityError');
    },
  };
  assert.equal(getSafeBookingStorage({ localStorage: throwingStorage }), memoryBookingStorage);

  const context = fs.readFileSync(path.join(process.cwd(), 'src/context/BookingExperienceContext.tsx'), 'utf8');
  assert.match(context, /getSafeBookingStorage\(\)/);
  assert.equal(context.includes('window.localStorage'), false);
});

test('booking stays gated until a generated itinerary is on screen', () => {
  const context = fs.readFileSync(path.join(process.cwd(), 'src/context/BookingExperienceContext.tsx'), 'utf8');
  const stop = fs.readFileSync(path.join(process.cwd(), 'src/components/BookableStop.tsx'), 'utf8');
  const host = fs.readFileSync(path.join(process.cwd(), 'src/components/BookingExperienceHost.tsx'), 'utf8');
  const app = fs.readFileSync(path.join(process.cwd(), 'App.tsx'), 'utf8');
  const sample = fs.readFileSync(path.join(process.cwd(), 'src/components/SamplePreviewPage.tsx'), 'utf8');
  const home = fs.readFileSync(path.join(process.cwd(), 'src/components/HomepageSampleCard.tsx'), 'utf8');
  assert.match(context, /bookingEnabled/);
  assert.match(context, /if \(!bookingEnabled\) return;/);
  assert.match(stop, /booking.bookingEnabled/);
  assert.match(host, /if \(!bookingEnabled\)/);
  assert.match(host, /whisk-booking-drawer/);
  assert.match(app, /setBookingEnabled\?\.\(enabled\)/);
  assert.match(app, /\[setBookingEnabled, itinerary\?\.destination, isPreviewRoute, isShareRoute, viewingData, guideSlugFromRoute\]/);
  assert.doesNotMatch(app, /\[bookingExperience, itinerary\?\.destination/);
  assert.match(host, /NativeDialog/);
  assert.match(host, /className="whisk-booking-sheet"/);
  assert.doesNotMatch(sample, /BookableStop|Stay22HotelMap|TripEssentials|ActivityBookingLinks|useBookingTrip/);
  assert.doesNotMatch(home, /BookableStop|useBookingTrip/);
});

test('Crashlytics breadcrumbs still capture all events', () => {
  const firebase = fs.readFileSync(path.join(process.cwd(), 'src/firebase.ts'), 'utf8');
  assert.match(firebase, /breadcrumbs\(\{ capture: allCrashlyticsBreadcrumbs\(\) \}\)/);
});
