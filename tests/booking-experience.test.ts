import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyBookableKind,
  detectBookableItem,
  toastAnnouncement,
} from '../src/lib/bookableItems.ts';
import {
  clearActiveToast,
  dismissToastItem,
  emptyToastQueue,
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
  partnersForKind,
  planPartnerEmbed,
} from '../src/lib/bookingWidgets.ts';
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
