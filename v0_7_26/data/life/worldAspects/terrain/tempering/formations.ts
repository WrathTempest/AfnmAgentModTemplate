import type { ForgeCell } from './surface';
import type { Scenery, Site } from '../../../../../screens/worldShaping/terrain/drawing';
import { atlasImage } from '../../../../../screens/worldShaping/terrain/image';
import weldURL from '../../../../../assets/worldShaping/terrain/tempering/iron/weld.webp';
import fissureURL from '../../../../../assets/worldShaping/terrain/tempering/iron/fissure.webp';
import finURL from '../../../../../assets/worldShaping/terrain/tempering/iron/promontory.webp';
import saddleURL from '../../../../../assets/worldShaping/terrain/tempering/iron/valley.webp';
import weldHeat from '../../../../../assets/worldShaping/terrain/tempering/iron/weld-heat.webp';
import fissureHeat from '../../../../../assets/worldShaping/terrain/tempering/iron/fissure-heat.webp';
import finHeat from '../../../../../assets/worldShaping/terrain/tempering/iron/promontory-heat.webp';
import saddleHeat from '../../../../../assets/worldShaping/terrain/tempering/iron/valley-heat.webp';
import overthrustURL from '../../../../../assets/worldShaping/terrain/tempering/iron/overthrust.webp';
import twinsURL from '../../../../../assets/worldShaping/terrain/tempering/iron/twins.webp';
import overthrustHeat from '../../../../../assets/worldShaping/terrain/tempering/iron/overthrust-heat.webp';
import twinsHeat from '../../../../../assets/worldShaping/terrain/tempering/iron/twins-heat.webp';
import { scenePitch } from '../../../../../util/worldSceneSite';
import { distance, random } from '../../../../../screens/worldShaping/terrain/hex';

const forms = [
  { url: weldURL, heat: weldHeat, anchor: 0.74 },
  { url: fissureURL, heat: fissureHeat, anchor: 0.73 },
  { url: finURL, heat: finHeat, anchor: 0.76 },
  { url: saddleURL, heat: saddleHeat, anchor: 0.72 },
  { url: overthrustURL, heat: overthrustHeat, anchor: 0.78 },
  { url: twinsURL, heat: twinsHeat, anchor: 0.78 },
];

async function loadForm(form) {
  const [image, heat] = await Promise.all(
    [form.url, form.heat].map(async (url: string) => {
      const painting = await atlasImage(url);
      return painting;
    }),
  );
  return { ...form, image, heat };
}

export async function makeFormations(world: { cells: ForgeCell[] }) {
  const palette = await Promise.all(forms.map(loadForm));
  const cells = world.cells.filter(
    (c): c is ForgeCell & { forgeHeight: number; forgeRange: number } =>
      c.terrain === 'temperingIron' &&
      !c.poi &&
      c.forgeHeight !== undefined &&
      c.forgeRange !== undefined,
  );
  const planned: { cell: Site; kind: number; prop: Scenery }[] = [];
  const seenRanges = new Set();
  for (const c of cells.slice().sort((a, b) => b.forgeHeight - a.forgeHeight || a.q - b.q)) {
    const neighbours = c.near.filter(
      (n): n is ForgeCell => !!n && n.terrain === c.terrain && n.forgeRange === c.forgeRange,
    );
    // The sheets interlock at a consistent geological scale. At a terminal
    // spur shift the foot inwards so its low toes stay in the mapped ridge.
    const left = neighbours.some((n) => n.q < c.q),
      right = neighbours.some((n) => n.q > c.q);
    const summit = !seenRanges.has(c.forgeRange);
    seenRanges.add(c.forgeRange);
    const tallFold =
      summit &&
      c.forgeHeight > 0.92 &&
      neighbours.length > 1 &&
      planned.every((other) => other.kind < 4 || distance(other.cell, c) > 4);
    const width = (left || right ? 2.65 : 2.13) + 0.16 * c.forgeHeight;
    const x = c.xy[0] + ((right ? 1 : 0) - (left ? 1 : 0)) * (width * 0.5 - 0.99);
    const y = c.xy[1];
    const crest = c.forgeHeight > 0.86;
    const preference = crest ? [2, 1, 3, 0] : [0, 3, 1, 2];
    const score = (i: number) =>
      preference.indexOf(i) * 0.48 +
      random(c, 816 + i) * 0.28 +
      planned.reduce((cost, other) => {
        if (other.kind !== i) return cost;
        const d = Math.max(1, distance(c, other.cell));
        return cost + (d < 4 ? 3.2 / (d * d) : 0);
      }, 0);
    const kind = tallFold
      ? 4 + (c.forgeRange % 2)
      : preference.slice().sort((a, b) => score(a) - score(b))[0];
    const { image, heat, anchor } = palette[kind];
    const height = (width * image.height) / image.width;
    // Toe lines lean diagonally on the original page; they grow down the
    // ridge slope, with isolated folds occasionally reversing at the saddle.
    const next = neighbours
      .slice()
      .sort((a, b) => Math.abs(b.q - c.q) - Math.abs(a.q - c.q) || a.q - b.q)[0];
    const flip =
      next && next.q !== c.q ? (next.xy[0] - c.xy[0]) * (next.xy[1] - y) > 0 : random(c, 923) < 0.5;
    const top = y + 0.1 - anchor * height,
      bottom = top + height;
    const phase = 0.83 * c.q + 0.49 * c.r;
    const prop = {
      x,
      z: bottom / scenePitch,
      sortZ: (y + 0.08) / scenePitch,
      width,
      height,
      owner: c.key,
      draw(ctx: CanvasRenderingContext2D, scale, sec = 0) {
        ctx.save();
        ctx.translate(x, top);
        if (flip) ctx.scale(-1, 1);
        ctx.drawImage(image, -width * 0.5, 0, width, height);
        ctx.globalAlpha *=
          0.61 + 0.25 * Math.sin(sec * 0.39 + phase) + 0.07 * Math.sin(sec * 0.78 + 2 * phase);
        ctx.drawImage(heat, -width * 0.5, 0, width, height);
        ctx.restore();
      },
    };
    planned.push({ cell: c, kind, prop });
  }
  return planned.map((s) => s.prop);
}
