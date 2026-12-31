import { collectPlacements, type GrovePlacement } from './placement';
import { terrainContext } from '../../../../../screens/worldShaping/terrain/canvas';
import a from '../../../../../assets/worldShaping/terrain/fate/grove-0.webp';
import b from '../../../../../assets/worldShaping/terrain/fate/grove-1.webp';
import c from '../../../../../assets/worldShaping/terrain/fate/grove-2.webp';
import d from '../../../../../assets/worldShaping/terrain/fate/grove-3.webp';
import e from '../../../../../assets/worldShaping/terrain/fate/canopy/grove-0.webp';
import f from '../../../../../assets/worldShaping/terrain/fate/canopy/grove-1.webp';
import g from '../../../../../assets/worldShaping/terrain/fate/canopy/grove-2.webp';
import h from '../../../../../assets/worldShaping/terrain/fate/canopy/grove-3.webp';

const sprites: HTMLImageElement[] = [],
  shadows: HTMLCanvasElement[] = [];

let pending: Promise<void[]> | undefined;
export function loadGroves() {
  return (pending ??= Promise.all(
    [a, b, c, d, e, f, g, h].map(async (src, i) => {
      const image = new Image();
      image.src = src;
      await image.decode();
      sprites[i] = image;
      const shadow = document.createElement('canvas');
      shadow.width = image.width;
      shadow.height = image.height;
      const ctx = terrainContext(shadow);
      ctx.drawImage(image, 0, 0);
      ctx.globalCompositeOperation = 'source-in';
      ctx.fillStyle = 'rgba(63,28,36,.23)';
      ctx.fillRect(0, 0, shadow.width, shadow.height);
      shadows[i] = shadow;
    }),
  ));
}

// The open crescent and the gnarled elder have conspicuous silhouettes.
const palette = [4, 5, 2, 7, 3, 1, 4, 5, 2, 7, 3, 4, 5, 0, 6];

function variant(seed: number) {
  return palette[Math.floor(seed * palette.length)];
}

function ratio(seed: number) {
  const image = sprites[variant(seed)];
  return image.naturalHeight / image.naturalWidth;
}

export function makeLayer(world: Parameters<typeof collectPlacements>[0]) {
  const accepted: (GrovePlacement & { id: number })[] = [];
  const bySize = collectPlacements(world, ratio).sort((a, b) => b.width - a.width);
  for (const p of bySize) {
    const nearby = accepted.filter((n) => Math.abs(n.x - p.x) < 3.5 && Math.abs(n.y - p.y) < 2.5);
    const preferred = variant(p.seed);
    let best,
      score = Infinity;
    for (let id = 0; id < sprites.length; id++) {
      const im = sprites[id],
        aspect = im.naturalHeight / im.naturalWidth;
      const width = Math.min(p.width, p.height / aspect);
      let cost =
        (id === preferred ? -0.34 : 0) +
        0.24 * Math.abs(Math.sin(477 * p.seed + id * 24.7)) +
        (1 - width / p.width) * 1.6;
      if (id === 0 || id === 6) cost += id === preferred ? 0.19 : 1.45;
      for (const n of nearby) {
        if (n.id !== id) continue;
        const distance = Math.hypot(n.x - p.x, (n.y - p.y) * 1.35);
        cost += (id === 0 || id === 6 ? 2.3 : 0.96) / Math.max(0.2, distance * distance);
      }
      if (cost < score) {
        best = { ...p, id, width, height: width * aspect };
        score = cost;
      }
    }
    if (best) accepted.push(best);
  }
  const placements = accepted.sort((a, b) => a.y + a.height * 0.5 - (b.y + b.height * 0.5));
  return (ctx: CanvasRenderingContext2D) => {
    const t = ctx.getTransform();
    const left = -t.e / t.a,
      top = -t.f / t.d,
      right = left + ctx.canvas.width / t.a,
      bottom = top + ctx.canvas.height / t.d;
    const visible = placements.filter(
      (p) =>
        p.x + p.width * 0.6 >= left &&
        p.x - p.width * 0.6 <= right &&
        p.y + p.height * 0.6 >= top &&
        p.y - p.height * 0.6 <= bottom,
    );
    for (const p of visible) {
      const reflected = (p.seed * 8) % 1 < 0.5;
      ctx.save();
      ctx.translate(p.x - 0.045 * p.width, p.y + p.height * 0.47);
      ctx.scale(reflected ? -1 : 1, 1);
      ctx.drawImage(shadows[p.id], -0.5 * p.width, -0.64 * p.height, p.width, 0.65 * p.height);
      ctx.restore();
    }
    for (const p of visible) {
      const x = p.x - p.width / 2,
        y = p.y - p.height / 2;
      const im = sprites[p.id];
      if ((p.seed * 8) % 1 < 0.5) {
        ctx.save();
        ctx.translate(x + p.width, y);
        ctx.scale(-1, 1);
        ctx.drawImage(im, 0, 0, p.width, p.height);
        ctx.restore();
      } else ctx.drawImage(im, x, y, p.width, p.height);
    }
  };
}
