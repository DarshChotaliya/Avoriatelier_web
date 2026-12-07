import dictionary from '@/data/translations.json';

export const LANGUAGES = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'hi', label: 'हिन्दी', short: 'हि' },
  { code: 'gu', label: 'ગુજરાતી', short: 'ગુ' },
] as const;

export type Lang = (typeof LANGUAGES)[number]['code'];
export const LANG_COOKIE = 'avori-lang';

export const isLang = (value: unknown): value is Lang => LANGUAGES.some((l) => l.code === value);

/** English text -> [Hindi, Gujarati]. Text without a translation is shown in English. */
const WORDS = dictionary as unknown as Record<string, [string, string]>;

export type T = (english: string) => string;

export const translator = (lang: Lang): T => (english) => {
  if (lang === 'en') return english;
  return WORDS[english]?.[lang === 'hi' ? 0 : 1] || english;
};

// Values the website works with (addresses, filters), not words for reading.
const KEEP = new Set(['url', 'slug', 'category', 'collection', 'product', 'layout', 'icon', 'focus', 'focusMobile', 'videoUrl', 'email', 'instagram', 'brandName', 'phone']);

/** A copy of the content with every translatable sentence put into the chosen language. */
export function translateContent<V>(value: V, t: T, key = ''): V {
  if (KEEP.has(key)) return value;
  if (typeof value === 'string') return t(value) as V;
  if (Array.isArray(value)) return value.map((item) => translateContent(item, t, key)) as V;
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, translateContent(v, t, k)])) as V;
  }
  return value;
}
