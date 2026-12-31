import type { ForgeCell } from './surface';
import { terrainContext } from '../../../../../screens/worldShaping/terrain/canvas';
import { atlasImage } from '../../../../../screens/worldShaping/terrain/image';
import toePigment from '../../../../../assets/worldShaping/terrain/tempering/iron/weld.webp';
import { scenePitch } from '../../../../../util/worldSceneSite';

// Crushed scale collects in the saddle between adjoining outcrops. Carry
// the oxide from the foot of the painted relief through the whole fold.
export async function makeFoldBeds(world: { cells: ForgeCell[] }) {
  const image = await atlasImage(toePigment);
  const source = document.createElement('canvas');
  source.width = image.width;
  source.height = image.height;
  const ink = terrainContext(source);
  ink.drawImage(image, 0, 0);
  const pixels = ink.getImageData(0, 0, image.width, image.height).data;
  let r = 0,
    g = 0,
    b = 0,
    weight = 0;
  for (let y = Math.floor(image.height * 0.63); y < image.height; y += 2) {
    for (let x = 0; x < image.width; x += 2) {
      const k = (y * image.width + x) * 4;
      if (pixels[k + 3] < 230 || pixels[k] < pixels[k + 2] + 8) continue;
      r += pixels[k];
      g += pixels[k + 1];
      b += pixels[k + 2];
      weight++;
    }
  }
  const colour = weight ? [r / weight, g / weight, b / weight] : [128, 99, 87];
  const groups = new Map();
  for (const c of world.cells.filter((c) => c.terrain === 'temperingIron')) {
    if (!groups.has(c.forgeRange)) groups.set(c.forgeRange, []);
    groups.get(c.forgeRange).push(c);
  }
  const beds: { x: number; y: number; w: number; h: number; paper: HTMLCanvasElement }[] = [];
  for (const cells of groups.values()) {
    const x = Math.min(...cells.map((c) => c.xy[0])) - 1.12,
      y = Math.min(...cells.map((c) => c.xy[1])) - 0.7;
    const w = Math.max(...cells.map((c) => c.xy[0])) + 1.12 - x,
      h = Math.max(...cells.map((c) => c.xy[1])) + 0.74 - y;
    const edges: number[][] = [];
    for (const c of cells) {
      for (const n of c.near) {
        if (!n || n.forgeRange !== c.forgeRange || n.key < c.key) continue;
        const dx = n.xy[0] - c.xy[0],
          dy = (n.xy[1] - c.xy[1]) / scenePitch;
        edges.push([c.xy[0], c.xy[1] / scenePitch, dx, dy, dx * dx + dy * dy]);
      }
    }
    const paper = document.createElement('canvas'),
      density = 68;
    paper.width = Math.ceil(w * density);
    paper.height = Math.ceil(h * density);
    const ctx = terrainContext(paper),
      paint = ctx.createImageData(paper.width, paper.height);
    for (let j = 0; j < paper.height; j++)
      for (let i = 0; i < paper.width; i++) {
        const px = x + (i + 0.5) / density,
          pz = (y + (j + 0.5) / density - 0.085) / scenePitch;
        let d2 = Infinity;
        for (const [cx, cz, dx, dz, sq] of edges) {
          const u = Math.max(0, Math.min(1, ((px - cx) * dx + (pz - cz) * dz) / sq));
          d2 = Math.min(d2, (px - cx - u * dx) ** 2 + (pz - cz - u * dz) ** 2);
        }
        const grain =
          0.5 + 0.22 * Math.sin(px * 2.73 + pz * 0.86) + 0.14 * Math.cos(px * 3.12 - pz * 4.79);
        const t = Math.min(1, Math.sqrt(d2) / (0.79 + 0.34 * grain)),
          coverage = (1 - t * t) ** 2;
        const k = (j * paper.width + i) * 4;
        for (let channel = 0; channel < 3; channel++)
          paint.data[k + channel] = colour[channel] * (0.78 + 0.16 * grain);
        paint.data[k + 3] = 155 * coverage;
      }
    ctx.putImageData(paint, 0, 0);
    beds.push({ x, y, w, h, paper });
  }
  return (ctx: CanvasRenderingContext2D) => {
    for (const bed of beds) ctx.drawImage(bed.paper, bed.x, bed.y, bed.w, bed.h);
  };
}
