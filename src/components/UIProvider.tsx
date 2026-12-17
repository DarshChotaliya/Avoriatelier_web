'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';
import { translator, type Lang, type T } from '@/lib/i18n';
import type { Collection, Product, Settings, Photos } from '@/lib/types';

export type Panel =
  | { kind: 'menu' }
  | { kind: 'search' }
  | { kind: 'bag' }
  | { kind: 'saved' }
  | { kind: 'locale' }
  | { kind: 'booking'; product?: string }
  | { kind: 'quick'; product: string };

type BagLine = { slug: string; qty: number };

type UI = {
  lang: Lang;
  /** A sentence in the visitor's language. */
  t: T;
  products: Product[];
  collections: Collection[];
  settings: Settings;
  photos: Photos;
  find: (slug: string) => Product | undefined;
  panel: Panel | null;
  open: (panel: Panel) => void;
  close: () => void;
  bag: BagLine[];
  bagCount: number;
  addToBag: (slug: string) => void;
  removeFromBag: (slug: string) => void;
  clearBag: () => void;
  saved: string[];
  toggleSaved: (slug: string) => void;
  toast: string;
  notify: (message: string) => void;
};

const Context = createContext<UI | null>(null);

export function useUI() {
  const ui = useContext(Context);
  if (!ui) throw new Error('useUI must be used inside UIProvider');
  return ui;
}

function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) || '') as T;
  } catch {
    return fallback;
  }
}

export function UIProvider({ lang, products, collections, settings, photos, children }: {
  lang: Lang; products: Product[]; collections: Collection[]; settings: Settings; photos: Photos; children: React.ReactNode;
}) {
  const [panel, setPanel] = useState<Panel | null>(null);
  const [bag, setBag] = useState<BagLine[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [toast, setToast] = useState('');
  const pathname = usePathname();

  useEffect(() => {
    setBag(read<BagLine[]>('avori.bag', []));
    setSaved(read<string[]>('avori.saved', []));
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded) localStorage.setItem('avori.bag', JSON.stringify(bag)); }, [bag, loaded]);
  useEffect(() => { if (loaded) localStorage.setItem('avori.saved', JSON.stringify(saved)); }, [saved, loaded]);

  useEffect(() => setPanel(null), [pathname]);
  useEffect(() => {
    document.documentElement.classList.toggle('locked', panel !== null);
    if (!panel) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setPanel(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [panel]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const find = useCallback((slug: string) => products.find((p) => p.slug === slug), [products]);

  const value = useMemo<UI>(() => {
    const lines = bag.filter((line) => products.some((p) => p.slug === line.slug));
    return {
      lang, t: translator(lang), products, collections, settings, photos, find, panel,
      open: setPanel,
      close: () => setPanel(null),
      bag: lines,
      bagCount: lines.reduce((sum, line) => sum + line.qty, 0),
      // Jewellery pieces are mostly one of a kind, so a piece goes into the bag once.
      addToBag: (slug) => {
        setBag((b) => (b.some((l) => l.slug === slug) ? b : [...b, { slug, qty: 1 }]));
        setPanel({ kind: 'bag' });
      },
      removeFromBag: (slug) => setBag((b) => b.filter((l) => l.slug !== slug)),
      clearBag: () => setBag([]),
      saved,
      toggleSaved: (slug) => {
        const has = saved.includes(slug);
        setSaved(has ? saved.filter((s) => s !== slug) : [...saved, slug]);
        setToast(has ? 'Removed from saved pieces' : 'Saved');
      },
      toast,
      notify: setToast,
    };
  }, [lang, products, collections, settings, photos, find, panel, bag, saved, toast]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}
