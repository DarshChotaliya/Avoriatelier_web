'use client';
import { useInView } from '@/lib/hooks';
import type { Product } from '@/lib/types';
import { ProductCard } from './ProductCard';

/** Product cards that rise one after another when the grid scrolls into view. */
export function CardGrid({ products }: { products: Product[] }) {
  const [ref, inView] = useInView<HTMLDivElement>({ once: true });
  return (
    <div ref={ref} className={`grid${inView ? ' in' : ''}`}>
      {products.map((p, i) => <ProductCard key={p.slug} product={p} index={i} />)}
    </div>
  );
}
