import type { Point } from '../../../../../screens/worldShaping/terrain/drawing';
import type { PaintCell } from '../../../../../screens/worldShaping/terrain/province';
import shaleURL from '../../../../../assets/worldShaping/terrain/illusion/flats-painted-shale.webp';
import cleavageURL from '../../../../../assets/worldShaping/terrain/illusion/flats-cleavage.webp';
import shelvesURL from '../../../../../assets/worldShaping/terrain/illusion/flats-illusion-shelves.webp';
import { atlasImage } from '../../../../../screens/worldShaping/terrain/image';
let shale, cleavage, shelves;
export async function flatsReady() {
  [shale, cleavage, shelves] = await Promise.all(
    [shaleURL, cleavageURL, shelvesURL].map((url: string) => atlasImage(url)),
  );
}

// Both layers use the game's own painted stone. Horizontal brushwork and small
// shale chips are from desertShale, foliated seams from the mine's slate,
// and the inked mineral cleavages from the existing highlandSlate ground.
function random(q: number, r: number, salt: number) {
  let n = Math.imul(q + 119, 73856093) ^ Math.imul(r - 73, 19349663) ^ Math.imul(salt, 374761393);
  n = Math.imul(n ^ (n >>> 16), 2246822519);
  return ((n ^ (n >>> 13)) >>> 0) / 4294967296;
}

// Low, layered exposures from the foreground of the Inner World Illusion painting.
// They collect at crystal toes, with the occasional outcrop in an open flat.
function paintDeposit(
  ctx: CanvasRenderingContext2D,
  cell: PaintCell & { maze?: boolean },
  xy: Point,
  sample,
  deposit: number,
  direction,
) {
  if (!cell.near || cell.terrain === 'mirror' || cell.terrain === 'pillar') return;
  const wall = cell.terrain === 'crystal';
  const edges = cell.near.filter((n) => n?.terrain === (wall ? 'plain' : 'crystal'));
  const probability = edges.length
    ? wall
      ? 0.72
      : 0.22 + deposit * 0.46
    : Math.max(0, deposit - 0.47) * 0.39;
  if (sample(418) >= probability) return;
  const toward = edges[Math.floor(sample(251) * edges.length)];
  const pull = wall ? 0.37 : cell.maze ? 0.42 : 0.23;
  const dx = toward ? (toward.xy[0] - xy[0]) * pull : 0;
  const dy = toward ? (toward.xy[1] - xy[1]) * pull : 0;
  const px = xy[0] + dx + (sample(311) - 0.5) * 0.43;
  const py = xy[1] + dy + (sample(312) - 0.5) * 0.26;
  const spread = 0.78 + 0.69 * sample(773);
  const lobes = 1 + (sample(99) > 0.23 ? 1 : 0) + (sample(21) > 0.69 ? 1 : 0);
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(direction + (sample(315) - 0.5) * 0.31);
  for (let i = 0; i < lobes; i++) {
    const variant = Math.floor(sample(316 + i) * 6);
    const size = spread * (i === 0 ? 1 : 0.36 + sample(319 + i) * 0.29);
    const x = i === 0 ? 0 : (sample(322 + i) - 0.5) * spread * 0.85;
    const y = i === 0 ? 0 : spread * (0.047 + sample(325 + i) * 0.074) * (i === 1 ? 1 : -1);
    const height = size * (0.25 + sample(328 + i) * 0.09);
    ctx.save();
    ctx.translate(x, y);
    if (sample(332 + i) < 0.5) ctx.scale(-1, 1);
    ctx.globalAlpha *= i === 0 ? 0.9 : 0.73;
    ctx.drawImage(
      shelves,
      (variant % 3) * 240,
      Math.floor(variant / 3) * 96,
      240,
      96,
      -size / 2,
      -height / 2,
      size,
      height,
    );
    const crack = Math.floor(sample(334 + i) * 6);
    ctx.globalAlpha *= 0.58;
    ctx.drawImage(cleavage, crack * 108, 0, 108, 56, -size * 0.26, 0, size * 0.43, height * 0.28);
    ctx.restore();
  }
  ctx.restore();
}

export function drawFlat(
  ctx: CanvasRenderingContext2D,
  cell: PaintCell & { maze?: boolean },
  xy: Point,
) {
  if (!shale.naturalWidth || !cleavage.naturalWidth || !shelves.naturalWidth) return;
  const [x, y] = xy;
  const sample = (seed: number) => random(cell.q, cell.r, seed);
  const deposit =
    0.5 + 0.26 * Math.sin(x * 0.29 + Math.sin(y * 0.47)) + 0.2 * Math.cos(y * 0.65 - x * 0.13);
  const px = x + (sample(32) - 0.5) * 0.83;
  const py = y + (sample(115) - 0.5) * 0.43;
  const direction = Math.sin(y * 0.48 + x * 0.22) * 0.14;
  const wash = Math.floor(sample(21) * 8);
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(direction);

  const w = 0.53 + sample(71) * 0.74;
  const h = 0.17 + sample(19) * 0.2;
  ctx.globalAlpha *= 0.14 + deposit * 0.22;
  ctx.drawImage(
    shale,
    (wash % 4) * 128,
    64 + Math.floor(wash / 4) * 80,
    128,
    76,
    -w / 2,
    -h / 2,
    w,
    h,
  );
  ctx.restore();

  paintDeposit(ctx, cell, xy, sample, deposit, direction);
  if (sample(65) > 0.09 + deposit * 0.42) return;
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(direction + (sample(13) - 0.5) * 0.13);
  const variant = Math.floor(sample(85) * 4);
  const breadth = 0.25 + sample(215) * 0.4;
  const depth = breadth * (0.23 + 0.08 * sample(99));
  ctx.globalAlpha *= 0.43 + deposit * 0.37;
  ctx.drawImage(
    cleavage,
    Math.floor(sample(177) * 6) * 108,
    0,
    108,
    56,
    -breadth / 2,
    -depth / 2,
    breadth,
    depth,
  );
  if (sample(52) < 0.48) {
    ctx.save();
    ctx.globalAlpha *= 0.54;
    ctx.drawImage(
      shale,
      variant * 128,
      224,
      128,
      30,
      -breadth * 0.32,
      -0.015,
      breadth * 0.66,
      depth * 0.45,
    );
    ctx.restore();
  }

  // A few slivers lying along the outcrop give close views a scale reference.
  // Keep most of the centre of each clearing free for roads and foundations.
  if (sample(25) < 0.65) {
    const chips = [0, 1, 2, 3, 5, 6, 7];
    const count = sample(73) > 0.7 ? 3 : 1;
    ctx.globalAlpha *= 0.76;
    for (let i = 0; i < count; i++) {
      const chip = chips[Math.floor(sample(51 + i) * chips.length)];
      const size = (0.043 + sample(102 + i) * 0.08) * (i ? 0.73 : 1);
      const dx = (sample(i + 86) - 0.5) * breadth * 0.82;
      const dy = (sample(i + 95) - 0.5) * depth * 0.8;
      ctx.drawImage(shale, chip * 64, 0, 64, 64, dx - size / 2, dy - size / 2, size, size);
    }
  }
  ctx.restore();
}
