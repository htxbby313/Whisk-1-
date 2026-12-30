export interface Day1ShareStop {
  time: string;
  location: string;
  description: string;
}

export interface Day1ShareSnapshot {
  id: string;
  destination: string;
  title: string;
  tripLength: string;
  stops: Day1ShareStop[];
  createdAt: string;
}

const MAX_STOPS = 8;

function clean(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, max);
}

export function sanitizeDay1ShareInput(body: unknown): Omit<Day1ShareSnapshot, 'id' | 'createdAt'> | null {
  const payload = body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
  const destination = clean(payload.destination, 120);
  const title = clean(payload.title, 160) || (destination ? `Day 1 in ${destination.split(',')[0]}` : '');
  const tripLength = clean(payload.tripLength, 40) || 'Day 1';
  const rawStops = Array.isArray(payload.stops) ? payload.stops : [];
  const stops = rawStops
    .map((stop) => {
      const row = stop && typeof stop === 'object' ? (stop as Record<string, unknown>) : {};
      return {
        time: clean(row.time, 40),
        location: clean(row.location, 120),
        description: clean(row.description, 280),
      };
    })
    .filter((stop) => stop.location)
    .slice(0, MAX_STOPS);

  if (!destination || stops.length === 0) return null;
  return { destination, title, tripLength, stops };
}

export function isSafeShareId(value: string): boolean {
  return /^[a-zA-Z0-9_-]{8,64}$/.test(value);
}
