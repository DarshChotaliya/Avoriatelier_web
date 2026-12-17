import 'server-only';
import { cache } from 'react';
import seed from '@/data/seed.json';
import type { Site } from './types';

const API_URL = process.env.API_URL?.replace(/\/$/, '');

// On a Vercel demo, share links must point at the demo itself (Vercel tells us its address).
const DEMO_HOST = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = (process.env.SITE_URL || (DEMO_HOST ? `https://${DEMO_HOST}` : 'https://avoriatelier.com')).replace(/\/$/, '');

/**
 * All published content. Comes from the ERP API (changes appear within a minute); the sample data is used when no API
 * is configured or it cannot be reached, so the site never shows an empty page.
 */
export const getSite = cache(async (): Promise<Site> => {
  const sample = seed as unknown as Site;
  if (!API_URL) return sample;
  try {
    const response = await fetch(`${API_URL}/api/public/web/site`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(4000) });
    if (!response.ok) throw new Error(`API answered ${response.status}`);
    const data = (await response.json()) as Partial<Site>;
    return {
      settings: { ...sample.settings, ...data.settings },
      home: { ...sample.home, ...data.home },
      pages: { ...sample.pages, ...data.pages },
      photos: { ...sample.photos, ...data.photos },
      collections: data.collections ?? [],
      products: data.products ?? [],
    };
  } catch (error) {
    console.warn('Website content API is not available, showing sample data.', error);
    return sample;
  }
});
