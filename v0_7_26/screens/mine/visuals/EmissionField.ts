import type { SceneFrame, View } from './VisualTypes';

export interface EmissionSource {
  key: string;
  x: number;
  y: number;
  radius: number;
  power: number;
  r: number;
  g: number;
  b: number;
}
export interface EmissionField {
  canvas: HTMLCanvasElement;
  left: number;
  top: number;
  width: number;
  height: number;
  revision: number;
}

/** All real emitters accumulate into one bounded, world-aligned light field. */
export function createEmissionField(): {
  update(frame: SceneFrame, view: View, sources: readonly EmissionSource[]): EmissionField;
  sample(x: number, y: number): number;
  dispose(): void;
} {
  const canvas = document.createElement('canvas'),
    paint = canvas.getContext('2d', { willReadFrequently: true });
  if (!paint) throw new Error('Emission field unavailable');
  const field: EmissionField = { canvas, left: 0, top: 0, width: 0, height: 0, revision: 0 };
  let signature = '',
    cachedStep = 0,
    values = new Float32Array(0),
    lastSources: readonly EmissionSource[] | undefined;
  const falloff = new Float32Array(1025),
    tone = new Uint8ClampedArray(4097);
  for (let i = 0; i < falloff.length; i++) {
    const d = i / 1024;
    falloff[i] = Math.exp(-d * 3.2) * (1 - d) * (1 - d);
  }
  for (let i = 0; i < tone.length; i++) tone[i] = Math.round((1 - Math.exp(-i / 512)) * 255);
  return {
    dispose() {
      canvas.width = canvas.height = 1;
      field.width = field.height = 0;
      values = new Float32Array(0);
      lastSources = undefined;
    },
    update(frame, view, sources) {
      const b = frame.bounds,
        pad = Math.min(96 / view.scale, 420);
      const resolution = view.scale < 0.23 ? 256 : 384;
      const ideal = Math.max(b.right - b.left + pad * 2, b.bottom - b.top + pad * 2) / resolution;
      const step = 2 ** (Math.ceil(Math.log2(Math.max(1, ideal)) * 2) / 2);
      const covered =
        cachedStep === step &&
        field.width &&
        b.left >= field.left &&
        b.top >= field.top &&
        b.right <= field.left + field.width &&
        b.bottom <= field.top + field.height;
      if (covered && lastSources === sources) return field;
      if (!covered) {
        cachedStep = step;
        field.left = Math.floor((b.left - pad) / step) * step;
        field.top = Math.floor((b.top - pad) / step) * step;
        canvas.width = Math.max(2, Math.ceil((b.right - b.left + pad * 2) / step));
        canvas.height = Math.max(2, Math.ceil((b.bottom - b.top + pad * 2) / step));
        field.width = canvas.width * step;
        field.height = canvas.height * step;
      }
      const relevant = sources.filter(
        (s) =>
          s.x + s.radius >= field.left &&
          s.x - s.radius <= field.left + field.width &&
          s.y + s.radius >= field.top &&
          s.y - s.radius <= field.top + field.height,
      );
      const next = relevant
        .map((s) => [s.key, s.x, s.y, s.radius, s.power, s.r, s.g, s.b].join(':'))
        .sort()
        .join('|');
      lastSources = sources;
      if (covered && signature === next) return field;
      signature = next;
      field.revision++;
      values = new Float32Array(canvas.width * canvas.height * 3);
      for (const source of relevant) {
        const x0 = Math.max(0, Math.floor((source.x - source.radius - field.left) / step)),
          x1 = Math.min(
            canvas.width - 1,
            Math.ceil((source.x + source.radius - field.left) / step),
          );
        const y0 = Math.max(0, Math.floor((source.y - source.radius - field.top) / step)),
          y1 = Math.min(
            canvas.height - 1,
            Math.ceil((source.y + source.radius - field.top) / step),
          );
        for (let y = y0; y <= y1; y++)
          for (let x = x0; x <= x1; x++) {
            const dx = (field.left + (x + 0.5) * step - source.x) / source.radius,
              dy = (field.top + (y + 0.5) * step - source.y) / source.radius,
              d = dx * dx + dy * dy;
            if (d >= 1) continue;
            const energy = source.power * (falloff[Math.round(d * 1024)] ?? 0),
              i = (y * canvas.width + x) * 3;
            values[i] = (values[i] ?? 0) + source.r * energy;
            values[i + 1] = (values[i + 1] ?? 0) + source.g * energy;
            values[i + 2] = (values[i + 2] ?? 0) + source.b * energy;
          }
      }
      const pixels = paint.createImageData(canvas.width, canvas.height);
      for (let i = 0; i < canvas.width * canvas.height; i++) {
        for (let c = 0; c < 3; c++) {
          const encoded = tone[Math.min(4096, Math.round((values[i * 3 + c] ?? 0) * 512))] ?? 255;
          values[i * 3 + c] = encoded / 255;
          pixels.data[i * 4 + c] = encoded;
        }
        pixels.data[i * 4 + 3] = 255;
      }
      paint.putImageData(pixels, 0, 0);
      return field;
    },
    sample(x, y) {
      if (
        !field.width ||
        x < field.left ||
        x > field.left + field.width ||
        y < field.top ||
        y > field.top + field.height
      )
        return 0;
      const u = (x - field.left) / cachedStep - 0.5,
        v = (y - field.top) / cachedStep - 0.5;
      const ix = Math.floor(u),
        iy = Math.floor(v),
        fx = u - ix,
        fy = v - iy;
      const read = (xx: number, yy: number): number => {
        const i =
          (Math.max(0, Math.min(canvas.height - 1, yy)) * canvas.width +
            Math.max(0, Math.min(canvas.width - 1, xx))) *
          3;
        return (
          (values[i] ?? 0) * 0.2126 + (values[i + 1] ?? 0) * 0.7152 + (values[i + 2] ?? 0) * 0.0722
        );
      };
      return (
        (read(ix, iy) * (1 - fx) + read(ix + 1, iy) * fx) * (1 - fy) +
        (read(ix, iy + 1) * (1 - fx) + read(ix + 1, iy + 1) * fx) * fy
      );
    },
  };
}
