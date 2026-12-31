/**
 * Detects itinerary blocks a traveler can book without leaving the plan.
 * Dining-only stops stay off this list so lunch and dinner do not nag.
 */

import { isTicketedActivityQuery } from '../utils/affiliates.ts';
import { inferStay22ActivityKind } from '../utils/stay22.ts';

export type BookableKind = 'tour' | 'ticket' | 'experience' | 'stay' | 'insurance' | 'esim';

export interface BookableItem {
  id: string;
  kind: BookableKind;
  name: string;
  timeBlock: string;
  reason: string;
  query: string;
  destination: string;
  lat?: number | null;
  lng?: number | null;
  address?: string;
  checkin?: string;
  checkout?: string;
}

export interface BookableDetectInput {
  id: string;
  name: string;
  timeBlock?: string;
  detail?: string;
  destination: string;
  ticketSlots?: string[];
  lat?: number | null;
  lng?: number | null;
  address?: string;
  checkin?: string;
  checkout?: string;
}

const INSURANCE_RE =
  /\b(travel insurance|travel medical|nomad insurance|safetywing|trip insurance)\b/i;
const ESIM_RE = /\b(esim|e-sim|airalo|mobile data plan|travel sim)\b/i;
const TOUR_RE = /\b(tour|tours|guided|skip-the-line|walking tour|day trip)\b/i;
const EXPERIENCE_RE =
  /\b(experience|workshop|class|cruise|show|concert|cooking class|food tour)\b/i;
const STAY_RE =
  /\b(hotel|resort|ryokan|check-in|check in|boutique stay|hostel|accommodation|riad)\b/i;

export function bookingReasonForKind(kind: BookableKind): string {
  switch (kind) {
    case 'ticket':
      return 'this block needs a timed ticket';
    case 'tour':
      return 'this stop is easier with a booked tour';
    case 'experience':
      return 'this experience is better reserved ahead';
    case 'stay':
      return 'lock in a room near this stop';
    case 'insurance':
      return 'cover the trip before you fly';
    case 'esim':
      return 'get data before you land';
    default:
      return 'book this without leaving your plan';
  }
}

export function classifyBookableKind(input: {
  name: string;
  detail?: string;
  ticketSlots?: string[];
}): BookableKind | null {
  const text = `${input.name || ''} ${input.detail || ''}`.trim();
  if (!text && !(input.ticketSlots && input.ticketSlots.length > 0)) return null;
  if (INSURANCE_RE.test(text)) return 'insurance';
  if (ESIM_RE.test(text)) return 'esim';
  if (STAY_RE.test(text) || inferStay22ActivityKind(text) === 'hotel') return 'stay';
  if (input.ticketSlots && input.ticketSlots.length > 0) return 'ticket';
  if (TOUR_RE.test(text)) return 'tour';
  if (isTicketedActivityQuery(text)) return 'ticket';
  if (EXPERIENCE_RE.test(text)) return 'experience';
  if (inferStay22ActivityKind(text) === 'restaurant') return null;
  return null;
}

export function detectBookableItem(input: BookableDetectInput): BookableItem | null {
  const kind = classifyBookableKind(input);
  if (!kind) return null;
  const name = (input.name || '').trim();
  if (!name) return null;
  return {
    id: input.id,
    kind,
    name,
    timeBlock: (input.timeBlock || '').trim() || 'this block',
    reason: bookingReasonForKind(kind),
    query: `${name} ${input.destination || ''}`.trim(),
    destination: input.destination,
    lat: input.lat,
    lng: input.lng,
    address: input.address,
    checkin: input.checkin,
    checkout: input.checkout,
  };
}

export function toastAnnouncement(item: BookableItem): string {
  return `${item.name}, ${item.timeBlock}. ${item.reason}. Actions available.`;
}
