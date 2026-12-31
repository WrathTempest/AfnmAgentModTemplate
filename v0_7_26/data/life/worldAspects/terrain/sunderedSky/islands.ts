import type { TerrainSurvey } from '../../../../../screens/worldShaping/terrain/province';
import type { Site } from '../../../../../screens/worldShaping/terrain/drawing';
import { terrainContext } from '../../../../../screens/worldShaping/terrain/canvas';
import cliffURL from '../../../../../assets/worldShaping/terrain/sunderedSky/island-cliffs.webp';
import stoneURL from '../../../../../assets/worldShaping/terrain/sunderedSky/island-stone.webp';
import { offsets, random } from '../../../../../screens/worldShaping/terrain/hex';
import { scenePitch } from '../../../../../util/worldSceneSite';

interface RuinCell extends Site {
  biome: string;
  near: (RuinCell | undefined)[];
  fracture?: boolean;
}
interface RuinEdge {
  start: number[];
  prev?: RuinEdge;
  cell: RuinCell;
  a: number[];
  b: number[];
  join: boolean;
  i: number;
  line: number[][];
}
const resolution = 96;

const pointKey = ([x, y]: number[]) => Math.round(x * 1000) + ',' + Math.round(y * 1000);

const mix = (a, b, t: number) => a.map((v, i) => v + (b[i] - v) * t);

const open = (cell) => !cell || cell.terrain === 'openSky';

async function load(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

function groups(cells: RuinCell[]) {
  const remaining = new Set<RuinCell>(cells.filter((c) => !open(c)));
  const result: RuinCell[][] = [];
  for (const root of remaining) {
    const group = [root];
    remaining.delete(root);
    for (let i = 0; i < group.length; i++) {
      if (group[i].fracture) continue;
      for (const next of group[i].near) {
        if (next && !next.fracture && remaining.delete(next)) group.push(next);
      }
    }
    result.push(group);
  }
  return result;
}

function outline(group: RuinCell[]) {
  const land = new Set(group),
    edges: RuinEdge[] = [];
  for (const cell of group) {
    const shrink = cell.fracture ? 0.79 + random(cell, 82) * 0.07 : 1;
    const corners = offsets.map(([x, z]) => [
      cell.xy[0] + x * shrink,
      cell.xy[1] + z * scenePitch * shrink,
    ]);
    for (let i = 0; i < 6; i++) {
      const neighbor = cell.near[i];
      if (neighbor && land.has(neighbor)) continue;
      edges.push({
        start: corners[i],
        line: [],
        cell,
        a: corners[i],
        b: corners[(i + 1) % 6],
        join: !!neighbor && !open(neighbor) && neighbor.biome !== 'sunderedSky',
        i,
      });
    }
  }
  const following = new Map(edges.map((e) => [pointKey(e.a), e]));
  function nextEdge(edge: RuinEdge) {
    const next = following.get(pointKey(edge.b));
    if (!next) throw new Error('Open island outline.');
    return next;
  }
  for (const e of edges) {
    const next = nextEdge(e);
    next.prev = e;
  }
  for (const e of edges) {
    if (e.join || !e.prev || e.prev.join) {
      e.start = e.a;
      continue;
    }
    const t = 0.12 + 0.12 * random(e.cell, 91 + e.i);
    const rounded = mix(e.a, mix(e.prev.a, e.b, 0.5), t * 2);
    e.start = [
      rounded[0] + 0.085 * Math.sin(e.a[0] * 8.51 + e.a[1] * 7.72),
      rounded[1] + 0.065 * Math.sin(e.a[0] * 4.67 - e.a[1] * 8.22),
    ];
  }
  for (const e of edges) {
    const end = nextEdge(e).start;
    e.line = [e.start];
    if (!e.join) {
      const dx = e.b[0] - e.a[0],
        dy = e.b[1] - e.a[1],
        len = Math.hypot(dx, dy);
      for (const t of [0.19, 0.41, 0.64, 0.83]) {
        const p = mix(e.start, end, t);
        const j =
          (0.078 * Math.sin(p[0] * 9.6 + p[1] * 6.21) +
            0.039 * Math.sin(p[1] * 16.6 - p[0] * 12.2)) *
          Math.sin(t * Math.PI);
        e.line.push([p[0] - (j * dy) / len, p[1] + (j * dx) / len]);
      }
    }
    e.line.push(end);
  }
  const area = new Path2D(),
    remaining = new Set(edges);
  for (const first of remaining) {
    let e = first;
    area.moveTo(e.start[0], e.start[1]);
    while (remaining.delete(e)) {
      for (const p of e.line.slice(1)) area.lineTo(p[0], p[1]);
      e = nextEdge(e);
    }
    area.closePath();
  }
  return { area, edges };
}

function getProfiles(image: HTMLImageElement) {
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const ctx = terrainContext(canvas);
  ctx.drawImage(image, 0, 0);
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const factor = image.width / 192,
    row = 60 * factor;
  return [0, 1, 2].map((band: number) =>
    Array.from({ length: image.width }, (_, x) => {
      for (let y = 58 * factor - 1; y > 0; y--)
        if (pixels[4 * ((band * row + y) * image.width + x) + 3] > 75) return (y + 1) / factor;
      return 0;
    }),
  );
}

// Warp sections of the painted cliff along the projected edge. Register the
// bottom against the original alpha so sky light passes between its stone teeth.
function faces(ctx: CanvasRenderingContext2D, edges, cliff, profiles, silhouette, salt: number) {
  const repeat = 3.35,
    phase = salt * 1.84;
  const factor = cliff.width / 192;
  for (const e of edges) {
    if (e.join || e.b[0] >= e.a[0]) continue;
    for (let i = e.line.length - 1; i > 0; i--) {
      const [a, b] = [e.line[i], e.line[i - 1]];
      if (b[0] - a[0] < 0.001) continue;
      const slope = (b[1] - a[1]) / (b[0] - a[0]);
      let x = a[0];
      while (x < b[0] - 0.00001) {
        const tile = Math.floor((x + phase) / repeat + 0.000001);
        const stop = Math.min(b[0], (tile + 1) * repeat - phase);
        const xx = Math.max(0, ((x + phase - tile * repeat) * 192) / repeat);
        const ww = ((stop - x) * 192) / repeat;
        const band = ((tile % 3) + 3) % 3 === 0 ? 1 : 0;
        const depth =
          0.024 * (1 + 0.24 * Math.sin(tile * 1.9 + salt) + 0.11 * Math.cos(e.cell.xy[1]));
        const y = a[1] + (x - a[0]) * slope - 0.019,
          width = stop - x;
        ctx.save();
        ctx.transform(1, slope, 0, 1, x, y);
        ctx.drawImage(
          cliff,
          xx * factor,
          band * 60 * factor,
          ww * factor,
          58 * factor,
          -0.002,
          0,
          width + 0.004,
          58 * depth,
        );
        ctx.restore();
        const path = new Path2D();
        path.moveTo(x, y);
        path.lineTo(stop, y + slope * width);
        for (let sx = stop; ; sx = Math.max(x, sx - 0.016)) {
          const col = Math.min(
            cliff.width - 1,
            Math.max(0, Math.floor((xx + ((sx - x) * 192) / repeat) * factor)),
          );
          path.lineTo(sx, y + slope * (sx - x) + profiles[band][col] * depth);
          if (sx <= x) break;
        }
        path.closePath();
        silhouette.addPath(path);
        x = stop;
      }
    }
  }
}

function stroke(ctx: CanvasRenderingContext2D, points: number[][], colour: string, width: number) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const p of points.slice(1)) ctx.lineTo(p[0], p[1]);
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.stroke();
}

function floorDetail(ctx: CanvasRenderingContext2D, c) {
  const [cx, cy] = c.xy;
  // Discontinuous bedding planes split the rock in long oblique flakes.
  const count = Math.floor(random(c, 109) * 3);
  for (let i = 0; i < count; i++) {
    const k = 110 + 10 * i;
    const x = cx + (random(c, k) - 0.5) * 1.6,
      y = cy + (random(c, k + 1) - 0.5) * 0.91;
    const dir = random(c, k + 2) > 0.35 ? 1 : -1,
      len = 0.18 + 0.79 * random(c, k + 3);
    const p = [
      [x, y],
      [x + len * 0.26, y - 0.042 * dir],
      [x + len * 0.47, y - 0.036 * dir],
      [x + len * (0.5 + random(c, k + 7) * 0.21), y - (0.03 + 0.12 * random(c, k + 6)) * dir],
      [x + len, y - len * 0.18 * dir],
    ];
    ctx.beginPath();
    ctx.moveTo(p[0][0], p[0][1]);
    for (const pt of p.slice(1)) ctx.lineTo(pt[0], pt[1]);
    for (let j = p.length - 2; j > 0; j--)
      ctx.lineTo(p[j][0] - 0.006, p[j][1] + 0.007 + 0.005 * random(c, k + j));
    ctx.closePath();
    ctx.fillStyle = 'rgba(82,75,87,.34)';
    ctx.fill();
    stroke(
      ctx,
      p.slice(1, 4).map(([xx, yy]) => [xx, yy + 0.014]),
      'rgba(255,241,211,.30)',
      0.008,
    );
    if (random(c, k + 4) > 0.65)
      stroke(
        ctx,
        [p[2], [p[2][0] + 0.11, p[2][1] + 0.06], [p[2][0] + 0.29, p[2][1] + 0.075]],
        'rgba(82,75,87,.23)',
        0.013,
      );
  }
  if (c.terrain !== 'ruinCourt') return;
  // Shallow curved cuts survive in the surface of the broken courts.
  ctx.save();
  ctx.translate(cx, cy + 0.06);
  ctx.scale(1, scenePitch * 0.76);
  const offset = random(c, 184) * Math.PI;
  for (let i = 0; i < 4; i++) {
    const k = 186 + i * 3,
      start = offset + i * Math.PI * 0.55,
      end = start + 0.4 + random(c, k) * 0.58;
    const radius = 0.76 + random(c, k + 1) * 0.028;
    for (const [r, from, to] of [
      [radius, start, end],
      [radius - 0.064, start + 0.13, end - 0.13],
    ]) {
      ctx.beginPath();
      ctx.arc(0, 0, r, from, to);
      ctx.strokeStyle = 'rgba(97,86,78,.29)';
      ctx.lineWidth = 0.016;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0.013, r, from + 0.03, to - 0.03);
      ctx.strokeStyle = 'rgba(233,215,179,.50)';
      ctx.lineWidth = 0.011;
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawFloor(
  ctx: CanvasRenderingContext2D,
  stone: HTMLImageElement,
  cells: Site[],
  left: number,
  top: number,
  width: number,
  height: number,
) {
  const material = ctx.createPattern(stone, 'repeat');
  if (!material) throw new Error('Missing island texture.');
  material.setTransform(new DOMMatrix().scale(5.5 / stone.width, 3.2 / stone.height));
  ctx.fillStyle = material;
  ctx.fillRect(left, top, width, height);
  for (const c of cells) floorDetail(ctx, c);
}

// A raised province already supplies the edges and cliffs of its own islands.
export async function raisedFloor({ cells }: TerrainSurvey) {
  const stone = await load(stoneURL);
  const xs = cells.map((c) => c.xy[0]),
    ys = cells.map((c) => c.xy[1]);
  const left = Math.min(...xs) - 3,
    top = Math.min(...ys) - 3;
  return {
    draw(ctx: CanvasRenderingContext2D) {
      drawFloor(
        ctx,
        stone,
        cells,
        left,
        top,
        Math.max(...xs) + 3 - left,
        Math.max(...ys) + 3 - top,
      );
    },
  };
}

function paint(edges, cells: RuinCell[], area, stone, cliff, profiles, silhouette, salt: number) {
  const points = edges.flatMap((e) => [e.a, e.b]);
  const left = Math.floor(Math.min(...points.map((p) => p[0])) - 0.2);
  const right = Math.ceil(Math.max(...points.map((p) => p[0])) + 0.2);
  const top = Math.floor(Math.min(...points.map((p) => p[1])) - 0.2);
  const bottom = Math.ceil(Math.max(...points.map((p) => p[1])) + 1.6);
  const width = right - left,
    height = bottom - top;
  const canvas = document.createElement('canvas');
  canvas.width = width * resolution;
  canvas.height = height * resolution;
  const ctx = terrainContext(canvas);
  ctx.setTransform(resolution, 0, 0, resolution, -left * resolution, -top * resolution);
  faces(ctx, edges, cliff, profiles, silhouette, salt);
  if (area) {
    silhouette.addPath(area);
    ctx.save();
    ctx.clip(area);
    drawFloor(ctx, stone, cells, left, top, width, height);
    for (const e of edges)
      if (!e.join) {
        const front = e.b[0] < e.a[0];
        const seed = random(e.cell, 223 + e.i);
        if (front) {
          const a = e.line[0];
          const border = e.line.map((p, i: number) =>
            mix(
              p,
              e.cell.xy,
              0.012 +
                (0.06 + 0.21 * seed) * Math.max(0, Math.sin(p[0] * 3.2 + p[1] * 1.5 + i * 0.44)),
            ),
          );
          ctx.beginPath();
          ctx.moveTo(a[0], a[1]);
          for (const p of e.line.slice(1)) ctx.lineTo(p[0], p[1]);
          for (const p of border.toReversed()) ctx.lineTo(p[0], p[1]);
          ctx.closePath();
          ctx.fillStyle = 'rgba(239,224,196,' + (0.12 + 0.23 * seed) + ')';
          ctx.fill();
          for (let i = 0; i < e.line.length - 1; i++) {
            const mid = mix(e.line[i], e.line[i + 1], 0.12 + 0.65 * seed);
            if (Math.sin(mid[0] * 7 + mid[1] * 5) < 0.16) continue;
            stroke(
              ctx,
              [e.line[i], mid],
              'rgba(243,229,208,' + (0.24 + 0.44 * seed) + ')',
              0.018 + 0.021 * seed,
            );
          }
        } else stroke(ctx, e.line, 'rgba(97,94,100,.38)', 0.031);
      }
    ctx.restore();
  }
  return {
    left,
    top,
    right,
    bottom,
    draw: (ctx: CanvasRenderingContext2D) => ctx.drawImage(canvas, left, top, width, height),
  };
}

export async function makeIslands(world: Pick<TerrainSurvey, 'cells' | 'encounterGeometry'>) {
  const [cliff, stone] = await Promise.all([load(cliffURL), load(stoneURL)]);
  const profiles = getProfiles(cliff),
    silhouette = new Path2D(),
    plates: ReturnType<typeof paint>[] = [];
  const tops = new Path2D(),
    coast = new Map();
  for (const cells of groups(world.cells)) {
    const { area, edges } = outline(cells);
    tops.addPath(area);
    for (const edge of edges) {
      const neighbor = edge.cell.near[edge.i];
      if (neighbor?.terrain !== 'openSky') continue;
      const middle = mix(edge.line[2], edge.line[3], 0.5);
      coast.set(edge.cell.q + ',' + edge.cell.r + ':' + edge.i, [
        middle[0],
        middle[1] / scenePitch,
      ]);
    }
    plates.push(
      paint(edges, cells, area, stone, cliff, profiles, silhouette, random(cells[0], 170) * 6),
    );
  }
  if (world.encounterGeometry) world.encounterGeometry.skyCoast = coast;
  const oldEdges: { cell: RuinCell; a: number[]; b: number[]; line: number[][] }[] = [];
  for (const c of world.cells.filter(open))
    for (const [i, n] of c.near.entries()) {
      if (!n || n.biome === 'sunderedSky' || open(n)) continue;
      const corner = (j: number) => [c.xy[0] + offsets[j][0], c.xy[1] + offsets[j][1] * scenePitch];
      const a = corner((i + 1) % 6),
        b = corner(i);
      if (a[0] > b[0]) oldEdges.push({ cell: n, a, b, line: [a, b] });
    }
  // Each strip stays close to the coastline even on very large prior provinces.
  for (const e of oldEdges)
    plates.push(paint([e], [], null, stone, cliff, profiles, silhouette, 0.8));
  plates.sort((a, b) => a.bottom - b.bottom);
  function draw(ctx: CanvasRenderingContext2D, _scale: number) {
    const t = ctx.getTransform();
    for (const plate of plates) {
      if (
        plate.right * t.a + t.e < 0 ||
        plate.left * t.a + t.e > ctx.canvas.width ||
        plate.bottom * t.d + t.f < 0 ||
        plate.top * t.d + t.f > ctx.canvas.height
      )
        continue;
      plate.draw(ctx);
    }
  }
  draw.silhouette = silhouette;
  draw.tops = tops;
  return draw;
}
