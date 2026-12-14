'use client';
import Image from 'next/image';
import { useEffect, useRef } from 'react';

const START = 3.5;

/** The first screen of the home page: the film, with the wordmark over it. Scrolling, the wordmark shrinks up into the header. */
export function VideoHero() {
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
      word.style.transform = `translate(${(to.x - from.x) * e}px, ${dy}px) scale(${scale})`;
      const hand = Math.min(1, Math.max(0, (p - 0.92) / 0.08));
      word.style.opacity = String(1 - hand);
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
          src={`/video/intro-rings.mp4#t=${START}`}
          autoPlay
          muted
          playsInline
          preload="auto"
          onEnded={(e) => { e.currentTarget.currentTime = START; e.currentTarget.play().catch(() => {}); }}
        />
      </div>
      <div className="vhero-shade" aria-hidden="true" />
      <div className="vhero-logo">
        <div className="vhero-x"><svg className="vhero-star" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 0c.8 6.600 4.700 10.500 12 12-7.300 1.500-11.200 5.400-12 12-.8-6.600-4.700-10.500-12-12C7.300 10.500 11.200 6.600 12 0z" /></svg></div>
        <div className="vhero-wordbox" ref={box}>
          <Image className="vhero-word" src="/img/avori/wordmark-hd.png" alt="Avori" width={1200} height={445} priority sizes="(max-width: 900px) 80vw, 720px" />
        </div>
        <div className="vhero-x vhero-under"><i aria-hidden="true" /><p>Crafted to endure</p></div>
      </div>
    </section>
  );
}
