import type { TripItinerary } from '../../types.ts';

export interface IcsExportOptions {
  /** Number of days unlocked/visible to include (defaults to all days). */
  visibleDayCount?: number;
  /** Fallback YYYY-MM-DD start date if the itinerary has no dates set. */
  fallbackStartDate?: string;
  /** Timestamp used for DTSTAMP (defaults to current UTC time). */
  now?: Date;
}

interface ParsedTimeSlot {
  startMinutes: number;
  endMinutes: number;
}

/**
 * Escape text according to RFC 5545 Section 3.3.11.
 */
export function escapeIcsText(value: string): string {
  return String(value || '')
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

/**
 * Fold content lines to 75 octets per RFC 5545 Section 3.1.
 */
function foldIcsLine(line: string): string {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) return line;

  const chunks: string[] = [];
  let current = '';
  let currentBytes = 0;

  for (const ch of line) {
    const chBytes = encoder.encode(ch).length;
    const limit = chunks.length === 0 ? 75 : 74;
    if (currentBytes + chBytes > limit && current.length > 0) {
      chunks.push(current);
      current = ch;
      currentBytes = chBytes;
    } else {
      current += ch;
      currentBytes += chBytes;
    }
  }
  if (current.length > 0) chunks.push(current);
  return chunks.join('\r\n ');
}

function parseSingleClockTime(raw: string, fallbackMeridiem?: 'am' | 'pm'): number | null {
  const match = raw.trim().toLowerCase().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/);
  if (!match) return null;

  let hours = Number(match[1]);
  const minutes = Number(match[2] || 0);
  const meridiem = (match[3] as 'am' | 'pm' | undefined) || fallbackMeridiem;

  if (Number.isNaN(hours) || Number.isNaN(minutes) || minutes < 0 || minutes > 59) return null;

  if (meridiem) {
    if (hours < 1 || hours > 12) return null;
    if (meridiem === 'pm' && hours !== 12) hours += 12;
    if (meridiem === 'am' && hours === 12) hours = 0;
  } else if (hours < 0 || hours > 23) {
    return null;
  }

  return hours * 60 + minutes;
}

/**
 * Parse human-readable itinerary time strings like "9:00 AM", "1:30 PM - 3:00 PM",
 * "14:00", or "Morning" into start/end minutes since midnight.
 */
export function parseActivityTimeSlot(timeStr: string | undefined, stopIndex: number): ParsedTimeSlot {
  const cleaned = String(timeStr || '').trim();
  const defaultStart = Math.min(20 * 60, 9 * 60 + stopIndex * 120);

  if (!cleaned) {
    return { startMinutes: defaultStart, endMinutes: defaultStart + 90 };
  }

  const rangeMatch = cleaned.match(/^(.+?)\s*(?:-|–|\u2014|\bto\b)\s*(.+)$/i);
  if (rangeMatch) {
    const endMeridiemMatch = rangeMatch[2].toLowerCase().match(/\b(am|pm)\b/);
    const startMeridiemMatch = rangeMatch[1].toLowerCase().match(/\b(am|pm)\b/);
    const start = parseSingleClockTime(
      rangeMatch[1],
      (startMeridiemMatch?.[1] || endMeridiemMatch?.[1]) as 'am' | 'pm' | undefined
    );
    const end = parseSingleClockTime(
      rangeMatch[2],
      (endMeridiemMatch?.[1] || startMeridiemMatch?.[1]) as 'am' | 'pm' | undefined
    );
    if (start !== null && end !== null && end > start) {
      return { startMinutes: start, endMinutes: end };
    }
    if (start !== null) {
      return { startMinutes: start, endMinutes: Math.min(23 * 60 + 59, start + 90) };
    }
  }

  const single = parseSingleClockTime(cleaned);
  if (single !== null) {
    return { startMinutes: single, endMinutes: Math.min(23 * 60 + 59, single + 90) };
  }

  const lower = cleaned.toLowerCase();
  if (lower.includes('early')) return { startMinutes: 8 * 60, endMinutes: 9 * 60 + 30 };
  if (lower.includes('morning') || lower.includes('breakfast')) return { startMinutes: 9 * 60, endMinutes: 10 * 60 + 30 };
  if (lower.includes('brunch') || lower.includes('late morning')) return { startMinutes: 10 * 60 + 30, endMinutes: 12 * 60 };
  if (lower.includes('lunch') || lower.includes('midday') || lower.includes('noon')) return { startMinutes: 12 * 60 + 30, endMinutes: 14 * 60 };
  if (lower.includes('afternoon')) return { startMinutes: 14 * 60, endMinutes: 16 * 60 };
  if (lower.includes('sunset') || lower.includes('golden')) return { startMinutes: 17 * 60 + 30, endMinutes: 19 * 60 };
  if (lower.includes('dinner')) return { startMinutes: 19 * 60, endMinutes: 21 * 60 };
  if (lower.includes('evening') || lower.includes('night')) return { startMinutes: 19 * 60 + 30, endMinutes: 21 * 60 + 30 };

  return { startMinutes: defaultStart, endMinutes: Math.min(23 * 60 + 59, defaultStart + 90) };
}

function parseIsoDateParts(dateStr?: string): { year: number; month: number; day: number } | null {
  if (!dateStr) return null;
  const match = dateStr.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { year, month, day };
}

function addDays(base: { year: number; month: number; day: number }, offset: number) {
  const dt = new Date(Date.UTC(base.year, base.month - 1, base.day + offset));
  return {
    year: dt.getUTCFullYear(),
    month: dt.getUTCMonth() + 1,
    day: dt.getUTCDate(),
  };
}

function pad2(n: number): string {
  return String(Math.floor(n)).padStart(2, '0');
}

function formatFloatingDateTime(date: { year: number; month: number; day: number }, minutes: number): string {
  const safeMinutes = Math.max(0, Math.min(23 * 60 + 59, Math.floor(minutes)));
  const hh = Math.floor(safeMinutes / 60);
  const mm = safeMinutes % 60;
  return `${date.year}${pad2(date.month)}${pad2(date.day)}T${pad2(hh)}${pad2(mm)}00`;
}

function formatUtcStamp(date: Date): string {
  return (
    `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(date.getUTCDate())}` +
    `T${pad2(date.getUTCHours())}${pad2(date.getUTCMinutes())}${pad2(date.getUTCSeconds())}Z`
  );
}

function sanitizeUidPart(value: string): string {
  return String(value || 'trip')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'trip';
}

/**
 * Generate an RFC 5545 .ics calendar string compatible with Apple Calendar,
 * Google Calendar, and Outlook. Uses floating local times so stops stay anchored
 * to the destination's wall-clock schedule instead of shifting with home timezone.
 */
export function buildItineraryIcs(
  itinerary: TripItinerary,
  options: IcsExportOptions = {}
): string {
  const now = options.now || new Date();
  const dtStamp = formatUtcStamp(now);
  const allDays = itinerary.days || [];
  const days =
    typeof options.visibleDayCount === 'number'
      ? allDays.slice(0, Math.max(0, options.visibleDayCount))
      : allDays;

  const baseDate =
    parseIsoDateParts(itinerary.startDate) ||
    parseIsoDateParts(options.fallbackStartDate) ||
    {
      year: now.getUTCFullYear(),
      month: now.getUTCMonth() + 1,
      day: now.getUTCDate(),
    };

  const tripUidBase = sanitizeUidPart(itinerary.id || itinerary.title || itinerary.destination);
  const calName = `${itinerary.title || itinerary.destination} | Whisk`;

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Whisk//Travel Itinerary//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(calName)}`,
  ];

  days.forEach((day, dIdx) => {
    const dayDate =
      parseIsoDateParts(day.date) || addDays(baseDate, Math.max(0, (day.dayNumber || dIdx + 1) - 1));

    (day.activities || []).forEach((activity, aIdx) => {
      const slot = parseActivityTimeSlot(activity.time, aIdx);
      const locationText = activity.formattedAddress
        ? `${activity.location}, ${activity.formattedAddress}`
        : `${activity.location}, ${itinerary.destination}`;

      const descriptionParts = [
        activity.description,
        activity.insiderTip ? `Tip: ${activity.insiderTip}` : '',
        activity.neighborhood ? `Neighborhood: ${activity.neighborhood}` : '',
        activity.walkTime ? `Transit: ${activity.walkTime}` : '',
        `Day ${day.dayNumber}: ${day.theme}`,
        'Planned with Whisk (https://whisk.travel). Verify live hours before visiting.',
      ].filter(Boolean);

      lines.push('BEGIN:VEVENT');
      lines.push(`UID:${tripUidBase}-d${day.dayNumber}-s${aIdx}@whisk.travel`);
      lines.push(`DTSTAMP:${dtStamp}`);
      lines.push(`DTSTART:${formatFloatingDateTime(dayDate, slot.startMinutes)}`);
      lines.push(`DTEND:${formatFloatingDateTime(dayDate, slot.endMinutes)}`);
      lines.push(`SUMMARY:${escapeIcsText(activity.location)}`);
      lines.push(`LOCATION:${escapeIcsText(locationText)}`);
      lines.push(`DESCRIPTION:${escapeIcsText(descriptionParts.join('\n'))}`);
      lines.push('END:VEVENT');
    });
  });

  lines.push('END:VCALENDAR');
  return lines.map(foldIcsLine).join('\r\n') + '\r\n';
}

export function buildIcsFilename(itinerary: TripItinerary): string {
  const slug = sanitizeUidPart(itinerary.destination || itinerary.title || 'itinerary');
  return `whisk-${slug}.ics`;
}

export function downloadItineraryIcs(
  itinerary: TripItinerary,
  options: IcsExportOptions = {}
): void {
  const content = buildItineraryIcs(itinerary, options);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = buildIcsFilename(itinerary);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
