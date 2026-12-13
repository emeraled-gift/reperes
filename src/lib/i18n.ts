import fr from '../i18n/fr.json';
import en from '../i18n/en.json';
import { UNKNOWN } from './constants';

export type Lang = 'fr' | 'en';
export type Dictionary = typeof fr;

const dictionaries = { fr, en } as unknown as Record<Lang, Dictionary>;

export function dict(lang: Lang): Dictionary {
  return dictionaries[lang];
}

function resolve(source: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((value, key) => {
    if (value && typeof value === 'object' && key in (value as Record<string, unknown>)) {
      return (value as Record<string, unknown>)[key];
    }
    return undefined;
  }, source);
}

/** Returns a string or throws at build time. A silent fallback hides typos. */
export function t(lang: Lang, path: string): string {
  const value = resolve(dict(lang), path);
  if (typeof value !== 'string') {
    throw new Error(`Missing i18n string: ${lang}.${path}`);
  }
  return value;
}

export function tf(
  lang: Lang,
  path: string,
  values: Record<string, string | number>,
): string {
  let text = t(lang, path);
  for (const [key, value] of Object.entries(values)) {
    text = text.split(`{${key}}`).join(String(value));
  }
  return text;
}

export function locale(lang: Lang): 'fr-CA' | 'en-CA' {
  return lang === 'fr' ? 'fr-CA' : 'en-CA';
}

export function otherLang(lang: Lang): Lang {
  return lang === 'fr' ? 'en' : 'fr';
}

/** Every internal route is a directory so static hosting and offline agree. */
export function pathFor(lang: Lang, route = ''): string {
  const clean = route.replace(/^\/+|\/+$/g, '');
  if (!clean) return lang === 'fr' ? '/' : '/en/';
  return lang === 'fr' ? `/${clean}/` : `/en/${clean}/`;
}

export function alternatePath(lang: Lang, route = ''): string {
  return pathFor(otherLang(lang), route);
}

export function pageTitle(title: string, lang: Lang): string {
  return `${title} — ${t(lang, 'meta.siteName')}`;
}

export function categoryLabel(lang: Lang, category: string): string {
  const value = resolve(dict(lang), `ressources.categories.${category}`);
  return typeof value === 'string' ? value : category;
}

const LANGUAGE_NAMES: Record<string, { fr: string; en: string }> = {
  fr: { fr: 'Français', en: 'French' },
  en: { fr: 'Anglais', en: 'English' },
  es: { fr: 'Espagnol', en: 'Spanish' },
  ar: { fr: 'Arabe', en: 'Arabic' },
  zh: { fr: 'Chinois', en: 'Chinese' },
  vi: { fr: 'Vietnamien', en: 'Vietnamese' },
  ht: { fr: 'Créole haïtien', en: 'Haitian Creole' },
};

export function languageName(lang: Lang, code: string): string {
  const known = LANGUAGE_NAMES[code.toLowerCase()];
  return known ? known[lang] : code.toUpperCase();
}

const MONDAY_UTC = Date.UTC(2024, 0, 1, 12, 0, 0);

export function weekdayNames(lang: Lang, days: number[]): string {
  const formatter = new Intl.DateTimeFormat(locale(lang), {
    weekday: 'long',
    timeZone: 'UTC',
  });
  return days
    .slice()
    .sort((a, b) => a - b)
    .map((day) => formatter.format(new Date(MONDAY_UTC + (day - 1) * 86_400_000)))
    .join(', ');
}

export function formatDate(lang: Lang, isoDate: string): string {
  if (!isoDate || isoDate.includes(UNKNOWN)) return UNKNOWN;
  const parsed = new Date(`${isoDate}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return UNKNOWN;
  return new Intl.DateTimeFormat(locale(lang), {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(parsed);
}
