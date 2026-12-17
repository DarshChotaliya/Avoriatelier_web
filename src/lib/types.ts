export type Img = { url: string; alt: string; width?: number; height?: number };

export type Category = 'Rings' | 'Earrings' | 'Necklaces' | 'Bracelets';

export type Product = {
  slug: string;
  name: string;
  collection: string;
  category: string;
  material: string;
  price: number | null;
  description: string;
  specs: { label: string; value: string }[];
  image: Img;
  worn?: Img | null;
  gallery: Img[];
  /** Real photos of the piece in other metal colours; the first one is the main photo. */
  metalPhotos?: Partial<Record<'Yellow' | 'White' | 'Rose', Img[]>>;
  videoUrl?: string | null;
  featured: boolean;
  available: boolean;
  seoTitle?: string | null;
  seoDescription?: string | null;
};

export type Collection = { slug: string; name: string; kind: string; line: string; description: string; image: Img };

export type HeroSlide = {
  eyebrow: string; title: string; subtitle: string; collection: string; layout: 'left' | 'right' | 'bottom';
  image: Img; focus?: string; focusMobile?: string; zoomMobile?: number; glints?: [number, number][]; pair?: boolean;
};

export type Film = { url: string; alt: string; start: number };

export type Home = {
  film: Film;
  hero: HeroSlide[];
  statement: { eyebrow: string; text: string; linkLabel: string };
  signature: { product: string; image: Img; focus?: string }[];
  light: { eyebrow: string; title: string; lead: string; image: Img; items: { label: string; x: number; y: number; text: string }[] };
  craft: { eyebrow: string; title: string; steps: { title: string; text: string; image: Img }[] };
  categories: { label: string; product: string }[];
  viewing: { eyebrow: string; title: string; text: string; buttonLabel: string; image: Img };
  journal: { title: string; notes: { slug: string; kind: string; title: string; body: string; image: Img }[] };
  services: { title: string; text: string; icon: string }[];
};

export type Settings = {
  brandName: string; tagline: string; house: string; email: string; phone: string; address: string; hours: string;
  instagram: string; announcement: string; previewNote: string; shopNote: string;
};

export type Titled = { title: string; text: string };
export type Guide = { title: string; intro: string; image: Img; sections: Titled[] };

export type Pages = {
  atelier: { title: string; intro: string; sections: (Titled & { image: Img })[]; values: Titled[] };
  bespoke: { title: string; intro: string; steps: Titled[]; image: Img; ideas: Titled[] };
  policies: { slug: string; title: string; body: string[] }[];
  engagement: { title: string; intro: string; image: Img; sections: Titled[]; shapes: Titled[] };
  gifts: { title: string; intro: string; groups: (Titled & { min: number; max: number })[]; moments: Titled[] };
  diamondGuide: Guide;
  careGuide: Guide;
  ringSize: { title: string; intro: string; image: Img; steps: Titled[]; chart: { size: string; diameter: string; circumference: string }[] };
  faq: { title: string; intro: string; groups: { title: string; items: { q: string; a: string }[] }[] };
  collectionNotes: { collection: string; story: string; points: Titled[] }[];
};

/** Photos outside the home sections and product pages: menu, page banners and two home blocks. */
export type Photo = { url: string; alt: string; focus?: string };
export type Photos = {
  menu: Record<'rings' | 'earrings' | 'necklaces' | 'bracelets' | 'engagementRings' | 'choosingDiamond' | 'findRingSize' | 'birthday'
    | 'anniversary' | 'everyDay' | 'ownPiece' | 'bookViewing' | 'howMade' | 'journal' | 'careGuide', Photo>;
  banners: Record<'shop' | 'atelier' | 'collection' | 'engagement' | 'gifts' | 'questions' | 'ringSize' | 'guides' | 'login', Photo>;
  home: { modelPhoto: Photo; product: string; leftPhoto: Photo; rightPhoto: Photo };
};

export type Site = { photos: Photos; settings: Settings; home: Home; pages: Pages; collections: Collection[]; products: Product[] };
