'use client';
import { useEffect, useRef } from 'react';
import type { Film } from '@/lib/types';

// One slice per letter of /img/avori/hd-white.png (2800x700), so the letters can arrive one by one.
const LETTERS = [
  'polygon(0 0, 16% 0, 27.4% 100%, 0 100%)',
  'polygon(16% 0, 45.4% 0, 40.7% 26%, 38% 100%, 27.4% 100%)',
  'polygon(45.4% 0, 67.6% 0, 67.6% 100%, 38% 100%, 40.7% 26%)',
  'polygon(67.6% 0, 90.4% 0, 90.4% 100%, 67.6% 100%)',
  'polygon(90.4% 0, 100% 0, 100% 100%, 90.4% 100%)',
];

/** The first screen of the home page: the film, with the wordmark over it. Scrolling, the wordmark shrinks up into the header. */
export function VideoHero({ film }: { film: Film }) {
  const video = useRef<HTMLVideoElement>(null);
  const section = useRef<HTMLElement>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = video.current;
    if (!node) return;
    node.muted = true;
    node.play().catch(() => {});
  }, []);

  useEffect(() => {
    const root = section.current;
    const word = box.current;
    if (!root || !word || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const brand = document.querySelector('.head .brand')?.getBoundingClientRect();
      if (!brand?.width) return;
      // Where the wordmark sits when the page is at the top, and where the header's own logo sits.
      const from = { x: root.clientWidth / 2, y: word.offsetTop + word.offsetHeight / 2, w: word.offsetWidth };
      const to = { x: brand.left + brand.width / 2, y: brand.top + brand.height / 2, w: brand.width };
      const y = window.scrollY;
      const p = Math.min(1, y / (window.innerHeight * 0.6));
      const e = p * p * (3 - 2 * p);
      const scale = 1 + (to.w / from.w - 1) * e;
      // The section scrolls away under it, so the shift cancels that and lands the wordmark on the header.
      const dy = y + (to.y - from.y) * e;
      word.style.transform = `scale(${1 + p * 0.12})`;
      const hand = Math.min(1, Math.max(0, (p - 0.92) / 0.08));
      word.style.opacity = String(Math.max(0, 1 - p * 1.25) * (1 - hand));
      root.style.setProperty('--p', String(Math.min(1, p * 2.5)));
      if (p >= 1 && y > window.innerHeight * 0.6) word.style.visibility = 'hidden';
      else word.style.visibility = '';
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, []);

  return (
    <section className="vhero" aria-label="Avori" ref={section}>
      <div className="vhero-film">
        <video
          ref={video}
          src={`${film.url}#t=${film.start}`}
          autoPlay
          muted
          playsInline
          preload="auto"
          onEnded={(e) => { e.currentTarget.currentTime = film.start; e.currentTarget.play().catch(() => {}); }}
        />
      </div>
      <div className="vhero-shade" aria-hidden="true" />
      <div className="vhero-logo">
        <div className="vhero-wordbox" ref={box}>
          <div className="vhero-letters" role="img" aria-label="Avori">
            {LETTERS.map((mask, i) => (
              <span key={i} className="vhero-letter" aria-hidden="true" style={{ clipPath: mask }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="vhero-word" src="/img/avori/hd-white.png" alt="" draggable={false} style={{ animationDelay: `0.1s` }} />
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
