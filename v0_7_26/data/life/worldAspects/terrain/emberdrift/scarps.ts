import type { WorldAtlas } from '../../../../../types/worldAspectRendering';
import type { PaintCell } from '../../../../../screens/worldShaping/terrain/province';
import type { Point, Relief } from '../../../../../screens/worldShaping/terrain/drawing';
import { terrainContext } from '../../../../../screens/worldShaping/terrain/canvas';
import { distance, offsets, random } from '../../../../../screens/worldShaping/terrain/hex';
import { scenePitch } from '../../../../../util/worldSceneSite';

const halfDepth = (Math.sqrt(3) * scenePitch) / 2;

const clamp = (x: number) => Math.min(1, Math.max(0, x));

const whitePoint = {
  'ridge-spire': 215,
  'ridge-buttress': 177,
  'ridge-twins': 211,
  'ridge-crags': 168,
  'ridge-shoulder': 177,
  'ridge-spur': 171,
  'ridge-saddle': 201,
  'ridge-talus': 173,
};

const pigments = [
  [24, 20, 28],
  [31, 26, 35],
  [39, 33, 43],
  [48, 41, 50],
  [63, 53, 62],
  [80, 66, 72],
  [105, 83, 81],
];

function reflectedLake(x: number, y: number, lakes: PaintCell[]) {
  let nearest = Infinity,
    vx = 0,
    vy = 0;
  for (const lake of lakes) {
    const dx = lake.xy[0] - x,
      dy = (lake.xy[1] - y) / scenePitch;
    const d = Math.hypot(dx, dy);
    nearest = Math.min(nearest, d);
    if (d < 0.12 || d > 9) continue;
    const intensity = 1 / d ** 4;
    vx += dx * intensity;
    vy += dy * intensity;
  }
  const length = Math.hypot(vx, vy) || 1;
  return { x: vx / length, y: vy / length, power: clamp((8 - nearest) / 5) };
}

function prepareRock(source: HTMLCanvasElement, paper: number) {
  const bitmap = document.createElement('canvas');
  bitmap.width = source.width;
  bitmap.height = source.height + Math.ceil(source.height * 0.04);
  const ctx = terrainContext(bitmap);
  ctx.drawImage(source, 0, 0);
  const { width, height } = bitmap,
    pixels = ctx.getImageData(0, 0, width, height);
  const rgba = pixels.data,
    tone = new Float32Array(width * height);
  const left = new Int32Array(height).fill(width),
    right = new Int32Array(height).fill(-1);
  const outline: { x: number; top: number; bottom: number }[] = [],
    contact: { x: number; high: number; low: number; shadow: number }[] = [];
  for (let x = 0; x < width; x++) {
    let high = height,
      low = -1;
    for (let y = 0; y < source.height; y++) {
      const k = y * width + x,
        i = k * 4;
      if (rgba[i + 3] < 7) continue;
      high = Math.min(high, y);
      low = y;
      left[y] = Math.min(x, left[y]);
      right[y] = Math.max(x, right[y]);
      tone[k] = clamp((0.24 * rgba[i] + 0.67 * rgba[i + 1] + 0.09 * rgba[i + 2]) / paper);
    }
    if (low < high) continue;
    const shadow = (low - high) * 0.039;
    outline.push({
      x: (x + 0.5) / width - 0.5,
      top: high / width,
      bottom: (low + shadow + 1) / width,
    });
    contact.push({ x, high, low, shadow });
  }
  return { width, height, pixels, tone, left, right, contact, outline };
}

function paintRock(original, light) {
  const { width, height, pixels, tone, left, right, contact } = original;
  const bitmap = document.createElement('canvas');
  bitmap.width = width;
  bitmap.height = height;
  const ctx = terrainContext(bitmap),
    image = ctx.createImageData(width, height),
    rgba = image.data;
  const sign = light.x >= 0 ? 1 : -1,
    sample = Math.max(2, Math.round(width * 0.015));
  for (const { x, high, low, shadow } of contact) {
    for (let y = high; y <= low; y++) {
      const k = y * width + x,
        i = k * 4,
        value = tone[k];
      const alpha = pixels.data[i + 3];
      if (!alpha) continue;
      const level = value * (pigments.length - 1),
        a = Math.min(pigments.length - 2, Math.floor(level));
      const t = level - a;
      const span = Math.max(1, right[y] - left[y]);
      const side = sign > 0 ? right[y] - x : x - left[y];
      const leg = (y - high) / Math.max(1, low - high);
      const facingY = light.y > 0 ? leg : 1 - leg;
      const sideBand = clamp(1 - side / Math.min(width * 0.21, 0.33 * span + 0.014 * width));
      const edge = clamp(
        (value - tone[y * width + Math.max(0, Math.min(width - 1, x + sign * sample))]) * 3,
      );
      const lowLight =
        light.power *
        clamp(
          0.86 * sideBand ** 1.35 * (0.49 + 0.51 * facingY) +
            0.41 * edge * (0.18 + 0.82 * sideBand) +
            0.12 * facingY ** 5 * value,
        ) *
        (0.2 + 0.8 * value);
      rgba[i] = pigments[a][0] * (1 - t) + pigments[a + 1][0] * t + 133 * lowLight;
      rgba[i + 1] = pigments[a][1] * (1 - t) + pigments[a + 1][1] * t + 43 * lowLight;
      rgba[i + 2] = pigments[a][2] * (1 - t) + pigments[a + 1][2] * t - 10 * lowLight;
      rgba[i + 3] = alpha;
    }
    for (let y = low + 1; y <= low + shadow; y++) {
      const i = 4 * (y * width + x);
      rgba[i] = 37;
      rgba[i + 1] = 24;
      rgba[i + 2] = 32;
      rgba[i + 3] = 90 * (1 - (y - low) / shadow) ** 1.4;
    }
  }
  ctx.putImageData(image, 0, 0);
  return bitmap;
}

function connectedRidges(cells: PaintCell[]) {
  const remaining = new Set(cells),
    groups: PaintCell[][] = [];
  for (const seed of cells) {
    if (!remaining.delete(seed)) continue;
    const group = [seed];
    for (const cell of group) {
      for (const neighbor of cell.near)
        if (neighbor && remaining.delete(neighbor)) group.push(neighbor);
    }
    groups.push(group);
  }
  return groups;
}

function ridgeBoundary(group: PaintCell[]) {
  const corners = new Map(),
    polygons: { x: number; y: number }[][] = [];
  for (const c of group) {
    const points = offsets.map(([dx, dz]) => {
      const x = c.xy[0] + dx,
        y = c.xy[1] + dz * scenePitch;
      const key = x.toFixed(4) + ',' + y.toFixed(4);
      if (!corners.has(key)) corners.set(key, { x, y, sx: 0, sy: 0, count: 0 });
      const p = corners.get(key);
      p.sx += c.xy[0];
      p.sy += c.xy[1];
      p.count++;
      return p;
    });
    polygons.push(points);
  }
  for (const p of corners.values()) {
    p.x += 0.044 * (p.sx / p.count - p.x);
    p.y += 0.044 * (p.sy / p.count - p.y);
  }
  const path = new Path2D();
  for (const points of polygons) {
    path.moveTo(points[0].x, points[0].y);
    for (const p of points.slice(1)) path.lineTo(p.x, p.y);
    path.closePath();
  }
  return path;
}

// At each column the available space may continue through adjoining rock hexes.
// Merge touching spans before testing the top and the toe of the actual painting.
function fitRock(
  original,
  group: PaintCell[],
  x: number,
  centerY: number,
  sign: number,
  desired: number,
  groundY: number,
) {
  function verticalRange(width: number) {
    let top = -Infinity,
      bottom = Infinity;
    for (const point of original.outline) {
      const px = x + sign * point.x * width,
        spans: Point[] = [];
      for (const c of group) {
        const dx = Math.abs(c.xy[0] - px);
        if (dx > 1) continue;
        const depth = Math.min(1, 2 * (1 - dx)) * halfDepth;
        spans.push([c.xy[1] - depth, c.xy[1] + depth]);
      }
      spans.sort((a, b) => a[0] - b[0]);
      const joined: Point[] = [];
      for (const interval of spans) {
        const last = joined.at(-1);
        if (last && last[1] + 0.00001 >= interval[0]) last[1] = Math.max(last[1], interval[1]);
        else joined.push(interval);
      }
      if (!joined.length) return null;
      const gap = (s) => Math.max(s[0] - centerY, centerY - s[1], 0);
      const [high, low] = joined.reduce((a, b) => (gap(a) <= gap(b) ? a : b));
      top = Math.max(top, high + 0.025 - width * point.top);
      bottom = Math.min(bottom, low - 0.025 - width * point.bottom);
      if (top > bottom) return null;
    }
    return { top, bottom };
  }
  let width = desired,
    range = verticalRange(width);
  while (!range) {
    width *= 0.968;
    range = verticalRange(width);
  }
  return {
    width,
    top: Math.min(
      range.bottom,
      Math.max(range.top, groundY - (width * original.height) / original.width),
    ),
  };
}

function footOf(cell: PaintCell) {
  return [
    cell.xy[0] + (random(cell, 861) - 0.5) * 0.3,
    cell.xy[1] + 0.12 + random(cell, 692) * 0.12,
  ];
}

// A broken basalt spine runs between neighboring mountain feet. Its cross
// sections are in the ground plane, with the crest raised above the two toes.
function makeFoothill(a, b, light, scree) {
  const [x0, y0] = footOf(a),
    [x1, y1] = footOf(b);
  const dx = x1 - x0,
    dz = (y1 - y0) / scenePitch,
    len = Math.hypot(dx, dz);
  const nx = -dz / len,
    nz = dx / len,
    sections: Point[][] = [];
  const steps = 9,
    salt = Math.round(random(b, 792) * 300);
  const broken = len > 1.78 || (len > 1.64 && random(a, salt + 913) > 0.52);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps,
      wiggle = i === 0 || i === steps ? 0 : (random(a, salt + i + 218) - 0.5) * 0.13;
    const x = x0 + dx * t + nx * wiggle,
      y = y0 + dz * scenePitch * t + nz * scenePitch * wiggle;
    const narrow = 1 - (broken ? 0.9 : 0.52) * Math.sin(Math.PI * t) ** 2;
    const wl = (0.24 + 0.17 * random(a, salt + i + 197)) * narrow;
    const wr = (0.26 + 0.16 * random(a, salt + i + 381)) * narrow;
    const crown = (0.09 + 0.125 * random(a, salt + i + 81)) * narrow;
    sections.push([
      [x - nx * wl, y - nz * wl * scenePitch],
      [
        x - nx * wl * 0.48,
        y - nz * wl * 0.48 * scenePitch - crown * (0.45 + random(a, salt + 116 + i) * 0.31),
      ],
      [x, y - crown],
      [
        x + nx * wr * 0.46,
        y + nz * wr * 0.46 * scenePitch - crown * (0.41 + random(a, salt + 229 + i) * 0.32),
      ],
      [x + nx * wr, y + nz * wr * scenePitch],
    ]);
  }
  const faces: { corners: Point[]; color: string; depth: number }[] = [];
  for (let i = 0; i < steps; i++) {
    if (broken && (i === 4 || i === 5)) continue;
    for (let j = 0; j < 4; j++) {
      const sign = j < 2 ? -1 : 1,
        shoulder = j === 1 || j === 2;
      const facing = Math.max(0, sign * (nx * light.x + nz * light.y));
      const daylight = (sign * nx * 0.16 - sign * nz * 0.08 + 0.45) * (shoulder ? 1 : 0.77);
      for (let half = 0; half < 2; half++) {
        const corners = half
          ? [sections[i][j], sections[i + 1][j + 1], sections[i][j + 1]]
          : [sections[i][j], sections[i + 1][j], sections[i + 1][j + 1]];
        const grain = random(a, salt + 44 * i + 7 * j + half);
        const warmth = light.power * facing * (0.12 + 0.24 * grain);
        const value = daylight * 17 + grain * 5;
        const rgb = [72 + value + 38 * warmth, 53 + value + 13 * warmth, 57 + value].map(
          Math.round,
        );
        faces.push({
          corners,
          color: 'rgb(' + rgb.join(',') + ')',
          depth: ((i + 0.5) * dz) / steps + sign * nz * (shoulder ? 0.085 : 0.24),
        });
      }
    }
  }
  faces.sort((a, b) => a.depth - b.depth);
  const all = faces.flatMap((f) => f.corners),
    resolution = 178;
  const left = Math.min(...all.map((p) => p[0])) - 0.02,
    top = Math.min(...all.map((p) => p[1])) - 0.02;
  const bitmap = document.createElement('canvas');
  bitmap.width = Math.ceil((Math.max(...all.map((p) => p[0])) - left + 0.02) * resolution);
  bitmap.height = Math.ceil((Math.max(...all.map((p) => p[1])) - top + 0.02) * resolution);
  const layer = terrainContext(bitmap);
  layer.setTransform(resolution, 0, 0, resolution, -left * resolution, -top * resolution);
  for (const face of faces) {
    layer.beginPath();
    layer.moveTo(...face.corners[0]);
    layer.lineTo(...face.corners[1]);
    layer.lineTo(...face.corners[2]);
    layer.closePath();
    layer.fillStyle = face.color;
    layer.fill();
    layer.strokeStyle = face.color;
    layer.lineWidth = 0.008;
    layer.stroke();
  }
  // Restore the granular wash and small ink marks from the map's own scree.
  const image = layer.getImageData(0, 0, bitmap.width, bitmap.height),
    rgba = image.data;
  const sx = Math.floor(random(a, salt + 787) * scree.width * 0.16);
  const sy = Math.floor(random(b, salt + 899) * scree.height * 0.21);
  for (let y = 0; y < bitmap.height; y++)
    for (let x = 0; x < bitmap.width; x++) {
      const i = (y * bitmap.width + x) * 4;
      if (!rgba[i + 3]) continue;
      const u = Math.floor((0.19 + (0.46 * x) / bitmap.width) * scree.width) + sx;
      const v = Math.floor((0.25 + (0.39 * y) / bitmap.height) * scree.height) + sy;
      const pigment = scree.tone[v * scree.width + u];
      if (!pigment) continue;
      const grain = (pigment - 0.81) * 47;
      rgba[i] += grain;
      rgba[i + 1] += 0.84 * grain;
      rgba[i + 2] += 0.73 * grain;
    }
  layer.putImageData(image, 0, 0);
  return (ctx: CanvasRenderingContext2D) =>
    ctx.drawImage(bitmap, left, top, bitmap.width / resolution, bitmap.height / resolution);
}

export async function makeScarps(world: { cells: PaintCell[] }, art: WorldAtlas) {
  const cells = world.cells.filter((c) => c.terrain === 'cinderRidge');
  const lakes = world.cells.filter((c) => c.terrain === 'fireLake');
  const props: Relief<PaintCell>[] = [],
    originals = new Map(),
    paintings = new Map();
  const scree = prepareRock(art.getImage('ridge-scree', 300), 210);
  for (const group of connectedRidges(cells)) {
    const boundary = ridgeBoundary(group);
    const neighbors = new Map(
      group.map((c) => [c, c.near.filter((n): n is PaintCell => n?.terrain === 'cinderRidge')]),
    );
    const altitude = (c) => (neighbors.get(c)?.length ?? 0) * 0.26 + random(c, 886);
    const peaks = new Set(),
      choices = new Map(),
      foothills = new Map<PaintCell, ReturnType<typeof makeFoothill>[]>(group.map((c) => [c, []]));
    for (const cell of [...group].sort((a, b) => altitude(b) - altitude(a))) {
      const adjacent = neighbors.get(cell) ?? [];
      const crest = !adjacent.some(
        (n) => peaks.has(n) || neighbors.get(n)?.some((k) => peaks.has(k)),
      );
      if (crest) peaks.add(cell);
      const options = crest
        ? ['ridge-buttress', 'ridge-spire', 'ridge-crags']
        : adjacent.length > 1
          ? ['ridge-spur', 'ridge-twins', 'ridge-saddle', 'ridge-shoulder']
          : ['ridge-spur', 'ridge-talus', 'ridge-twins'];
      function penalty(name, i: number) {
        let score = random(cell, 189 + i) * 0.63;
        for (const [other, choice] of choices)
          if (choice === name) score += 1 / distance(cell, other);
        return score;
      }
      const name = options.reduce((best, candidate, i) =>
        penalty(candidate, i) < penalty(best, options.indexOf(best)) ? candidate : best,
      );
      choices.set(cell, name);
      for (const n of adjacent) {
        if (n.xy[1] <= cell.xy[1]) continue;
        const light = reflectedLake((n.xy[0] + cell.xy[0]) / 2, (n.xy[1] + cell.xy[1]) / 2, lakes);
        foothills.get(cell)?.push(makeFoothill(cell, n, light, scree));
      }
    }
    for (const cell of group) {
      const name = choices.get(cell),
        adjacent = neighbors.get(cell) ?? [],
        isPeak = peaks.has(cell);
      if (!originals.has(name))
        originals.set(name, prepareRock(art.getImage(name, 300), whitePoint[name]));
      const original = originals.get(name),
        [cx, cy] = cell.xy,
        [fx, fy] = footOf(cell);
      // The spur painting climbs from lower left to upper right. Aim that run
      // toward the next section, keeping a little irregularity in larger beds.
      const next = adjacent.slice().sort((a, b) => altitude(b) - altitude(a))[0];
      const sign =
        name === 'ridge-spur' && next && next.xy[0] !== cx
          ? -Math.sign((next.xy[0] - cx) * (next.xy[1] - cy))
          : random(cell, 43) < 0.5
            ? -1
            : 1;
      const light = reflectedLake(cx, cy, lakes);
      const key = [
        name,
        Math.round(sign * light.x * 3),
        Math.round(light.y * 3),
        Math.round(light.power * 3),
      ].join('/');
      if (!paintings.has(key))
        paintings.set(key, paintRock(original, { ...light, x: sign * light.x }));
      const bitmap = paintings.get(key);
      const prominence = Math.min(1, group.length / 5);
      const desired = isPeak
        ? 1.4 + prominence * 0.77
        : (adjacent.length === 1 ? 0.88 : 1.25) + prominence * 0.3 + random(cell, 929) * 0.34;
      const { width, top } = fitRock(original, group, fx, cy, sign, desired, fy + 0.19);
      const height = (width * original.height) / original.width,
        joins = foothills.get(cell) ?? [];
      props.push({
        owner: cell.key,
        cell,
        art: name,
        x: fx,
        z: (top + height) / scenePitch,
        sortZ: cy / scenePitch,
        width: Math.max(width, joins.length ? 2.5 : 0),
        height: Math.max(height, joins.length ? 2 : 0),
        draw(ctx: CanvasRenderingContext2D) {
          ctx.save();
          ctx.clip(boundary);
          for (const draw of joins) draw(ctx);
          ctx.translate(fx, top);
          ctx.scale(sign, 1);
          ctx.drawImage(bitmap, -width / 2, 0, width, height);
          ctx.restore();
        },
      });
    }
  }
  return props;
}
