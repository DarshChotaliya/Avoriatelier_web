'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

/** True while the element is on screen. */
export function useInView<T extends Element>(options: { once?: boolean; margin?: string } = {}) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  const { once = false, margin = '0px' } = options;
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
        if (once) observer.disconnect();
      } else if (!once) setInView(false);
    }, { rootMargin: margin, threshold: 0.15 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [once, margin]);
  return [ref, inView] as const;
}

/** Stays true after the first time `inView` was true: for entrance animations. */
export function useSeen(inView: boolean) {
  const [seen, setSeen] = useState(false);
  if (inView && !seen) setSeen(true);
  return seen;
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}

/**
 * Index that moves on by itself while `running`. Choosing an item by hand restarts the wait, so it never jumps right
 * after a tap. Nothing moves for people who ask for reduced motion or while the tab is hidden.
 */
export function useAutoIndex(length: number, delay: number, running: boolean) {
  const [index, setIndex] = useState(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!running || reduced || length < 2) return;
    const timer = window.setTimeout(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % length);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [index, running, reduced, length, delay]);
  const go = useCallback((next: number) => setIndex(((next % length) + length) % length), [length]);
  return [length ? index % length : 0, go] as const;
}
