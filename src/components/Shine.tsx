'use client';
import { useEffect, useRef } from 'react';

// Light on the piece: small stars that open and close on the brightest points of the stones, and a
// soft band of light that crosses the metal now and then. Both are found in the photo itself, for
// photos shot on black.
type Glint = { x: number; y: number; size: number; period: number; shift: number };
const smooth = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

function findGlints(d: Uint8ClampedArray, w: number, h: number) {
  const light = new Float32Array(w * h);
  for (let i = 0; i < light.length; i++) light[i] = .299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2];
  const found: { x: number; y: number; score: number }[] = [];
  const r = 7;
  for (let y = r; y < h - r; y += 2) {
    for (let x = r; x < w - r; x += 2) {
      const v = light[y * w + x];
      if (v < 165) continue;
      const around = (light[(y - r) * w + x] + light[(y + r) * w + x] + light[y * w + x - r] + light[y * w + x + r]) / 4;
      if (v - around > 38) found.push({ x, y, score: v + (v - around) });
    }
  }
  const kept: typeof found = [];
  const gap = Math.max(w, h) / 16;
  for (const p of found.sort((a, b) => b.score - a.score)) {
    if (kept.every((k) => Math.hypot(k.x - p.x, k.y - p.y) > gap)) kept.push(p);
    if (kept.length === 22) break;
  }
  return kept;
}

export function Shine({ src }: { src: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const node = canvas.current;
    const ctx = node?.getContext('2d');
    if (!node || !ctx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0, seen = false, ready = false, stop = false;
    let glints: Glint[] = [];
    const shape = document.createElement('canvas');
    const band = document.createElement('canvas');

    const draw = (now: number) => {
      frame = 0;
      if (stop || !seen || !ready) return;
      const { width: w, height: h } = node;
      const time = now / 1000;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';

      // The band: white light kept only where the piece is, never on the black around it.
      const pass = (time % 4.2) / 1.6;
      const b = band.getContext('2d');
      if (pass < 1 && b) {
        const x = -w * .4 + pass * w * 1.8;
        const light = b.createLinearGradient(x - w * .16, 0, x + w * .16, w * .12);
        light.addColorStop(0, 'rgba(255,255,255,0)');
        light.addColorStop(.5, 'rgba(255,248,232,.55)');
        light.addColorStop(1, 'rgba(255,255,255,0)');
        b.globalCompositeOperation = 'source-over';
        b.clearRect(0, 0, w, h);
        b.fillStyle = light;
        b.fillRect(0, 0, w, h);
        b.globalCompositeOperation = 'destination-in';
        b.drawImage(shape, 0, 0);
        ctx.drawImage(band, 0, 0);
      }

      for (const g of glints) {
        const phase = ((time + g.shift) % g.period) / g.period;
        if (phase > .3) continue;
        const k = Math.sin((phase / .3) * Math.PI);
        const size = g.size * (.4 + .6 * k);
        ctx.save();
        ctx.translate(g.x, g.y);
        ctx.rotate(phase * 1.6);
        ctx.globalAlpha = k;
        const core = ctx.createRadialGradient(0, 0, 0, 0, 0, size * .45);
        core.addColorStop(0, 'rgba(255,255,255,.95)');
        core.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = core;
        ctx.fillRect(-size, -size, size * 2, size * 2);
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        // Four long thin points.
        for (let i = 0; i < 8; i++) {
          const reach = i % 2 ? size * .07 : size;
          ctx.lineTo(Math.cos((i * Math.PI) / 4) * reach, Math.sin((i * Math.PI) / 4) * reach);
        }
        ctx.fill();
        ctx.restore();
      }
      frame = requestAnimationFrame(draw);
    };
    const play = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const observer = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen) play(); });
    observer.observe(node);

    const photo = new window.Image();
    photo.crossOrigin = 'anonymous';
    photo.onload = () => {
      if (stop) return;
      const scale = Math.min(1, 900 / Math.max(photo.naturalWidth, photo.naturalHeight));
      const w = Math.round(photo.naturalWidth * scale), h = Math.round(photo.naturalHeight * scale);
      node.width = shape.width = band.width = w;
      node.height = shape.height = band.height = h;
      const s = shape.getContext('2d', { willReadFrequently: true });
      if (!s) return;
      s.drawImage(photo, 0, 0, w, h);
      try {
        const pixels = s.getImageData(0, 0, w, h);
        const d = pixels.data;
        // A photo on a light background would light up all over.
        if (d[0] + d[1] + d[2] > 240) return;
        glints = findGlints(d, w, h).map((p, i) => ({ x: p.x, y: p.y, size: Math.max(w, h) * (i < 5 ? .038 : .022), period: 2.4 + ((i * 7) % 10) * .22, shift: (i * 1.37) % 5 }));
        for (let i = 0; i < d.length; i += 4) d[i + 3] = 255 * smooth(45, 170, .299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2]);
        s.putImageData(pixels, 0, 0);
        ready = true;
        play();
      } catch {
        // A photo from another server without permission to read it stays still.
      }
    };
    photo.src = src;
    return () => { stop = true; cancelAnimationFrame(frame); observer.disconnect(); };
  }, [src]);

  return <canvas ref={canvas} className="shine" aria-hidden="true" />;
}
