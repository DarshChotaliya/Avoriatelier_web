'use client';
import { useEffect, useRef, useState } from 'react';

// A colour preview of the metal, drawn from the one photo there is. Only the near-colourless and warm
// metal parts change; coloured stones, enamel and the black backdrop stay as photographed.
const TONES: Record<string, [number, number, number]> = { Yellow: [1.12, .9, .52], White: [1, 1, 1.01], Rose: [1.12, .84, .73] };
const smooth = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

export function MetalTint({ src, metal, original, max = 1400 }: { src: string; metal: string; original: string; max?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [shown, setShown] = useState('');

  useEffect(() => {
    if (metal === original) return;
    let stop = false;
    const photo = new window.Image();
    photo.crossOrigin = 'anonymous';
    photo.onload = () => {
      const node = canvas.current;
      if (stop || !node) return;
      const scale = Math.min(1, max / photo.naturalWidth);
      node.width = Math.round(photo.naturalWidth * scale);
      node.height = Math.round(photo.naturalHeight * scale);
      const ctx = node.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(photo, 0, 0, node.width, node.height);
      try {
        const frame = ctx.getImageData(0, 0, node.width, node.height);
        const d = frame.data;
        const tone = TONES[metal];
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i], g = d[i + 1], b = d[i + 2];
          const max = Math.max(r, g, b), min = Math.min(r, g, b);
          if (max < 24) continue;
          const sat = (max - min) / max;
          // In a rose piece the metal itself is warm and fairly strong in colour.
          const warm = original === 'Rose' && r === max && g >= b && g > r * .45;
          const weight = warm ? 1 - smooth(.55, .7, sat) : 1 - smooth(.16, .4, sat);
          if (!weight) continue;
          const light = .299 * r + .587 * g + .114 * b;
          // Bright parts, which are mostly the pearls, clear stones and glints, stay nearly white.
          const mix = weight * (1 - .88 * smooth(150, 225, light));
          for (let c = 0; c < 3; c++) d[i + c] = d[i + c] * (1 - mix) + Math.min(255, light * tone[c]) * mix;
        }
        ctx.putImageData(frame, 0, 0);
        setShown(metal);
      } catch {
        // A photo from another server without permission to read it stays as it is.
      }
    };
    photo.src = src;
    return () => { stop = true; };
  }, [src, metal, original, max]);

  return <canvas ref={canvas} className={`metal-tint${metal !== original && shown ? ' is-on' : ''}`} aria-hidden="true" />;
}
