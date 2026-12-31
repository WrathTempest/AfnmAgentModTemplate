import type {
  WorldAtlas,
  WorldWaterEffect,
  WorldWaterPlume,
  WorldWaterTransition,
} from '../../../types/worldAspectRendering';
import { scenePitch } from '../../../util/worldSceneSite';
import { terrainContext } from '../../../screens/worldShaping/terrain/canvas';

function noise(x: number, y: number) {
  const value = (i: number, j: number) => {
    const a = Math.imul(i, 73856093) ^ Math.imul(j, 19349663);
    return Math.imul(a ^ (a >>> 16), 2246822519) / 2147483648;
  };
  const i = Math.floor(x),
    j = Math.floor(y);
  const u = x - i,
    v = y - j;
  const tx = u * u * (3 - 2 * u),
    ty = v * v * (3 - 2 * v);
  const a = value(i, j) * (1 - tx) + value(i + 1, j) * tx;
  const b = value(i, j + 1) * (1 - tx) + value(i + 1, j + 1) * tx;
  return a * (1 - ty) + b * ty;
}

// Use the two cloud strips at the top and bottom of the atlas. Clear neighbouring
// artwork so that filtering at the edge of a strip never picks it up.
function cloudBanks(tint: string) {
  const cache = new WeakMap<WorldAtlas, HTMLCanvasElement>();
  return (art: WorldAtlas) => {
    const known = cache.get(art);
    if (known) return known;
    const cloud = art.getImage('rain-cloud');
    const atlas = document.createElement('canvas');
    atlas.width = cloud.width;
    atlas.height = cloud.height;
    const ink = terrainContext(atlas);
    ink.drawImage(cloud, 0, 0);
    ink.globalCompositeOperation = 'source-atop';
    ink.fillStyle = tint;
    ink.fillRect(0, 0, atlas.width, atlas.height);
    ink.scale(atlas.width / 1254, atlas.height / 1254);
    ink.clearRect(0, 360, 1254, 564);
    ink.clearRect(590, 920, 670, 61);
    ink.clearRect(756, 980, 504, 61);
    cache.set(art, atlas);
    return atlas;
  };
}

interface Column {
  layer: ReturnType<typeof cloudBanks>;
  count: number;
  speed: number;
  sway: number;
  width(age: number): number;
  drift(age: number): number;
  rise(age: number): number;
  rotation(age: number): number;
  opacity(age: number, fade: number): number;
}

function column(x: number, y: number, size: number, style: Column): WorldWaterEffect {
  const corner = Math.hypot(0.5, 0.123);
  const phase = Math.abs(y) * 0.073;
  const reach = style.width(1) * size * corner;
  const drift = style.drift(1);
  const rise = style.rise(1);
  return (ctx, art, seconds) => {
    const m = ctx.getTransform();
    const left = (-1 - m.e) / m.a,
      right = (ctx.canvas.width + 1 - m.e) / m.a;
    const top = (-1 - m.f) / m.d,
      bottom = (ctx.canvas.height + 1 - m.f) / m.d;
    // A vent outside the viewport may still have smoke drifting into it.
    if (
      x + ((Math.max(0, drift) + 9) * size) / scenePitch + reach < left ||
      x + ((Math.min(0, drift) - 9) * size) / scenePitch - reach > right ||
      y + style.sway * size + reach < top ||
      y - (rise + style.sway) * size - reach > bottom
    )
      return;

    const layer = style.layer(art);
    const clock = seconds * style.speed;
    for (let i = 0; i < style.count; i++) {
      const u = (i / style.count + clock + phase) % 1;
      const width = size * style.width(u);
      const radius = width * corner;
      const px = x + (size * (style.drift(u) + 9 * Math.sin(i * 5.1 + u * 2))) / scenePitch;
      const py = y + size * (-style.rise(u) + Math.sin(32 * i) * u * style.sway);
      if (px + radius < left || px - radius > right || py + radius < top || py - radius > bottom)
        continue;
      const high = i % 2 === 0;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(style.rotation(u));
      ctx.globalAlpha = style.opacity(u, Math.sin(Math.PI * u) ** 1.3);
      ctx.drawImage(
        layer,
        0,
        high ? 0 : layer.height * 0.74,
        layer.width,
        layer.height * (high ? 0.28 : 0.26),
        -width * 0.5,
        -width * 0.123,
        width,
        width * 0.229,
      );
      ctx.restore();
    }
  };
}

export function steam(tint: string, baseSize: number): WorldWaterTransition['create'] {
  const layer = cloudBanks(tint);
  return ({ x, y, span }) => {
    const projected = x * scenePitch;
    const draft = noise(projected / 126, y / 97);
    const breadth = 0.88 + 0.32 * span + 0.32 * noise(y / 70, projected / 82);
    const size = baseSize + 0.225 * span + 0.07 * noise(projected / 65, y / 79 + 3.5);
    return column(x, y, size, {
      layer,
      count: Math.round(6 + size * 8),
      speed: 0.092,
      sway: 17,
      width: (u) => breadth * (27 + 178 * u),
      drift: (u) => (-70 + 54 * draft) * u * u,
      rise: (u) => (111 + 33 * draft) * u,
      rotation: (u) => 0.89 + 0.29 * draft - u * 0.74,
      opacity: (u, fade) => 0.56 * (1 - u) * (0.81 + fade),
    });
  };
}

export function ash(tint: string, fullSizeCells: number): WorldWaterPlume['create'] {
  const layer = cloudBanks(tint);
  return ({ x, y, cells }) => {
    const size = Math.min(1, Math.sqrt(cells / fullSizeCells));
    return column(x, y, size, {
      layer,
      count: 12,
      speed: 0.037,
      sway: 38,
      width: (u) => 59 + 345 * u,
      drift: (u) => -365 * size * u,
      rise: (u) => 201 * Math.sqrt(u),
      rotation: (u) => 0.21 + u * 0.09,
      opacity: (_u, fade) => 0.27 * size * fade,
    });
  };
}
