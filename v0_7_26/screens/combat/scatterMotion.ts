import Prando from 'prando';

export interface ScatterSprite {
  index: number;
  delay: number;
  size: number;
  bottom: number;
  left: number;
  born?: number;
  removed?: number;
  bump?: number;
}

export function scatterSprites(name: string, count: number): ScatterSprite[] {
  const rng = new Prando(name);
  return Array.from({ length: count }, (_, index) => ({
    index,
    delay: rng.next(0, 250),
    size: rng.next(2, 3),
    bottom: rng.next() * 10,
    left: rng.next() * 30,
  }));
}

// Sample the original CSS ease/ease-out curves, including the negative idle delay.
function ease(progress: number, x1: number, y1: number, x2: number, y2: number): number {
  if (progress <= 0) return 0;
  if (progress >= 1) return 1;
  let low = 0;
  let high = 1;
  for (let i = 0; i < 16; i++) {
    const t = (low + high) / 2;
    const x = 3 * (1 - t) ** 2 * t * x1 + 3 * (1 - t) * t ** 2 * x2 + t ** 3;
    if (x < progress) low = t;
    else high = t;
  }
  const t = (low + high) / 2;
  return 3 * (1 - t) ** 2 * t * y1 + 3 * (1 - t) * t ** 2 * y2 + t ** 3;
}
const normalEase = (progress: number) => ease(progress, 0.25, 0.1, 0.25, 1);

/** The image box in viewport units converted to local CSS pixels. */
export function scatterPosition(
  sprite: ScatterSprite,
  now: number,
  speedMult: number,
  viewportWidth: number,
  baseline: number,
) {
  const unit = viewportWidth / 100;
  const size = sprite.size * unit;
  const duration = (5 + ((sprite.index % 3) - 1.5)) * 1000;
  const started = sprite.removed ?? sprite.born ?? now;
  const phase =
    ((((now - started + sprite.index * 1000) % duration) + duration) % duration) / duration;
  const bob =
    phase < 0.5
      ? 10 * ease(phase * 2, 0, 0, 0.58, 1)
      : 10 * (1 - ease((phase - 0.5) * 2, 0, 0, 0.58, 1));
  const lifetime = Math.max(0, now - started);
  const progress = normalEase(speedMult > 0 ? lifetime / (250 * speedMult) : 1);
  const scale = sprite.removed === undefined ? progress : 1 - progress;
  const drop = 100 * (1 - scale);
  const bumpPhase =
    sprite.bump === undefined || speedMult <= 0
      ? 1
      : Math.min(1, Math.max(0, (now - sprite.bump) / (150 * speedMult)));
  const bump =
    sprite.removed !== undefined
      ? 0
      : bumpPhase < 0.5
        ? 10 * normalEase(bumpPhase * 2)
        : 10 * (1 - normalEase((bumpPhase - 0.5) * 2));
  return {
    x: sprite.left * unit + size / 2 + (bump - size / 2) * scale,
    y: -sprite.bottom * unit - (size + baseline) / 2 + (bob - (size + baseline) / 2) * scale + drop,
    size: size * scale,
    finished: sprite.removed !== undefined && progress >= 1,
  };
}
