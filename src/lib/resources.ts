import { isUnknown } from './content';
import { UNKNOWN } from './constants';
import type { Hours } from './hours';
import { languageName, t, tf, weekdayNames } from './i18n';
import type { Lang } from './i18n';

export function hoursLabel(
  lang: Lang,
  hours: Hours,
): { days: string; time: string | null } {
  if (hours.h24) {
    return { days: t(lang, 'ressources.everyDay'), time: t(lang, 'ressources.h24') };
  }
  if (!hours.days.length || isUnknown(hours.from) || isUnknown(hours.to)) {
    return { days: UNKNOWN, time: null };
  }
  const days =
    hours.days.length === 7
      ? t(lang, 'ressources.everyDay')
      : weekdayNames(lang, hours.days);
  return {
    days,
    time: tf(lang, 'ressources.hoursFormat', { from: hours.from, to: hours.to }),
  };
}

export function telHref(phone: string): string | null {
  if (isUnknown(phone)) return null;
  const cleaned = phone.replace(/[\s().-]/g, '');
  if (!/^\+?\d{3,}$/.test(cleaned)) return null;
  return `tel:${cleaned}`;
}

export function safeWebsite(url: string): string | null {
  if (isUnknown(url)) return null;
  return /^https?:\/\//.test(url) ? url : null;
}

export function costLabel(lang: Lang, cost: string): string {
  if (isUnknown(cost)) return UNKNOWN;
  if (cost === 'gratuit' || cost === 'payant') {
    return t(lang, `ressources.cost.${cost}`);
  }
  return cost;
}

export function languagesLabel(lang: Lang, languages: string[]): string {
  return languages
    .map((code) => (isUnknown(code) ? UNKNOWN : languageName(lang, code)))
    .join(', ');
}

export function verifiedLabel(lang: Lang, value: string, verifiedBy?: string): string {
  if (isUnknown(value)) return UNKNOWN;
  const parsed = new Date(`${value}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return UNKNOWN;
  const date = new Intl.DateTimeFormat(lang === 'fr' ? 'fr-CA' : 'en-CA', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(parsed);
  if (verifiedBy === 'appel') {
    return tf(lang, 'ressources.verifiedByCall', { date });
  }
  if (verifiedBy === 'source-officielle') {
    return tf(lang, 'ressources.verifiedBySource', { date });
  }
  return date;
}

export function timeRange(lang: Lang, from: string, to: string): string {
  if (isUnknown(from) || isUnknown(to)) return UNKNOWN;
  return tf(lang, 'groupe.timeFormat', { from, to });
}

export function groupDateLabel(lang: Lang, date: string): string {
  if (isUnknown(date)) return UNKNOWN;
  const parsed = new Date(`${date}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return UNKNOWN;
  return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-CA' : 'en-CA', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(parsed);
}
