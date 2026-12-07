import 'server-only';
import { cache } from 'react';
// Language choice (off for now; remove the comment marks to turn it on):
// import { cookies } from 'next/headers';
import { /* isLang, LANG_COOKIE, */ translateContent, translator, type Lang } from './i18n';
import { getSite } from './site';
import type { Site } from './types';

/** English for everyone while the choice is off, also for visitors who had picked another language before. */
export const getLang = cache(async (): Promise<Lang> => {
  // Language choice (off for now; remove the comment marks to turn it on):
  // const value = (await cookies()).get(LANG_COOKIE)?.value;
  // return isLang(value) ? value : 'en';
  return 'en';
});

export const getT = async () => translator(await getLang());

/** The site's content in the visitor's language. Search metadata and the sitemap keep using getSite() (English). */
export const getLocalSite = cache(async (): Promise<Site> => {
  const [site, lang] = await Promise.all([getSite(), getLang()]);
  return lang === 'en' ? site : translateContent(site, translator(lang));
});
