'use client';
import Image from 'next/image';
import Link from 'next/link';
import { Fragment, useCallback, useEffect, useId, useRef, useState } from 'react';
import { useAutoIndex, useInView } from '@/lib/hooks';
import type { HeroSlide } from '@/lib/types';
import { Icon, Star } from '../Icons';
import { SparkleTrail } from '../Motion';
import { useUI } from '../UIProvider';

const SLIDE_MS = 6500;
const pad = (n: number) => String(n).padStart(2, '0');

// Exact zero-overlap polygon slices for the 5 letters in /img/logo-white.png (700x175).
const LETTER_MASKS = [
  'polygon(0 0, 16% 0, 27.4% 100%, 0 100%)',
  'polygon(16% 0, 45.4% 0, 40.7% 26%, 38% 100%, 27.4% 100%)',
  'polygon(45.4% 0, 67.6% 0, 67.6% 100%, 38% 100%, 40.7% 26%)',
  'polygon(67.6% 0, 90.4% 0, 90.4% 100%, 67.6% 100%)',
  'polygon(90.4% 0, 100% 0, 100% 100%, 90.4% 100%)',
] as const;

// The opening: the site shows through the whole wordmark, which then grows until the hole of the O fills the screen.
// Both pictures share the 700x175 box of /img/logo-white.png.
const INTRO_LETTERS = '/img/avori/hd-letters.png';
const INTRO_O = '/img/avori/hd-o.png';
const INTRO_WHITE = '/img/avori/hd-white.png';
const INTRO_EDGE = '/img/avori/hd-edge.png';
// Plays inside the letters, then fills the screen and runs to its end.
// It starts where the face is already in view, which also keeps the opening short.
const INTRO_VIDEO = '/video/intro-hero.mp4#t=0.5';
// Only in case the video stalls and never reports its end.
const FILM_MAX_MS = 16000;
// How long the logo (star, letters, tagline) stays before the video takes over.
const LOGO_HOLD_MS = 900;
// How long the zoom through the logo takes (the video is inside the letters).
const ZOOM_MS = 1300;
// How long the video plays inside the letters before the zoom starts.
const VIDEO_SHOW_MS = 300;
const O_CX = 384.9;
const O_CY = 87.6;
const O_HALF = 56.6;

// Plays on every fresh load/refresh; skips when returning to Home via in-app navigation.
let playedInPage = false;

// The photo is a pair, so each half is its own layer: it drops in and swings like a hung earring.
function Piece({ slide, load, first }: { slide: HeroSlide; load: boolean; first: boolean }) {
  const { url, alt, width = 1, height = 1 } = slide.image;
  return (
    <div className="piece" style={{ '--ar': width / height, '--shot': `url("${url}")` } as React.CSSProperties}>
      {(slide.pair ? ['l', 'r'] : ['w']).map((side) => (
        <div key={side} className={`half is-${side}`}>
          {load && <Image src={url} alt={side === 'l' ? alt : ''} fill sizes="(max-width: 900px) 100vw, 60vw" priority={first} draggable={false} />}
          {slide.glints?.map(([x, y], i) => (side === 'w' || (x < 0.5) === (side === 'l')) && (
            <span key={i} className="glint" aria-hidden="true" style={{ left: `${x * 100}%`, top: `${y * 100}%`, '--s': `${[30, 20, 14][i % 3]}px`, animationDelay: `${1.4 + ((i * 0.53) % 2.8)}s` } as React.CSSProperties}><Star /></span>
          ))}
        </div>
      ))}
    </div>
  );
}

// Letters rise one after another; words stay whole so lines break between them.
function Letters({ text }: { text: string }) {
  let n = 0;
  return (
    <span className="hero-title" aria-label={text}>
      {text.split(' ').map((word, w) => (
        <Fragment key={w}>
          {w > 0 && ' '}
          <span className="hero-word" aria-hidden="true">
            {[...word].map((c) => <span key={n} style={{ '--n': n++ } as React.CSSProperties}>{c}</span>)}
          </span>
        </Fragment>
      ))}
    </span>
  );
}

export function Hero({ slides }: { slides: HeroSlide[] }) {
  const { settings, t } = useUI();
  const maskId = useId().replace(/:/g, '');
  const [heroRef, inView] = useInView<HTMLElement>();
  const wordRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<SVGGElement>(null);
  const zoomWhiteRef = useRef<SVGGElement>(null);
  const holeRef = useRef<SVGImageElement>(null);
  const whiteRef = useRef<SVGImageElement>(null);
  const curtainRef = useRef<SVGSVGElement>(null);
  const dimRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const edgeRef = useRef<SVGImageElement>(null);
  const [playing, setPlaying] = useState(false);
  const [written, setWritten] = useState(false);
  const [leaving, setLeaving] = useState(false);

  const [phase, setPhase] = useState<'intro' | 'opening' | 'film' | 'done'>(() => (playedInPage ? 'done' : 'intro'));
  // The film screen under the opening waits for this before its logo settles in.
  useEffect(() => {
    if (phase === 'done') document.documentElement.dataset.opened = '';
  }, [phase]);
  const [heroRevealed, setHeroRevealed] = useState(() => playedInPage);
  const [box, setBox] = useState({ left: 0, top: 0, scale: 0.62 });
  const [index, go] = useAutoIndex(slides.length, SLIDE_MS, inView && phase === 'done');
  // Only the first photo is loaded with the page; the others follow once it is shown.
  const [ready, setReady] = useState(false);
  const startX = useRef<number | null>(null);
  // The video takes over once all the letters are in. Without it the letters simply stay white.
  const inside = playing && written;

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 900);
    return () => window.clearTimeout(timer);
  }, []);

  // The mask pictures must be ready before the opening starts.
  useEffect(() => {
    if (playedInPage) return;
    for (const src of [INTRO_LETTERS, INTRO_O, INTRO_WHITE, INTRO_EDGE, ...[0, 1, 2, 3, 4].map((i) => `/img/avori/letter-${i}.png`)]) new window.Image().src = src;
    const video = videoRef.current;
    if (video) {
      video.muted = true;
      video.play().catch(() => {});
    }
    const timer = window.setTimeout(() => setWritten(true), LOGO_HOLD_MS);
    return () => window.clearTimeout(timer);
  }, []);

  const measureBox = useCallback(() => {
    const word = wordRef.current;
    if (!word) return;
    const rect = word.getBoundingClientRect();
    setBox({ left: rect.left, top: rect.top, scale: rect.width / 700 });
  }, []);

  const startOpening = useCallback(() => {
    measureBox();
    playedInPage = true;
    setPhase((cur) => (cur === 'intro' ? 'opening' : cur));
  }, [measureBox]);

  useEffect(() => {
    if (phase === 'done') return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      playedInPage = true;
      setHeroRevealed(true);
      setPhase('done');
      return;
    }

    if (phase === 'film') {
      // The whole video, to its end, then it gives way to the site.
      document.documentElement.classList.add('locked');
      const finish = () => setLeaving(true);
      const onSkip = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') finish(); };
      window.addEventListener('keydown', onSkip);
      const wait = window.setTimeout(finish, FILM_MAX_MS);
      return () => {
        window.clearTimeout(wait);
        window.removeEventListener('keydown', onSkip);
        document.documentElement.classList.remove('locked');
      };
    }

    document.documentElement.classList.add('locked');
    if (phase === 'intro') {
      document.documentElement.classList.add('intro-active');
      measureBox();
    } else {
      document.documentElement.classList.remove('intro-active');
    }

    const onKey = (e: KeyboardEvent) => {
      if (phase === 'intro' && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) startOpening();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', measureBox);

    let timer: number | undefined;
    let raf = 0;

    if (phase === 'intro') {
      // With the video ready the letters open straight onto it.
      timer = window.setTimeout(startOpening, inside ? VIDEO_SHOW_MS : 2600);
    } else if (phase === 'opening') {
      const start = performance.now();
      const duration = inside ? ZOOM_MS : 2400;
      // Far enough that the hole of the O covers the whole screen.
      const scale = (wordRef.current?.getBoundingClientRect().width ?? 460) / 700;
      const full = Math.max(8, (Math.hypot(window.innerWidth, window.innerHeight) * 0.62) / (O_HALF * scale));
      let revealedMid = false;

      const tick = (now: number) => {
        const raw = Math.min(1, (now - start) / duration);
        const p = raw < 0.5 ? 4 * raw ** 3 : 1 - (-2 * raw + 2) ** 3 / 2;
        const s = Math.pow(full, p);
        const zoom = `translate(${O_CX}, ${O_CY}) scale(${s}) translate(${-O_CX}, ${-O_CY})`;
        zoomRef.current?.setAttribute('transform', zoom);
        zoomWhiteRef.current?.setAttribute('transform', zoom);
        // The white wordmark grows, thins to let the site through it, then the hole of the O opens.
        // With the video inside, the gold edge shows the growth and the hole of the O opens onto the whole video.
        const fade = Math.min(1, Math.max(0, 1 - (p - 0.12) / 0.72));
        whiteRef.current?.setAttribute('opacity', (inside ? 0 : fade).toFixed(3));
        edgeRef.current?.setAttribute('opacity', (inside ? fade : 0).toFixed(3));
        holeRef.current?.setAttribute('opacity', Math.min(1, Math.max(0, (p - 0.3) / 0.45)).toFixed(3));
        dimRef.current?.style.setProperty('opacity', Math.min(1, Math.max(0, (p - 0.55) / 0.4)).toFixed(3));
        curtainRef.current?.style.setProperty('opacity', Math.min(1, (1 - raw) / 0.08).toFixed(3));
        if (!inside && !revealedMid && p >= 0.2) {
          revealedMid = true;
          setHeroRevealed(true);
        }

        if (raw < 1) {
          raf = window.requestAnimationFrame(tick);
        } else {
          // The zoom ends on the film screen (VideoHero) that is already playing underneath.
          setHeroRevealed(true);
          setPhase('done');
        }
      };

      raf = window.requestAnimationFrame(tick);
    }

    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', measureBox);
      if (timer) window.clearTimeout(timer);
      if (raf) window.cancelAnimationFrame(raf);
      document.documentElement.classList.remove('locked', 'intro-active');
    };
  }, [phase, inside, startOpening, measureBox]);

  // The name is spelled over the video a letter at a time, then each part lifts to show the site underneath.
  useEffect(() => {
    if (!leaving) return;
    const open = window.setTimeout(() => setHeroRevealed(true), 2350);
    const end = window.setTimeout(() => setPhase('done'), 3750);
    return () => {
      window.clearTimeout(open);
      window.clearTimeout(end);
    };
  }, [leaving]);

  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || phase !== 'done') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    e.currentTarget.style.setProperty('--mx', `${nx.toFixed(3)}`);
    e.currentTarget.style.setProperty('--my', `${ny.toFixed(3)}`);
  };

  const resetMove = (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty('--mx', '0');
    e.currentTarget.style.setProperty('--my', '0');
  };

  const activeSlide = slides[index] ?? slides[0];
  const isAvori = settings.brandName.trim().toLowerCase() === 'avori';
  const letters = settings.brandName.trim().toUpperCase().split('');
  const baseTransform = `translate(${box.left}, ${box.top}) scale(${box.scale})`;

  return (
    <>
      {phase !== 'done' && (
        <div
          className={`r-curtain${phase === 'opening' ? ' is-opening' : ''}${inside ? ' has-video' : ''}${phase === 'film' ? ' is-film' : ''}${leaving ? ' is-leaving' : ''}`}
          role="dialog"
          aria-modal="true"
          aria-label={`${settings.brandName} introduction`}
          onClick={phase === 'film' ? () => setLeaving(true) : startOpening}
        >
          {isAvori && (
            <video
              ref={videoRef}
              className="r-curtain-video"
              src={INTRO_VIDEO}
              muted
              loop={phase !== 'film'}
              onEnded={() => setLeaving(true)}
              playsInline
              preload="auto"
              aria-hidden="true"
              onPlaying={() => setPlaying(true)}
              style={{ visibility: inside ? 'visible' : 'hidden' }}
            />
          )}
          <svg ref={curtainRef} className="r-curtain-svg" width="100%" height="100%" aria-hidden="true">
            <defs>
              <mask id={maskId}>
                <rect width="100%" height="100%" fill="white" />
                {(inside || phase === 'opening') && isAvori && (
                  <g transform={baseTransform}>
                    <g ref={zoomRef}>
                      <image href={INTRO_LETTERS} width="700" height="175" />
                      <image ref={holeRef} href={INTRO_O} width="700" height="175" opacity="0" />
                    </g>
                  </g>
                )}
              </mask>
            </defs>
            <rect width="100%" height="100%" fill="#022e27" mask={`url(#${maskId})`} />
            {(inside || phase === 'opening') && isAvori && (
              <g transform={baseTransform}>
                <g ref={zoomWhiteRef}>
                  <image ref={whiteRef} href={INTRO_WHITE} width="700" height="175" opacity={inside ? 0 : 1} />
                  <image ref={edgeRef} href={INTRO_EDGE} width="700" height="175" opacity={inside ? 1 : 0} />
                </g>
              </g>
            )}
          </svg>

          {phase === 'film' && (
            <div className="r-curtain-caption">
              {settings.tagline && <p>{settings.tagline}</p>}
              <button type="button">{t('Skip')}</button>
            </div>
          )}

          {leaving && (
            <div className="r-curtain-spell" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((i) => (
                <span key={i} style={{ '--n': i } as React.CSSProperties}>
                  {isAvori && <img src={`/img/avori/letter-${i}.png`} alt="" draggable={false} />}
                </span>
              ))}
            </div>
          )}

          <div className="r-curtain-stage">
            <div ref={wordRef} className="r-curtain-word" aria-hidden="true">
              {isAvori ? (
                LETTER_MASKS.map((mask, i) => (
                  <span
                    key={i}
                    className="r-curtain-slice"
                    style={{ '--mask': mask, '--delay': `${0.08 + i * 0.11}s` } as React.CSSProperties}
                  >
                    <img src={INTRO_WHITE} alt="" draggable={false} fetchPriority="high" />
                  </span>
                ))
              ) : (
                <div className="r-curtain-type">
                  {letters.map((char, i) => (
                    <span key={`${char}-${i}`} style={{ '--delay': `${0.08 + i * 0.11}s` } as React.CSSProperties}>
                      {char === ' ' ? '\u00A0' : char}
                    </span>
                  ))}
                </div>
              )}
            </div>
            {settings.tagline && <p className="r-curtain-tag">{settings.tagline}</p>}
          </div>
          <div ref={dimRef} className="r-curtain-dim" aria-hidden="true" />
        </div>
      )}

      <section
        ref={heroRef}
        className={`hero${heroRevealed ? '' : ' is-waiting'}`}
        aria-roledescription="carousel"
        aria-label="Featured collections"
        onPointerMove={onMove}
        onPointerLeave={resetMove}
        onPointerDown={(e) => { startX.current = e.clientX; }}
        onPointerUp={(e) => {
          if (phase !== 'done') return;
          const dx = startX.current === null ? 0 : e.clientX - startX.current;
          startX.current = null;
          if (Math.abs(dx) > 60) go(index + (dx < 0 ? 1 : -1));
        }}
      >
        <h1 className="sr-only">
          {settings.brandName}{activeSlide ? ` — ${activeSlide.eyebrow}: ${activeSlide.title}` : ''}
        </h1>

        {isAvori && <img className="hero-ghost" src="/img/avori/wordmark-line-hd.png" alt="" aria-hidden="true" draggable={false} />}

        <div className="hero-slides">
          {slides.map((slide, i) => (
            <article key={slide.title} className={`slide${i === index ? ' is-active' : ''}`} inert={i !== index}>
              <div className="stage">
                <Piece slide={slide} load={i === 0 || ready} first={i === 0} />
              </div>
            </article>
          ))}
        </div>

        <div className="hero-center">
          {activeSlide && (
            <p className="hero-kicker" key={activeSlide.collection}>
              <span>{activeSlide.eyebrow}</span>
              <i aria-hidden="true" />
              <Letters text={activeSlide.title} />
            </p>
          )}
          <div className="hero-wordmark" aria-hidden="true">
            {isAvori ? (
              <img src="/img/logo-white.png" alt="" draggable={false} />
            ) : (
              <span>{settings.brandName.toUpperCase()}</span>
            )}
          </div>
          {activeSlide && (
            <div className="hero-actions">
              <Link className="link hero-explore" href={`/collections/${activeSlide.collection}`}>
                {t('Explore')} {activeSlide.eyebrow}
              </Link>
            </div>
          )}
        </div>

        <div className="hero-dust" aria-hidden="true">
          {Array.from({ length: 16 }, (_, i) => (
            <i key={i} style={{ left: `${(i * 61 + 7) % 100}%`, '--s': `${3 + (i % 4)}px`, animationDuration: `${9 + (i % 5) * 2}s`, animationDelay: `-${(i * 1.7) % 11}s` } as React.CSSProperties} />
          ))}
        </div>
        <SparkleTrail />
        <div className="hero-bar">
          <span className="hero-count" aria-hidden="true">
            <b>{pad(index + 1)}</b> / {pad(slides.length)}
          </span>
          <div className="hero-tabs" aria-label="Choose collection">
            {slides.map((slide, i) => (
              <button key={slide.title} className={i === index ? 'is-on' : ''} aria-current={i === index} onClick={() => go(i)}>
                <span>{slide.eyebrow}</span>
                <i><b key={`${i}-${index}-${inView}-${heroRevealed}`} style={{ animationDuration: `${SLIDE_MS}ms` }} /></i>
              </button>
            ))}
          </div>
          <div className="hero-arrows">
            <button type="button" aria-label="Previous slide" onClick={() => go(index - 1)}><Icon name="prev" size={16} /></button>
            <button type="button" aria-label="Next slide" onClick={() => go(index + 1)}><Icon name="next" size={16} /></button>
          </div>
        </div>
      </section>
    </>
  );
}
