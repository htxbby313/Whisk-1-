import test from 'node:test';
import assert from 'node:assert/strict';
import type { DayPlan, TripItinerary } from '../types.ts';
import {
  addActivityToDay,
  buildCustomActivity,
  moveActivityInDay,
  removeActivityFromDay,
  replaceActivityInDay,
  updateActivityInDay,
} from '../src/lib/itineraryEdits.ts';
import {
  buildIcsFilename,
  buildItineraryIcs,
  escapeIcsText,
  parseActivityTimeSlot,
} from '../src/lib/icsExport.ts';

function sampleDays(): DayPlan[] {
  return [
    {
      dayNumber: 1,
      date: '2027-05-10',
      theme: 'Old Town & Riverfront',
      activities: [
        { time: '9:00 AM', location: 'Morning Bakery', description: 'Flaky pastries and espresso.' },
        { time: '11:00 AM', location: 'City Museum', description: 'Local history galleries.', neighborhood: 'Historic Core' },
        { time: '1:30 PM', location: 'Riverside Market', description: 'Seasonal lunch stalls.' },
      ],
    },
    {
      dayNumber: 2,
      date: '2027-05-11',
      theme: 'Gardens & Galleries',
      activities: [
        { time: '10:00 AM', location: 'Botanical Gardens', description: 'Morning walk.' },
      ],
    },
  ];
}

test('moveActivityInDay reorders stops immutably within the target day', () => {
  const days = sampleDays();
  const moved = moveActivityInDay(days, 1, 2, 0);
  assert.deepEqual(
    moved[0].activities.map((a) => a.location),
    ['Riverside Market', 'Morning Bakery', 'City Museum']
  );
  // Original array and sibling day stay untouched
  assert.equal(days[0].activities[0].location, 'Morning Bakery');
  assert.equal(moved[1].activities[0].location, 'Botanical Gardens');
  // Invalid bounds return same reference
  assert.equal(moveActivityInDay(days, 1, 0, 9), days);
  assert.equal(moveActivityInDay(days, 1, 1, 1), days);
});

test('removeActivityFromDay removes only the requested stop', () => {
  const days = sampleDays();
  const next = removeActivityFromDay(days, 1, 1);
  assert.deepEqual(
    next[0].activities.map((a) => a.location),
    ['Morning Bakery', 'Riverside Market']
  );
  assert.equal(next[1].activities.length, 1);
});

test('addActivityToDay appends custom stops cleanly', () => {
  const days = sampleDays();
  const custom = buildCustomActivity({
    time: '4:00 PM',
    location: 'Harbour Lookout',
    neighborhood: 'Waterfront',
  });
  const next = addActivityToDay(days, 1, custom);
  assert.equal(next[0].activities.length, 4);
  assert.equal(next[0].activities[3].location, 'Harbour Lookout');
  assert.equal(next[0].activities[3].time, '4:00 PM');
  assert.equal(next[0].activities[3].neighborhood, 'Waterfront');
});

test('replaceActivityInDay swaps a single stop without mutating others', () => {
  const days = sampleDays();
  const next = replaceActivityInDay(days, 1, 1, {
    time: '11:00 AM',
    location: 'Covered Arcade Bookshop',
    description: 'Independent bookstore and reading room.',
  });
  assert.equal(next[0].activities[1].location, 'Covered Arcade Bookshop');
  assert.equal(days[0].activities[1].location, 'City Museum');
});

test('updateActivityInDay clears stale coordinates when location name changes', () => {
  const days = sampleDays();
  days[0].activities[0] = {
    ...days[0].activities[0],
    latitude: 48.8566,
    longitude: 2.3522,
    placeId: 'abc123',
    mapsUri: 'https://maps.google.com/?q=bakery',
  };
  const editedDesc = updateActivityInDay(days, 1, 0, { description: 'Updated note' });
  assert.equal(editedDesc[0].activities[0].latitude, 48.8566);

  const renamed = updateActivityInDay(days, 1, 0, { location: 'New Corner Cafe' });
  assert.equal(renamed[0].activities[0].location, 'New Corner Cafe');
  assert.equal(renamed[0].activities[0].latitude, undefined);
  assert.equal(renamed[0].activities[0].placeId, undefined);
});

test('parseActivityTimeSlot handles clock times, ranges, and dayparts', () => {
  assert.deepEqual(parseActivityTimeSlot('9:30 AM', 0), { startMinutes: 570, endMinutes: 660 });
  assert.deepEqual(parseActivityTimeSlot('1:30 - 3:00 PM', 0), { startMinutes: 810, endMinutes: 900 });
  assert.deepEqual(parseActivityTimeSlot('14:15', 0), { startMinutes: 855, endMinutes: 945 });
  assert.deepEqual(parseActivityTimeSlot('Sunset', 0), { startMinutes: 1050, endMinutes: 1140 });
});

test('escapeIcsText escapes RFC 5545 reserved characters', () => {
  assert.equal(escapeIcsText('Cafe, Bar; One\\Two\nLine 2'), 'Cafe\\, Bar\\; One\\\\Two\\nLine 2');
});

test('buildItineraryIcs generates valid VCALENDAR and respects visibleDayCount', () => {
  const itinerary: TripItinerary = {
    id: 'trip_paris_1',
    title: 'Two Days in Paris',
    destination: 'Paris, France',
    startDate: '2027-05-10',
    endDate: '2027-05-11',
    duration: '2 days',
    summary: 'Walkable riverfront loop',
    days: sampleDays(),
    recommendations: [],
    createdAt: '2027-01-01T00:00:00.000Z',
  };

  const fullIcs = buildItineraryIcs(itinerary, { now: new Date('2027-01-01T12:00:00Z') });
  assert.match(fullIcs, /^BEGIN:VCALENDAR\r\n/);
  assert.match(fullIcs, /VERSION:2\.0\r\n/);
  assert.match(fullIcs, /DTSTAMP:20270101T120000Z\r\n/);
  assert.match(fullIcs, /DTSTART:20270510T090000\r\n/);
  assert.match(fullIcs, /DTEND:20270510T103000\r\n/);
  assert.match(fullIcs, /SUMMARY:Botanical Gardens\r\n/);
  assert.equal((fullIcs.match(/BEGIN:VEVENT/g) || []).length, 4);

  const previewIcs = buildItineraryIcs(itinerary, {
    visibleDayCount: 1,
    now: new Date('2027-01-01T12:00:00Z'),
  });
  assert.equal((previewIcs.match(/BEGIN:VEVENT/g) || []).length, 3);
  assert.equal(previewIcs.includes('Botanical Gardens'), false);
  assert.equal(buildIcsFilename(itinerary), 'whisk-paris-france.ics');
});
