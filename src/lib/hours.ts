/** Pure opening-hours logic. Safe to import from a client script. */

export interface Hours {
  days: number[];
  from: string;
  to: string;
  /** Always open, with no midnight-spanning de/a pair. */
  h24?: boolean;
}

export function clockMinutes(value: string): number | null {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return null;
  const [hours, minutes] = value.split(':').map(Number);
  return hours * 60 + minutes;
}

/**
 * true = open, false = closed, null = hours unknown/unusable.
 * Handles services that close after midnight and uses the device clock.
 */
export function openState(hours: Hours, now = new Date()): boolean | null {
  if (hours.h24) return true;
  if (!hours.days.length) return null;
  const from = clockMinutes(hours.from);
  const to = clockMinutes(hours.to);
  if (from === null || to === null) return null;

  const day = now.getDay() || 7; // Sunday = 7, Monday = 1
  const minutes = now.getHours() * 60 + now.getMinutes();
  const previousDay = day === 1 ? 7 : day - 1;

  if (from <= to) {
    return hours.days.includes(day) && minutes >= from && minutes < to;
  }

  if (hours.days.includes(day) && minutes >= from) return true;
  if (minutes < to && hours.days.includes(previousDay)) return true;
  return false;
}
