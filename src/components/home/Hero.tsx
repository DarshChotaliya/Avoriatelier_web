'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { coverPoint, parseFocus } from '@/lib/cover';
import { useAutoIndex, useInView } from '@/lib/hooks';
import type { HeroSlide } from '@/lib/types';
import { Star } from '../Icons';
import { SparkleTrail } from '../Motion';
import { useUI } from '../UIProvider';

const SLIDE_MS = 6500;

function Glints({ slide }: { slide: HeroSlide }) {
  const ref = useRef<HTMLDivElement>(null);
  const [points, setPoints] = useState<{ x: number; y: number }[]>([]);
  useEffect(() => {
    const node = ref.current;
    const { width, height } = slide.image;
    if (!node || !width || !height || !slide.glints?.length) return;
    const place = () => {
      const small = window.matchMedia('(max-width: 900px)').matches;
      const at = coverPoint({ w: node.clientWidth, h: node.clientHeight }, { w: width, h: height },
        parseFocus(small ? slide.focusMobile : slide.focus), small ? slide.zoomMobile ?? 1 : 1);
      setPoints(slide.glints!.map(([x, y]) => at(x, y)));
    };
    const observer = new ResizeObserver(place);
    observer.observe(node);
    return () => observer.disconnect();
  }, [slide]);
  return (
    <div ref={ref} className="glints" aria-hidden="true">
      {points.map((p, i) => (
        <span key={i} style={{ left: p.x, top: p.y, width: [28, 18, 12][i % 3], height: [28, 18, 12][i % 3], animationDelay: `${(i * 0.47) % 2.6}s` }}><Star /></span>
      ))}
    </div>
  );
}

export function Hero({ slides }: { slides: HeroSlide[] }) {
  const { t } = useUI();
  const [ref, inView] = useInView<HTMLElement>();
  const [index, go] = useAutoIndex(slides.length, SLIDE_MS, inView);
  // Only the first photo is loaded with the page; the others follow once it is shown.
  const [ready, setReady] = useState(false);
  const startX = useRef<number | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 900);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <section
      ref={ref}
      className="hero"
      aria-roledescription="carousel"
      aria-label="Featured collections"
      onPointerDown={(e) => { startX.current = e.clientX; }}
      onPointerUp={(e) => {
        const dx = startX.current === null ? 0 : e.clientX - startX.current;
        startX.current = null;
        if (Math.abs(dx) > 60) go(index + (dx < 0 ? 1 : -1));
      }}
    >
      {slides.map((slide, i) => (
        <article key={slide.title} className={`slide ${slide.layout}${i === index ? ' is-active' : ''}`} inert={i !== index}>
          <div
            className="stage"
            style={{ '--focus': slide.focus ?? '50% 50%', '--focus-m': slide.focusMobile ?? '50% 50%', '--zoom-m': slide.zoomMobile ?? 1 } as React.CSSProperties}
          >
            {(i === 0 || ready) && (
              <Image src={slide.image.url} alt={slide.image.alt} fill sizes="100vw" priority={i === 0} draggable={false} />
            )}
            <Glints slide={slide} />
          </div>
          <div className="hero-copy">
            <p className="eyebrow">{slide.eyebrow}</p>
            {i === 0 ? <h1>{slide.title}</h1> : <h2>{slide.title}</h2>}
            <p className="hero-sub">{slide.subtitle}</p>
            <Link className="link" href={`/collections/${slide.collection}`}>{t('Discover {x}').replace('{x}', slide.eyebrow)}</Link>
          </div>
        </article>
      ))}
      <SparkleTrail />
      <div className="hero-tabs">
        {slides.map((slide, i) => (
          <button key={slide.title} className={i === index ? 'is-on' : ''} aria-current={i === index} onClick={() => go(i)}>
            <span>{slide.eyebrow}</span>
            <i><b key={`${i}-${index}-${inView}`} style={{ animationDuration: `${SLIDE_MS}ms` }} /></i>
          </button>
        ))}
      </div>
    </section>
  );
}
