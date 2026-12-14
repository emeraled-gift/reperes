/**
 * Build-time loader for the three YAML files a non-developer edits.
 *
 * The files are imported as raw strings through Vite, so editing them triggers
 * a dev reload and a fresh production build. Validation errors are written in
 * French because the person fixing them is usually a content editor.
 */
import { load } from 'js-yaml';
import { UNKNOWN } from './constants';
import type { Hours } from './hours';

export const CATEGORIES = [
  'urgence',
  'hebergement',
  'droits',
  'violence',
  'sante',
  'immigration',
  'alimentation',
] as const;

export type Category = (typeof CATEGORIES)[number];

export const VERIFIED_BY = ['appel', 'source-officielle'] as const;

export type VerifiedBy = (typeof VERIFIED_BY)[number];

export type Text = { fr: string; en: string };

export interface Resource {
  id: string;
  name: Text;
  category: Category;
  description: Text;
  phone: string;
  website: string;
  hours: Hours;
  languages: string[];
  cost: string;
  costSource?: string;
  neighbourhood: Text;
  verifiedOn: string;
  verifiedBy?: VerifiedBy;
  source?: string;
  notes?: Text;
}

export interface GroupDate {
  date: string;
  from: string;
  to: string;
}

export interface GroupInfo {
  title: Text;
  dates: GroupDate[];
  place: Text;
  accessibility: Text;
  cost: string;
  contact: string;
  notes?: Text;
}

export interface WorkshopPhase {
  minutes: number;
  title: Text;
  detail: Text;
}

export interface Workshop {
  title: Text;
  durationMinutes: number;
  objectives: Text[];
  materials: Text[];
  phases: WorkshopPhase[];
  notes: Text[];
}

type Raw = Record<string, unknown>;

const RAW_FILES = import.meta.glob('/src/content/*.yaml', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

function file(name: string): string {
  const key = `/src/content/${name}`;
  const value = RAW_FILES[key];
  if (typeof value !== 'string') {
    throw new Error(`Contenu introuvable : ${key}`);
  }
  return value;
}

function fail(name: string, path: string, message: string): never {
  throw new Error(`${name} — ${path} : ${message}`);
}

function isRecord(value: unknown): value is Raw {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readString(
  value: unknown,
  name: string,
  path: string,
  { optional = false }: { optional?: boolean } = {},
): string {
  if (value === undefined || value === null) {
    if (optional) return '';
    fail(name, path, 'ce champ est obligatoire.');
  }
  if (typeof value !== 'string') {
    fail(name, path, 'doit être un texte entre guillemets.');
  }
  return value.trim();
}

function readNumber(value: unknown, name: string, path: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    fail(name, path, 'doit être un nombre.');
  }
  return value;
}

function readStringArray(value: unknown, name: string, path: string): string[] {
  if (!Array.isArray(value)) {
    fail(name, path, 'doit être une liste.');
  }
  return value.map((item, index) => readString(item, name, `${path}[${index}]`));
}

function readRecord(value: unknown, name: string, path: string): Raw {
  if (!isRecord(value)) {
    fail(name, path, 'doit être un bloc avec des champs.');
  }
  return value;
}

function bilingual(fr: string, en: string | undefined): Text {
  return { fr, en: en && en.trim() ? en : fr };
}

function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T12:00:00`);
  return !Number.isNaN(parsed.getTime());
}

function isClockTime(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function validateResources(value: unknown): Resource[] {
  const name = 'ressources.yaml';
  if (!Array.isArray(value)) {
    fail(name, '(racine)', 'le fichier doit commencer par une liste de ressources.');
  }

  const seen = new Set<string>();
  return value.map((entry, index) => {
    const path = `[${index}]`;
    const raw = readRecord(entry, name, path);

    const id = readString(raw.id, name, `${path}.id`);
    if (!/^[a-z0-9-]+$/.test(id)) {
      fail(name, `${path}.id`, 'utilisez seulement des lettres minuscules, des chiffres et des tirets.');
    }
    if (seen.has(id)) {
      fail(name, `${path}.id`, `l’id « ${id} » est utilisé deux fois.`);
    }
    seen.add(id);

    const category = readString(raw.categorie, name, `${path}.categorie`);
    if (!(CATEGORIES as readonly string[]).includes(category)) {
      fail(
        name,
        `${path}.categorie`,
        `catégorie inconnue « ${category} ». Valeurs permises : ${CATEGORIES.join(', ')}.`,
      );
    }

    const hoursRaw = readRecord(raw.horaires, name, `${path}.horaires`);
    let h24 = false;
    if (hoursRaw.h24 !== undefined) {
      if (typeof hoursRaw.h24 !== 'boolean') {
        fail(name, `${path}.horaires.h24`, 'doit être true ou false.');
      }
      h24 = hoursRaw.h24;
    }

    let days: number[];
    let from: string;
    let to: string;

    if (h24) {
      // Always open: no midnight-spanning de/a pair is needed.
      days = [1, 2, 3, 4, 5, 6, 7];
      from = '';
      to = '';
    } else {
      if (!Array.isArray(hoursRaw.jours)) {
        fail(name, `${path}.horaires.jours`, 'doit être une liste de jours entre 1 et 7.');
      }
      days = hoursRaw.jours.map((day, dayIndex) => {
        if (typeof day !== 'number' || day < 1 || day > 7 || !Number.isInteger(day)) {
          fail(name, `${path}.horaires.jours[${dayIndex}]`, 'doit être un nombre de 1 (lundi) à 7 (dimanche).');
        }
        return day;
      });
      from = readString(hoursRaw.de, name, `${path}.horaires.de`);
      to = readString(hoursRaw.a, name, `${path}.horaires.a`);
      if (!isUnknown(from) && !isClockTime(from)) {
        fail(name, `${path}.horaires.de`, 'doit être une heure sur 24 h, par exemple "13:30".');
      }
      if (!isUnknown(to) && !isClockTime(to)) {
        fail(name, `${path}.horaires.a`, 'doit être une heure sur 24 h, par exemple "16:30".');
      }
    }

    const phone = readString(raw.tel, name, `${path}.tel`);
    if (!isUnknown(phone) && !/[0-9]{3}/.test(phone)) {
      fail(name, `${path}.tel`, 'doit contenir un numéro, ou exactement [[À VÉRIFIER]].');
    }

    const website = readString(raw.lien, name, `${path}.lien`, { optional: true });
    if (!isUnknown(website) && !/^https?:\/\//.test(website)) {
      fail(name, `${path}.lien`, 'doit commencer par https:// ou http://, ou être [[À VÉRIFIER]].');
    }

    const verifiedOn = readString(raw.verifie_le, name, `${path}.verifie_le`);
    if (!isUnknown(verifiedOn) && !isIsoDate(verifiedOn)) {
      fail(name, `${path}.verifie_le`, 'doit s’écrire AAAA-MM-JJ, par exemple 2026-12-13.');
    }

    const verifiedByRaw = readString(raw.verifie_par, name, `${path}.verifie_par`, { optional: true });
    if (verifiedByRaw && !(VERIFIED_BY as readonly string[]).includes(verifiedByRaw)) {
      fail(
        name,
        `${path}.verifie_par`,
        `valeur inconnue « ${verifiedByRaw} ». Valeurs permises : ${VERIFIED_BY.join(', ')}.`,
      );
    }
    const verifiedBy = (verifiedByRaw || undefined) as VerifiedBy | undefined;

    const source = readString(raw.source, name, `${path}.source`, { optional: true });
    if (source && !/^https:\/\//.test(source)) {
      fail(name, `${path}.source`, 'doit être une adresse https:// officielle.');
    }
    if (verifiedBy === 'source-officielle' && !source) {
      fail(name, `${path}.source`, 'obligatoire quand verifie_par vaut "source-officielle".');
    }
    if (source && verifiedBy !== 'source-officielle') {
      fail(
        name,
        `${path}.verifie_par`,
        'doit valoir "source-officielle" quand le champ source est utilisé.',
      );
    }

    let languages: string[] = [];
    if (raw.langues !== undefined && raw.langues !== null) {
      languages = readStringArray(raw.langues, name, `${path}.langues`);
      if (languages.length === 0) {
        fail(name, `${path}.langues`, 'ajoutez au moins une langue, ou omettre le champ.');
      }
    }

    const cost = readString(raw.cout, name, `${path}.cout`, { optional: true });
    const costSource = readString(raw.source_cout, name, `${path}.source_cout`, {
      optional: true,
    });
    if (costSource && !/^https:\/\//.test(costSource)) {
      fail(name, `${path}.source_cout`, 'doit être une adresse https:// officielle.');
    }
    if (costSource && !cost) {
      fail(name, `${path}.source_cout`, 'ne s’utilise pas sans le champ cout.');
    }

    const notes = readString(raw.notes, name, `${path}.notes`, { optional: true });
    const notesEn = readString(raw.notes_en, name, `${path}.notes_en`, { optional: true });

    return {
      id,
      name: bilingual(
        readString(raw.nom, name, `${path}.nom`),
        readString(raw.nom_en, name, `${path}.nom_en`, { optional: true }),
      ),
      category: category as Category,
      description: bilingual(
        readString(raw.description_courte, name, `${path}.description_courte`),
        readString(raw.description_courte_en, name, `${path}.description_courte_en`, {
          optional: true,
        }),
      ),
      phone,
      website,
      hours: { days, from, to, ...(h24 ? { h24: true } : {}) },
      languages,
      cost,
      ...(costSource ? { costSource } : {}),
      neighbourhood: bilingual(
        readString(raw.quartier, name, `${path}.quartier`),
        readString(raw.quartier_en, name, `${path}.quartier_en`, { optional: true }),
      ),
      verifiedOn,
      ...(verifiedBy ? { verifiedBy } : {}),
      ...(source ? { source } : {}),
      ...(notes ? { notes: bilingual(notes, notesEn) } : {}),
    } satisfies Resource;
  });
}

function validateGroup(value: unknown): GroupInfo {
  const name = 'groupe.yaml';
  const raw = readRecord(value, name, '(racine)');

  if (!Array.isArray(raw.dates) || raw.dates.length === 0) {
    fail(name, 'dates', 'ajoutez au moins une rencontre.');
  }

  const dates = raw.dates.map((entry, index) => {
    const path = `dates[${index}]`;
    const item = readRecord(entry, name, path);
    const date = readString(item.date, name, `${path}.date`);
    if (!isUnknown(date) && !isIsoDate(date)) {
      fail(name, `${path}.date`, 'doit s’écrire AAAA-MM-JJ, par exemple 2026-12-13.');
    }
    const from = readString(item.de, name, `${path}.de`);
    const to = readString(item.a, name, `${path}.a`);
    if (!isUnknown(from) && !isClockTime(from)) {
      fail(name, `${path}.de`, 'doit être une heure sur 24 h, par exemple "18:00".');
    }
    if (!isUnknown(to) && !isClockTime(to)) {
      fail(name, `${path}.a`, 'doit être une heure sur 24 h, par exemple "20:00".');
    }
    return { date, from, to } satisfies GroupDate;
  });

  const notes = readString(raw.notes, name, 'notes', { optional: true });
  const notesEn = readString(raw.notes_en, name, 'notes_en', { optional: true });

  return {
    title: bilingual(
      readString(raw.titre, name, 'titre'),
      readString(raw.titre_en, name, 'titre_en', { optional: true }),
    ),
    dates,
    place: bilingual(
      readString(raw.lieu, name, 'lieu'),
      readString(raw.lieu_en, name, 'lieu_en', { optional: true }),
    ),
    accessibility: bilingual(
      readString(raw.accessibilite, name, 'accessibilite'),
      readString(raw.accessibilite_en, name, 'accessibilite_en', { optional: true }),
    ),
    cost: readString(raw.cout, name, 'cout'),
    contact: readString(raw.contact, name, 'contact'),
    ...(notes ? { notes: bilingual(notes, notesEn) } : {}),
  } satisfies GroupInfo;
}

function readBilingual(value: unknown, name: string, path: string): Text {
  const raw = readRecord(value, name, path);
  return bilingual(
    readString(raw.fr, name, `${path}.fr`),
    readString(raw.en, name, `${path}.en`, { optional: true }),
  );
}

function validateWorkshop(value: unknown): Workshop {
  const name = 'ateliers.yaml';
  const root = readRecord(value, name, '(racine)');
  const raw = readRecord(root.atelier_90_min, name, 'atelier_90_min');

  if (!Array.isArray(raw.objectifs) || raw.objectifs.length === 0) {
    fail(name, 'objectifs', 'ajoutez au moins un objectif.');
  }
  if (!Array.isArray(raw.materiel) || raw.materiel.length === 0) {
    fail(name, 'materiel', 'ajoutez au moins un élément de matériel.');
  }
  if (!Array.isArray(raw.deroulement) || raw.deroulement.length === 0) {
    fail(name, 'deroulement', 'ajoutez au moins une étape.');
  }
  if (!Array.isArray(raw.notes_animation) || raw.notes_animation.length === 0) {
    fail(name, 'notes_animation', 'ajoutez au moins une note d’animation.');
  }

  const phases = raw.deroulement.map((entry, index) => {
    const path = `deroulement[${index}]`;
    const item = readRecord(entry, name, path);
    return {
      minutes: readNumber(item.duree_minutes, name, `${path}.duree_minutes`),
      title: bilingual(
        readString(item.titre_fr, name, `${path}.titre_fr`),
        readString(item.titre_en, name, `${path}.titre_en`, { optional: true }),
      ),
      detail: bilingual(
        readString(item.detail_fr, name, `${path}.detail_fr`),
        readString(item.detail_en, name, `${path}.detail_en`, { optional: true }),
      ),
    } satisfies WorkshopPhase;
  });

  const total = phases.reduce((sum, phase) => sum + phase.minutes, 0);
  const declared = readNumber(raw.duree_minutes, name, 'duree_minutes');
  if (total !== declared) {
    fail(
      name,
      'deroulement',
      `la somme des étapes (${total} min) ne correspond pas à duree_minutes (${declared} min).`,
    );
  }

  return {
    title: bilingual(
      readString(raw.titre_fr, name, 'titre_fr'),
      readString(raw.titre_en, name, 'titre_en', { optional: true }),
    ),
    durationMinutes: declared,
    objectives: raw.objectifs.map((entry, index) =>
      readBilingual(entry, name, `objectifs[${index}]`),
    ),
    materials: raw.materiel.map((entry, index) =>
      readBilingual(entry, name, `materiel[${index}]`),
    ),
    phases,
    notes: raw.notes_animation.map((entry, index) =>
      readBilingual(entry, name, `notes_animation[${index}]`),
    ),
  } satisfies Workshop;
}

function parse(fileName: string): unknown {
  try {
    return load(file(fileName));
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`${fileName} : ${error.message}`);
    }
    throw error;
  }
}

export const resources: Resource[] = validateResources(parse('ressources.yaml'));
export const group: GroupInfo = validateGroup(parse('groupe.yaml'));
export const workshop: Workshop = validateWorkshop(parse('ateliers.yaml'));

export function isUnknown(value: string | null | undefined): boolean {
  return !value || value.includes(UNKNOWN);
}

export function resourceById(id: string): Resource | undefined {
  return resources.find((resource) => resource.id === id);
}
