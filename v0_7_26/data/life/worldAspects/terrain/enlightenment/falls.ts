import { type FallInput, raster } from './raster';
import { terrainContext } from '../../../../../screens/worldShaping/terrain/canvas';
import type { WorldWaterMaterial } from '../../../../../types/worldAspectRendering';
import * as spring from '../heartland/water';
import { paintAsync } from './rasterPool';

const mix = (a, b, t: number) => a + (b - a) * t;

const clamp = (t: number) => Math.min(1, Math.max(0, t));

const fract = (t: number) => t - Math.floor(t);

function smooth(x: number) {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
}

function paper(w: number, h: number) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return terrainContext(canvas, { willReadFrequently: true });
}

// The same pigments as the river shader, with the darkest band in the
// folds and the brightest at the foamy crest or the molten core.
function palette(material: WorldWaterMaterial) {
  const { deep, shallow, gleam, fall } = material;
  const hue = (a: readonly number[], b: readonly number[], t: number) =>
    a.map((v, i) => mix(v, b[i], t));
  const ramp = fall?.ramp ?? [
    deep.map((v: number) => v * 0.55),
    deep,
    hue(deep, shallow, 0.61),
    shallow,
    gleam,
    hue(gleam, [255, 255, 251], 0.78),
  ];
  const colors = new Uint8ClampedArray(256 * 3);
  for (let i = 0; i < 256; i++) {
    const p = (i * (ramp.length - 1)) / 255,
      j = Math.min(ramp.length - 2, Math.floor(p));
    for (let k = 0; k < 3; k++) colors[i * 3 + k] = mix(ramp[j][k], ramp[j + 1][k], p - j);
  }
  return { molten: fall?.glow ?? false, colors, spray: ramp[4], flame: ramp[2] };
}

// Soft, irregular plumes from the same noise field as the moving water.
// These sprites are shared by every outlet carrying this material.
const mists = new Map();

function vapour(land, noise, color) {
  if (mists.has(land)) return mists.get(land);
  const mist = paper(112, 112);
  const pixels = mist.createImageData(112, 112);
  for (let i = 0; i < 112 * 112; i++) {
    const x = ((i % 112) + 0.5) / 56 - 1,
      y = (Math.floor(i / 112) + 0.5) / 56 - 1;
    const a = noise(x * 3 + 11, y * 3 + 7),
      b = noise(x * 7 + a, y * 7 + a);
    const billow = 0.62 * a + 0.28 * b + 0.1 * noise(x * 14, y * 14);
    pixels.data.set(color, i * 4);
    pixels.data[i * 4 + 3] = 255 * smooth(1 - Math.hypot(x, y)) * smooth((billow - 0.15) * 1.65);
  }
  mist.putImageData(pixels, 0, 0);
  mists.set(land, mist.canvas);
  return mist.canvas;
}

// Rotate oblique bank sections into a falling curtain, keeping the
// original river width through the turn before gravity draws it in.
export function spread(flow, lip, mid, centre, u: number, t: number, width: number) {
  const across = lip.x - mid.x;
  const flare = 0.42 * smooth((t - 0.48) * 2);
  if (flow.facing === undefined) return across * (-0.2 * smooth(t * 2.75) + flare);
  const roll = smooth(t * 3.45);
  const throwOut = clamp((1 - flow.facing) * 0.78) * Math.min(width, 0.83);
  const shift = centre.dx * throwOut * (1 - Math.exp(-6 * t));
  const curtain = (u - 0.5) * width * (0.84 + 0.085 * flow.facing + flare);
  const ripple = 0.031 * Math.sin(u * 18 + flow.seed * 30) * width;
  return shift + (curtain - across + ripple) * roll;
}

export function paintFall({
  flow,
  pigment,
  material,
  textureWidth,
  textureHeight,
  noise,
  width,
  height,
  widthAtLip,
  scale,
  seed,
  bounds,
  start,
  frontOfLip,
  position,
  ribCount,
  silhouette,
  uMap,
  tMap,
  rockEnd,
  flightTime,
  horizon,
}) {
  const water: WorldWaterMaterial = flow.material ?? spring.material;
  const { molten, colors, spray, flame } = palette(water);
  const rear = !!flow.arch;
  const ravine = flow.ravine;
  const span = Math.min(1, widthAtLip);
  // On a projecting shelf another island can hide most of the fall.
  // Break the surface up as it clears the crest, while it's still in view.
  const shelf = !flow.ravine && !rear;
  const speed = water.fall?.speed ?? 1;
  const mist = vapour(water, noise, molten ? flame : spray);
  const mid = ribCount >> 1;
  const visibleTime = rear ? 1 : horizon;
  const behind = new Path2D();
  const w = width / scale,
    h = height / scale;
  behind.rect(bounds.x - 1, bounds.y - 1, w + 2, h + 2);

  // Preserve the river's approach on the source island. Nearer cliffs,
  // bridges and other islands occlude both the moving sheet and its spray.
  const approach = new Path2D();
  if (flow.island) {
    const line = (i: number, t: number) => {
      const p = position(i, t);
      approach.lineTo(p.x, p.y);
    };
    for (let j = 0; j <= 16; j++) line(0, start * (1 - j / 16));
    for (let i = 0; i <= ribCount; i++) line(i, 0);
    for (let j = 0; j <= 16; j++) line(ribCount, (start * j) / 16);
    for (let i = ribCount; i >= 0; i--) line(i, start);
    approach.closePath();
  }

  // Keep the bank geometry at full precision. At map scale,
  // shade only the texels that can actually be seen on screen.
  function mask(stride: number) {
    const cols = Math.ceil(width / stride),
      rows = Math.ceil(height / stride);
    const density = scale / stride;
    const ctx = paper(cols, rows);
    ctx.save();
    ctx.setTransform(density, 0, 0, density, -bounds.x * density, -bounds.y * density);
    ctx.fill(behind, 'evenodd');
    ctx.fill(approach);
    ctx.globalCompositeOperation = 'destination-out';
    flow.drawNearCliffs?.(ctx, bounds, frontOfLip);
    flow.drawBridges?.(ctx);
    ctx.restore();
    const coverage = ctx.getImageData(0, 0, cols, rows).data;
    return { cols, rows, coverage };
  }

  function prepare(field) {
    if (!field) return;
    const { cols, rows, sw, sh, left, top, wet, column, travel, froth, tone, lift, fringe, alpha } =
      field;
    const ctx = paper(sw, sh);
    const sheet = ctx.createImageData(sw, sh);
    const data = sheet.data;
    // Read two scales of the same painting. Both travel with the
    // current, so the foam stretches as the falling water accelerates.
    function sample(x: number, y: number) {
      const i = Math.floor(x),
        j = Math.floor(y);
      const row = (j % textureHeight) * textureWidth + i;
      const next = row + textureWidth < material.length ? row + textureWidth : i;
      return mix(
        mix(material[row], material[row + 1], x - i),
        mix(material[next], material[next + 1], x - i),
        y - j,
      );
    }
    let previous = -1;
    function shade(sec: number) {
      if (previous === sec) return ctx.canvas;
      previous = sec;
      const offset = (1 - fract(sec * 0.46 + seed)) * textureHeight;
      for (let k = 0; k < wet.length; k++) {
        const y = travel[k] + offset,
          x = column[k];
        const moving = sample(x, y);
        const lace = sample(0.91 * (textureWidth - 2 - x), y * 4);
        const head = froth[k] * (0.32 * lace + 0.048 * smooth((moving + 0.1) * 2.7));
        const light = tone[k] + moving * lift[k] * (1 - 0.32 * froth[k]) + head;
        // Keep the river's hue in the breaking foam. Reserve white for
        // small glints instead of clipping the whole crest.
        const color =
          3 * Math.floor(255 * clamp(shelf && light > 0.76 ? 0.76 + 0.5 * (light - 0.76) : light));
        const i = 4 * wet[k];
        data[i] = colors[color];
        data[i + 1] = colors[color + 1];
        data[i + 2] = colors[color + 2];
        data[i + 3] = alpha[k] * (1 - fringe[k] * clamp(0.78 - moving - head));
      }
      ctx.putImageData(sheet, 0, 0);
      return ctx.canvas;
    }
    return {
      shade,
      x: bounds.x + (left * w) / cols,
      y: bounds.y + (top * h) / rows,
      width: (sw * w) / cols,
      height: (sh * h) / rows,
    };
  }

  const particles = Array.from({ length: rear ? 44 : 85 }, (_, i: number) => {
    const a = fract(0.57 + seed + Math.sin(i * 45.12) * 314.73);
    const b = fract(seed * 5 + Math.sin(i * 6.53 + 0.2) * 742.15);
    const side = i % 2 ? 1 : -1;
    return {
      rib: Math.round(ribCount * (rear ? 0.06 + 0.88 * a : 0.5 + side * (0.23 + 0.26 * a))),
      phase: fract(i * 0.618034 + seed),
      pace: 0.66 + 0.55 * b,
      dx: side * (0.14 + 0.62 * b) * span,
      radius: (0.004 + 0.012 * a * a) * Math.min(1, 0.3 + span),
      rise: 0.024 + 0.16 * b * span,
    };
  });
  const rgb = molten ? flame : spray;
  const tint = rgb.join(',');
  const lit = spray.join(',');
  function plume(ctx: CanvasRenderingContext2D, p, size: number, opacity) {
    ctx.globalAlpha = opacity;
    ctx.drawImage(mist, p.x - size, p.y - size * 0.85, 2 * size, 1.7 * size);
  }
  function sprayPass(ctx: CanvasRenderingContext2D, sec: number, scale: number) {
    ctx.save();
    ctx.clip(behind, 'evenodd');
    if (molten) ctx.globalCompositeOperation = 'lighter';
    const head = position(mid, rear ? 0.34 : 0.1);
    // When a fall spans only a few pixels, the individual droplets
    // overlap. Keep the moving plume at both ends of the same sheet.
    if (scale < 60 && span * scale < 58) {
      const age = fract(seed + sec * 0.48);
      plume(ctx, head, span * 0.65, rear ? 0.62 : 0.37);
      if (!rear) {
        for (let i = 0; i < 3; i++) {
          const phase = fract(age + i / 3);
          const p = position(mid, visibleTime * (0.54 + 0.35 * phase));
          plume(ctx, p, span * (0.74 + 0.66 * phase), 0.67 * Math.sin(Math.PI * phase));
        }
      }
      ctx.restore();
      return;
    }
    const radius = span * (molten ? 1.35 : 0.84);
    const glow = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, radius);
    glow.addColorStop(0, 'rgba(' + lit + ',' + (molten ? 0.29 : 0.16) + ')');
    glow.addColorStop(1, 'rgba(' + tint + ',0)');
    ctx.fillStyle = glow;
    ctx.fillRect(head.x - radius, head.y - radius, 2 * radius, 2 * radius);
    for (let i = 0; i < 6; i++) {
      const age = fract(i * 0.618 + seed + sec * 0.81);
      const p = position(Math.round((ribCount * (i + 0.5)) / 6), rear ? 0.42 : age * 0.17);
      p.y -= 0.08 * span * age;
      plume(ctx, p, span * (0.16 + 0.25 * age), Math.sin(age * Math.PI) * (rear ? 0.41 : 0.16));
    }
    if (shelf) {
      // Veils of fine spray can blow out sideways before the lower
      // plume disappears behind a nearer shelf.
      for (let i = 0; i < 13; i++) {
        const age = fract(seed + i * 0.618 + sec * 0.43);
        const side = i % 2 ? 1 : -1;
        const p = position(mid, 0.085 + age * 0.39);
        p.x += span * side * (0.35 + 0.32 * Math.sin(i * 23 + age * 1.8));
        plume(ctx, p, span * (0.3 + 0.42 * age), Math.sin(age * Math.PI) * 0.29);
      }
    }
    if (!rear) {
      for (let i = 0; i < 19; i++) {
        const age = fract(i * 0.618 + seed + sec * (0.34 + 0.04 * Math.sin(i * 29)));
        const t = visibleTime * (0.51 + 0.396 * age);
        const p = position(mid, t);
        p.x += span * (0.195 + age * 0.64) * Math.sin(i * 77 + age * 2.8);
        const size = span * (0.56 + 0.87 * age) * Math.min(1, visibleTime * 1.4);
        plume(ctx, p, size, Math.sin(Math.PI * age) * (molten ? 0.36 : 0.38));
      }
    }
    ctx.fillStyle = 'rgb(' + lit + ')';
    for (const s of particles) {
      if (s.radius * scale < 0.25) continue;
      const age = fract(s.phase + sec * s.pace * (rear ? 1.28 : 0.59));
      const t = rear
        ? 0.48 * age
        : visibleTime * (0.15 + 0.728 * age + 0.06 * Math.sin(s.phase * 23));
      const p = position(s.rib, t);
      const x = p.x + s.dx * age * (rear ? 0.53 : shelf ? 1.2 : age);
      const y = p.y - (rear ? s.rise * 4.9 * age * (1 - age) : 0);
      const r = s.radius * (1 - 0.47 * age) * (shelf ? 0.7 : 1);
      ctx.globalAlpha = 0.84 * Math.sin(Math.PI * age);
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * (rear ? 1.1 : 1 + age * 0.9), 0, 0, 2 * Math.PI);
      ctx.fill();
    }
    ctx.restore();
  }
  // A dark recess below cool water and reflected heat on the scarp
  // anchor the falling sheet to the cliff instead of floating in front.
  function wall(ctx: CanvasRenderingContext2D, sec: number) {
    const p = position(mid, 0.33);
    const depth = position(mid, 0.61).y - p.y;
    if (depth < 0.08) return;
    ctx.save();
    ctx.translate(p.x + span * 0.11, p.y);
    ctx.scale(span * (molten ? 1.62 : 1.12), depth * 1.6);
    const wash = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    const color = molten ? tint : '15,21,41';
    ctx.globalAlpha = molten ? 0.45 + 0.045 * Math.sin(sec * 8 + seed * 31) : 0.48;
    wash.addColorStop(0, 'rgba(' + color + ',1)');
    wash.addColorStop(1, 'rgba(' + color + ',0)');
    ctx.fillStyle = wash;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  const levels = new Map();
  const strides = [8, 4, 2, 1];
  function inputs(transfers?: ArrayBuffer[]): FallInput {
    // Sample the original noise lattice once. Workers interpolate the
    // same field independently of frame rate and the current projection.
    const grid = new Float32Array(64 * 64);
    for (let i = 0; i < grid.length; i++) grid[i] = noise(i & 63, i >> 6);
    const masks = strides.map(mask);
    if (transfers) for (const m of masks) transfers.push(m.coverage.buffer);
    return {
      kind: 'fall',
      levels: masks,
      width,
      height,
      uMap,
      tMap,
      seed,
      span,
      shelf,
      rear,
      visibleTime,
      start,
      flightTime,
      rockEnd,
      pigment,
      textureWidth,
      textureHeight,
      molten,
      island: flow.island,
      grid,
    };
  }
  function install(fields) {
    for (const [i, field] of fields.entries()) levels.set(strides[i], prepare(field));
    uMap = tMap = undefined;
    flow = undefined;
  }
  let pending;
  function draw(ctx: CanvasRenderingContext2D, time, tops) {
    // Ravine outlets also use this painter, outside the asynchronous
    // island survey. They can build the same levels synchronously.
    if (!levels.size) {
      if (!pending) behind.addPath(tops);
      install(raster(inputs()));
    }
    const view = ctx.getTransform();
    if (
      (bounds.r + span) * view.a + view.e < 0 ||
      (bounds.x - span) * view.a + view.e > ctx.canvas.width ||
      (bounds.b + span) * view.d + view.f < 0 ||
      (bounds.y - span) * view.d + view.f > ctx.canvas.height
    )
      return;
    const step = view.a < 38 ? 8 : view.a < 86 ? 4 : view.a < 156 ? 2 : 1;
    const level = levels.get(step);
    const sec = time * speed;
    if (ravine) wall(ctx, sec);
    if (level) {
      ctx.save();
      ctx.clip(silhouette);
      ctx.imageSmoothingEnabled = true;
      // The water clock runs at 1/8 real time. Stagger distant pigment
      // uploads across frames while keeping the spray at the live camera.
      const pigmentTime = step === 8 ? ((Math.floor(time * 192 + seed) - seed) * speed) / 192 : sec;
      ctx.drawImage(level.shade(pigmentTime), level.x, level.y, level.width, level.height);
      ctx.restore();
    }
    sprayPass(ctx, sec, view.a);
  }
  draw.prepare = (tops) => {
    if (levels.size || pending) return pending;
    behind.addPath(tops);
    pending = paintAsync(inputs).then(install);
    return pending;
  };
  draw.silhouette = silhouette;
  return draw;
}
