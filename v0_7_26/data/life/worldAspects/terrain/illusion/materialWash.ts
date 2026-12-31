import type { Site } from '../../../../../screens/worldShaping/terrain/drawing';
import { terrainContext } from '../../../../../screens/worldShaping/terrain/canvas';
import { center } from '../../../../../screens/worldShaping/terrain/hex';
import { scenePitch } from '../../../../../util/worldSceneSite';
import { perimeter } from '../../../../../screens/worldShaping/terrain/perimeter';
import shaleURL from '../../../../../assets/worldShaping/terrain/illusion/underpaint-basin-shale.webp';

async function read(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

function canvas(w: number, h: number) {
  const surface = document.createElement('canvas');
  surface.width = w;
  surface.height = h;
  return surface;
}

function materialMask(world, rect, belongs) {
  const { x, y, w, h } = rect;
  const res = 16,
    width = Math.ceil(w * res),
    height = Math.ceil(h * res);
  const alpha = new Uint8ClampedArray(width * height * 4);
  const qMin = Math.min(...world.cells.map((c) => c.q)),
    qMax = Math.max(...world.cells.map((c) => c.q));
  const rMin = Math.min(...world.cells.map((c) => c.r)),
    rMax = Math.max(...world.cells.map((c) => c.r));
  const stride = rMax - rMin + 1;
  const tags = new Uint8Array((qMax - qMin + 1) * stride);
  for (const c of world.cells) {
    if (c.hasGround === false) continue;
    tags[(c.q - qMin) * stride + c.r - rMin] = belongs(c) ? 2 : 1;
  }
  const lookup = (q: number, r: number) =>
    r < rMin || r > rMax || q < qMin || q > qMax ? 0 : tags[(q - qMin) * stride + r - rMin];
  const hexHeight = Math.sqrt(3) * scenePitch;
  for (let j = 0; j < height; j++) {
    const py = y + ((j + 0.5) * h) / height;
    for (let i = 0; i < width; i++) {
      const px = x + ((i + 0.5) * w) / width;
      const wx = px + 0.4 * Math.sin(py * 0.76 + px * 0.32) + 0.14 * Math.cos(px * 1.7 - py * 1.33);
      const wy =
        (py + 0.25 * Math.sin(px * 0.85 - py * 0.57) + 0.11 * Math.cos(px * 1.76 + py * 1.27)) /
        hexHeight;
      const q0 = Math.round(wx / 1.5);
      let meadow = 0,
        mineral = 0;
      // Blend the ground pigments over several neighbours in map space.
      // Terrain ownership and all feature outlines still use their exact hexes.
      for (let q = q0 - 2; q <= q0 + 2; q++) {
        const r0 = Math.round(wy - q * 0.5);
        for (let r = r0 - 2; r <= r0 + 2; r++) {
          const type = lookup(q, r);
          if (!type) continue;
          const dx = 1.5 * q - wx,
            dz = (r + q * 0.5 - wy) * Math.sqrt(3);
          const influence = 1 - (dx * dx + dz * dz) / 12.25;
          if (influence <= 0) continue;
          const weight = influence ** 3;
          if (type === 1) meadow += weight;
          if (type === 2) mineral += weight;
        }
      }
      const total = meadow + mineral;
      if (!total) continue;
      alpha[(j * width + i) * 4 + 3] = Math.round((255 * mineral) / total);
    }
  }
  const mask = canvas(width, height);
  terrainContext(mask).putImageData(new ImageData(alpha, width, height), 0, 0);
  return mask;
}

export interface MineralCell extends Omit<Site, 'terrain'> {
  biome: string;
  near: MineralCell[];
}
export async function makeMaterialWash(world: { cells: MineralCell[]; hardBiomeEdges: boolean }) {
  const shale = await read(shaleURL);
  const centres = world.cells.map(center);
  const x = Math.floor(Math.min(...centres.map((p) => p[0])) - 1),
    y = Math.floor(Math.min(...centres.map((p) => p[1])) * scenePitch - 1);
  const w = Math.ceil(Math.max(...centres.map((p) => p[0])) + 1) - x,
    h = Math.ceil(Math.max(...centres.map((p) => p[1])) * scenePitch + 1) - y;
  const belongs = (c) => c.biome === 'illusion';
  const area = world.hardBiomeEdges
    ? perimeter(world.cells.filter(belongs), 'illusion').area
    : null;
  const colours = canvas(w * 68, h * 68),
    ctx = terrainContext(colours);
  ctx.fillStyle = '#c3b8c9';
  ctx.fillRect(0, 0, colours.width, colours.height);
  ctx.save();
  ctx.setTransform(68, 0, 0, 68, -x * 68, -y * 68);
  ctx.globalAlpha = 0.69;
  ctx.drawImage(shale, -40, -26, 80, 52);
  ctx.restore();
  if (!area) {
    const mask = materialMask(world, { x, y, w, h }, belongs);
    ctx.globalCompositeOperation = 'destination-in';
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(mask, 0, 0, colours.width, colours.height);
  }
  return (ctx: CanvasRenderingContext2D) => {
    ctx.save();
    if (area) ctx.clip(area);
    ctx.drawImage(colours, x, y, w, h);
    ctx.restore();
  };
}
