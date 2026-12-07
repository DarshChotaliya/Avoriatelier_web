/**
 * Where a point of a photo (0..1) lands in a box that shows the photo with object-fit: cover,
 * object-position (fx, fy) and an optional zoom around that same position.
 */
export function coverPoint(box: { w: number; h: number }, image: { w: number; h: number }, focus: [number, number], zoom = 1) {
  const scale = Math.max(box.w / image.w, box.h / image.h);
  const w = image.w * scale;
  const h = image.h * scale;
  const [fx, fy] = focus;
  const left = (box.w - w) * fx;
  const top = (box.h - h) * fy;
  const ox = box.w * fx;
  const oy = box.h * fy;
  return (nx: number, ny: number) => ({ x: ox + (left + nx * w - ox) * zoom, y: oy + (top + ny * h - oy) * zoom });
}

export const parseFocus = (value: string | undefined): [number, number] => {
  const [x = 50, y = 50] = (value ?? '').split(' ').map((v) => parseFloat(v)).filter((v) => !Number.isNaN(v));
  return [x / 100, y / 100];
};
