export function buildStopId(dayNumber: number, dayOrder: number, location: string): string {
  return `d${dayNumber}-a${dayOrder}-${location}`;
}
