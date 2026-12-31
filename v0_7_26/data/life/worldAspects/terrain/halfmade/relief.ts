import type { Relief, Site } from '../../../../../screens/worldShaping/terrain/drawing';
import { terrainContext } from '../../../../../screens/worldShaping/terrain/canvas';
import { atlasImage } from '../../../../../screens/worldShaping/terrain/image';
import bedsURL from '../../../../../assets/worldShaping/terrain/halfmade/terrace-beds.webp';
import formations from '../../../../../assets/worldShaping/terrain/halfmade/terrace-registry.json';
import { center, random } from '../../../../../screens/worldShaping/terrain/hex';
import { scenePitch } from '../../../../../util/worldSceneSite';
import { finishAt } from './boundary';

const pixelsPerUnit = 168;

function fitFormations(cells: Site[]) {
  const available = new Map(cells.map((cell) => [cell.key, cell]));
  const candidates: {
    form: number[][];
    footprint: Site[];
    dq: number;
    dr: number;
    score: number;
  }[] = [];
  for (const first of cells) {
    for (let id = 0; id < formations.length; id++) {
      const form = formations[id];
      const dq = first.q - form[0][0],
        dr = first.r - form[0][1];
      const footprint = form.map(([q, r]) => available.get(q + dq + ',' + (r + dr)));
      if (!footprint.every((cell) => cell !== undefined)) continue;
      const [x, z] = center({ q: form[0][0], r: form[0][1] });
      const difference = Math.abs(finishAt(...first.xy) - finishAt(x, z * scenePitch));
      const score = (dq === 0 && dr === 0 ? 2 : 0) - difference + random(first, id + 180) * 0.16;
      candidates.push({ form, footprint, dq, dr, score });
    }
  }
  candidates.sort((a, b) => b.form.length - a.form.length || b.score - a.score);
  const occupied = new Set();
  return candidates.filter(({ footprint }) => {
    if (footprint.some((cell) => occupied.has(cell))) return false;
    for (const cell of footprint) occupied.add(cell);
    return true;
  });
}

// The artist's original plates include the color falloff across the escarpment.
// Moving a complete formation adjusts the topsoil to its new part of the meadow.
function relocatePigment(atlas: HTMLImageElement, plate, dx: number, dy: number) {
  const [, , u, v, w, h, left, top] = plate;
  const bitmap = document.createElement('canvas');
  bitmap.width = w;
  bitmap.height = h;
  const ctx = terrainContext(bitmap);
  ctx.drawImage(atlas, u, v, w, h, 0, 0, w, h);
  const image = ctx.getImageData(0, 0, w, h);
  const rgba = image.data;
  for (let row = 0; row < h; row++) {
    const y = top + row / pixelsPerUnit;
    for (let col = 0; col < w; col++) {
      const i = 4 * (row * w + col);
      if (!rgba[i + 3]) continue;
      const x = left + col / pixelsPerUnit;
      const before = finishAt(x, y),
        after = finishAt(x + dx, y + dy);
      const value = 0.27 * rgba[i] + 0.65 * rgba[i + 1] + 0.08 * rgba[i + 2];
      const grass = Math.max(0, Math.min(1, (rgba[i + 1] - rgba[i + 2] - 6) / 48));
      const chalk = Math.max(0, Math.min(1, (value - 143) / 51));
      const cover = 0.85 * (after - before) * (after > before ? chalk : grass);
      rgba[i] -= cover * 43;
      rgba[i + 1] -= cover * 29;
      rgba[i + 2] -= cover * 84;
    }
  }
  ctx.putImageData(image, 0, 0);
  return bitmap;
}

export async function makeRelief(world: { cells: Site[] }) {
  const cells = world.cells.filter((cell) => cell.terrain === 'unfinishedScarp');
  if (!cells.length) return [];
  const beds = await atlasImage(bedsURL);
  const props: Relief[] = [];

  // A matched formation is one continuous painting. Its pixels belong to
  // the hex beneath their foot, so neighboring claims and actors sort normally.
  for (const { form, footprint, dq, dr } of fitFormations(cells)) {
    const [dx, dz] = center({ q: dq, r: dr }),
      dy = dz * scenePitch;
    for (let i = 0; i < form.length; i++) {
      const plate = form[i],
        cell = footprint[i];
      const [, , u, v, w, h, sourceLeft, sourceTop] = plate;
      const left = sourceLeft + dx,
        top = sourceTop + dy;
      const width = w / pixelsPerUnit,
        height = h / pixelsPerUnit;
      const relocated = dq || dr ? relocatePigment(beds, plate, dx, dy) : null;
      props.push({
        owner: cell.key,
        cell,
        art: 'unfinishedScarp',
        x: left + width / 2,
        z: (top + height) / scenePitch,
        sortZ: cell.xy[1] / scenePitch,
        width,
        height,
        draw(ctx: CanvasRenderingContext2D) {
          if (relocated) ctx.drawImage(relocated, left, top, width, height);
          else ctx.drawImage(beds, u, v, w, h, left, top, width, height);
        },
      });
    }
  }
  return props;
}
