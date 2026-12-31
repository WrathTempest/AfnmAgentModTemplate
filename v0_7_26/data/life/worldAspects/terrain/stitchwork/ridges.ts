import type { PaintCell } from '../../../../../screens/worldShaping/terrain/province';
import type { SlateCell } from './stitchwork';
import type { WorldAtlas } from '../../../../../types/worldAspectRendering';
import type { Scenery } from '../../../../../screens/worldShaping/terrain/drawing';
import { terrainContext } from '../../../../../screens/worldShaping/terrain/canvas';
import { scenePitch } from '../../../../../util/worldSceneSite';
import { random } from '../../../../../screens/worldShaping/terrain/hex';
import shoulderOutline from '../../../../../assets/worldShaping/terrain/stitchwork/ridges-art/shoulder-outline.webp';
import shoulderPartial from '../../../../../assets/worldShaping/terrain/stitchwork/ridges-art/shoulder-partial.webp';
import spireOutline from '../../../../../assets/worldShaping/terrain/stitchwork/ridges-art/spire-outline.webp';
import spirePartial from '../../../../../assets/worldShaping/terrain/stitchwork/ridges-art/spire-partial.webp';
import spurOutline from '../../../../../assets/worldShaping/terrain/stitchwork/ridges-art/spur-outline.webp';
import spurPartial from '../../../../../assets/worldShaping/terrain/stitchwork/ridges-art/spur-partial.webp';
import twinsOutline from '../../../../../assets/worldShaping/terrain/stitchwork/ridges-art/twins-outline.webp';
import twinsPartial from '../../../../../assets/worldShaping/terrain/stitchwork/ridges-art/twins-partial.webp';

const faces = {
  shoulder: [shoulderOutline, shoulderPartial],
  spire: [spireOutline, spirePartial],
  spur: [spurOutline, spurPartial],
  twins: [twinsOutline, twinsPartial],
};

const solid = 2,
  partial = 1,
  outline = 0;

const stages = [solid, solid, partial, outline, partial, solid, outline, partial];

const shapes = ['spire', 'shoulder', 'twins', 'spur', 'shoulder', 'spire', 'spur'];

const rock = (c) => c?.biome === 'stitchwork' && c.terrain === 'reformingRidge';

async function load(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  const levels: (HTMLCanvasElement | HTMLImageElement)[] = [image];
  while (levels[levels.length - 1].width > 24) {
    const large = levels[levels.length - 1],
      small = document.createElement('canvas');
    small.width = Math.ceil(large.width / 2);
    small.height = Math.ceil(large.height / 2);
    const brush = terrainContext(small);
    brush.imageSmoothingQuality = 'high';
    brush.drawImage(large, 0, 0, small.width, small.height);
    levels.push(small);
  }
  return (pixels) =>
    levels[
      Math.min(
        levels.length - 1,
        Math.max(0, Math.floor(Math.log2(image.width / Math.max(1, pixels)))),
      )
    ];
}

// Each thread touches the visible rim or a particular level on a rock face.
// Follow the painted alpha channel so those attachments also fit mirrored rocks.
function rockProfile(image: HTMLCanvasElement) {
  const { width, height } = image,
    data = terrainContext(image).getImageData(0, 0, width, height).data;
  return Array.from({ length: width }, (_, x) => {
    const alpha = (y: number) => data[(y * width + x) * 4 + 3];
    let top = 0,
      bottom = height - 1;
    while (top < height - 1 && alpha(top) < 100) top++;
    while (bottom > top && alpha(bottom) < 100) bottom--;
    return [top / height, (bottom + 0.5) / height];
  });
}

// Keep the returning pigment on the actual top third of the painting. The
// gradient feathers into the face, while the original alpha cuts the skyline.
function crestWash(source: HTMLCanvasElement) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.min(source.width, 640);
  canvas.height = Math.round((canvas.width * source.height) / source.width);
  const ink = terrainContext(canvas);
  ink.imageSmoothingQuality = 'high';
  ink.drawImage(source, 0, 0, canvas.width, canvas.height);
  ink.globalCompositeOperation = 'destination-in';
  const amount = ink.createLinearGradient(0, 0, 0, canvas.height * 0.55);
  amount.addColorStop(0, '#fff');
  amount.addColorStop(0.32, 'rgba(255,255,255,.91)');
  amount.addColorStop(0.69, 'rgba(255,255,255,.28)');
  amount.addColorStop(1, 'rgba(255,255,255,0)');
  ink.fillStyle = amount;
  ink.fillRect(0, 0, canvas.width, canvas.height);
  return canvas;
}

function peak(
  cell,
  stage,
  shape,
  art: WorldAtlas,
  profile,
  spectral,
  reforming,
  crest,
  animate: boolean,
  tileBound: boolean,
) {
  const image = art.getImage('ridge-' + shape);
  const flip = random(cell, 428) < 0.5 ? -1 : 1;
  let w = (stage === outline ? 1.77 : 1.92) * (0.88 + 0.22 * random(cell, 334));
  let h = ((w * image.height) / image.width) * (0.85 + 0.24 * random(cell, 119));
  let x = cell.xy[0] + (random(cell, 773) - 0.5) * 0.3;
  let base = cell.xy[1] + 0.38 + (random(cell, 392) - 0.5) * 0.14;
  if (tileBound) {
    // Fit the actual painted silhouette at its original aspect ratio.
    // A flat-top hex satisfies |y| <= H and |x| + |y|/(2H) <= 1.
    let span = 0;
    const halfHeight = (Math.sqrt(3) * scenePitch) / 2;
    for (const [i, [top, foot]] of profile.entries()) {
      if (foot - top < 0.015) continue;
      const dx = Math.abs((i / (profile.length - 1) - 0.5) * w);
      const dy = (Math.max(Math.abs(top - 0.45), Math.abs(foot - 0.45)) * h) / halfHeight;
      span = Math.max(span, dy, dx + dy * 0.5);
    }
    const fit = Math.min(1, 0.965 / (span || 1));
    w *= fit;
    h *= fit;
    x = cell.xy[0];
    base = cell.xy[1] + h * 0.55;
  }
  const prop = {
    x,
    z: base / scenePitch,
    sortZ: (base - 0.21) / scenePitch,
    width: w,
    height: h,
    owner: cell.key,
    art: 'ridge-' + shape,
    draw(ctx: CanvasRenderingContext2D, scale, seconds = 0) {
      const bitmap =
        stage === solid ? art.getImage('ridge-' + shape, w * scale) : spectral[stage](w * scale);
      ctx.save();
      ctx.translate(x, base);
      ctx.scale(flip, 1);
      ctx.drawImage(bitmap, -w / 2, -h, w, h);
      if (reforming) {
        // A slow wave of stone travels up one exposed face. The completed
        // fragment follows the same painted watershed as its silver skeleton.
        const cycle = (seconds / 29 + random(cell, 610)) % 1;
        if (cycle < 0.58) {
          const lift = Math.sin((Math.PI * cycle) / 0.58) ** 2;
          const front = h * (0.14 - 0.88 * lift),
            sign = shape === 'spire' ? -1 : 1;
          ctx.beginPath();
          ctx.moveTo(-w / 2, 0);
          ctx.lineTo(-w / 2, front - 0.075 * h * sign);
          for (const [u, bend] of [
            [0.18, -0.13],
            [0.35, -0.08],
            [0.47, -0.22],
            [0.61, -0.12],
            [0.77, -0.02],
            [1, 0.07],
          ]) {
            ctx.lineTo((u - 0.5) * w, front + bend * h * sign);
          }
          ctx.lineTo(w / 2, 0);
          ctx.closePath();
          ctx.clip();
          ctx.globalAlpha = 0.88 * Math.min(1, lift * 5);
          ctx.drawImage(spectral[partial](w * scale), -w / 2, -h, w, h);
        }
      }
      if (crest) {
        const time = animate ? seconds : 0;
        const returning = (1 + Math.cos((time / 19 + random(cell, 748)) * Math.PI * 2)) * 0.5;
        ctx.globalAlpha = 0.14 + 0.47 * returning * returning;
        ctx.drawImage(crest, -w / 2, -h, w, h);
      }
      ctx.restore();
    },
  };
  return {
    cell,
    stage,
    shape,
    prop,
    x,
    base,
    w,
    flip,
    point(u: number, depth: number) {
      const [top, foot] = profile[Math.round(u * (profile.length - 1))];
      return [x + (u - 0.5) * w * flip, base + (top + depth * (foot - top) - 1) * h];
    },
  };
}

function curve(a, b, bow: number, rise: number) {
  const [ax, ay] = a,
    [bx, by] = b,
    dx = bx - ax,
    dy = by - ay,
    span = Math.hypot(dx, dy);
  return [
    a,
    [ax + dx * 0.32 - dy * bow, ay + dy * 0.25 + dx * bow * 0.5 + span * rise],
    [ax + dx * 0.73 - dy * bow * 0.55, ay + dy * 0.79 + dx * bow * 0.75 + span * rise * 0.48],
    b,
  ];
}

function sample(curve, t: number) {
  const [a, b, c, d] = curve,
    u = 1 - t;
  return [0, 1].map(
    (i) => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i],
  );
}

function stroke(ctx: CanvasRenderingContext2D, points: number[][]) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  ctx.bezierCurveTo(
    points[1][0],
    points[1][1],
    points[2][0],
    points[2][1],
    points[3][0],
    points[3][1],
  );
  ctx.stroke();
}

function bead(ctx: CanvasRenderingContext2D, [x, y]: number[], r: number, strength: number) {
  const radius = r * 2.55,
    halo = ctx.createRadialGradient(x, y, 0, x, y, radius);
  halo.addColorStop(0, `rgba(255,246,250,${strength})`);
  halo.addColorStop(0.21, `rgba(218,204,255,${0.88 * strength})`);
  halo.addColorStop(0.46, `rgba(175,149,248,${0.47 * strength})`);
  halo.addColorStop(1, 'rgba(163,145,240,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.fillStyle = `rgba(255,251,255,${strength})`;
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.59, r * 0.74, -0.35, 0, Math.PI * 2);
  ctx.fill();
}

function makeTie(from, to) {
  const toward = Math.sign(to.x - from.x) || 1;
  const side = from.flip * toward,
    near = to.flip * toward;
  const acrossSlope = Math.abs(from.base - to.base) > 0.48;
  const farU = side > 0 ? (acrossSlope ? 0.64 : 0.77) : acrossSlope ? 0.36 : 0.23,
    landU = near > 0 ? 0.14 : 0.86;
  const knot = to.point(landU, 0.63 + random(to.cell, 17) * 0.27);
  const strands: number[][][] = [];
  const qty = !acrossSlope && random(from.cell, 129) < 0.74 ? 2 : 1;
  for (let j = 0; j < qty; j++) {
    const u = farU - side * [0.12, -0.025, -0.09][j],
      depth = [0.14, 0.56, 0.91][j];
    const start = from.point(u, depth);
    strands.push(curve(start, knot, -side * (0.04 + 0.041 * j), 0.065 + 0.07 * j));
  }
  return filamentProp(strands, knot, to.cell, Math.max(from.prop.sortZ, to.prop.sortZ) + 0.02);
}

function channelTie(peak, cut, channelRim, extraStrand: boolean) {
  const side = peak.flip * (cut.xy[0] >= peak.x ? 1 : -1);
  const upper = peak.point(side > 0 ? 0.68 : 0.32, 0.1);
  const knot = channelRim(cut, upper);
  if (!knot) return null;
  const strands = [curve(upper, knot, side * 0.025, 0.036)];
  if (extraStrand && Math.hypot(knot[0] - upper[0], knot[1] - upper[1]) > 0.6) {
    const shoulder = peak.point(side > 0 ? 0.8 : 0.2, 0.51);
    strands.push(curve(shoulder, knot, -side * 0.035, 0.068));
  }
  return filamentProp(
    strands,
    knot,
    peak.cell,
    Math.max(peak.prop.sortZ, knot[1] / scenePitch) + 0.024,
    0.018,
  );
}

function bankToe(peak, cut, rim, art: WorldAtlas) {
  // Find a lower flank with an exposed bank immediately beyond its foot.
  // Draw this behind the original painting so the root disappears into it.
  if (peak.stage === outline) return null;
  const side = cut.xy[0] >= peak.x ? 1 : -1;
  let closest: { root: number[]; bank: number[]; gap: number } | null = null;
  for (const distanceFromCentre of [0.2, 0.28, 0.35, 0.41]) {
    const u = 0.5 + side * peak.flip * distanceFromCentre;
    const root = peak.point(u, 0.96),
      bank = rim(cut, root);
    if (!bank) continue;
    const dx = bank[0] - root[0],
      dy = bank[1] - root[1],
      gap = Math.hypot(dx, dy);
    if (dx * side < 0.08 || Math.abs(dy) > 0.64 || gap > 1.08 || (closest && gap >= closest.gap))
      continue;
    closest = { root, bank, gap };
  }
  if (!closest) return null;
  const { root, bank, gap } = closest,
    dx = bank[0] - root[0],
    dy = bank[1] - root[1];
  // Follow the near lip for the last few inches, querying the same contour
  // used to paint the cut. A sharply receding lip ends the spur at contact.
  const along = rim(cut, [bank[0] + side * 0.19, bank[1] + 0.13 * Math.sign(-dx * dy)]);
  const end =
    along &&
    (along[0] - bank[0]) * side > 0.035 &&
    Math.hypot(along[0] - bank[0], along[1] - bank[1]) < 0.28
      ? along
      : [bank[0] + side * 0.035, bank[1] + 0.008];
  const start = [root[0] - side * 0.22, root[1] - 0.035];
  const width = Math.abs(end[0] - start[0]),
    rise = Math.min(0.32, 0.19 + 0.18 * gap);
  const top = Math.min(start[1], end[1], bank[1]) - rise - 0.04,
    bottom = Math.max(start[1], end[1], bank[1]) + 0.05;
  const canvas = document.createElement('canvas'),
    density = 300;
  canvas.width = Math.ceil(width * density);
  canvas.height = Math.ceil((bottom - top) * density);
  const ctx = terrainContext(canvas),
    image = art.getImage('ridge-shoulder', canvas.width);
  const join = Math.abs(bank[0] - start[0]) / width;
  // Lay the original illustrated spur's columns along the surface. The
  // tapering crags, fissures and toe outline come from the painted pixels.
  for (let i = 0; i < canvas.width; i++) {
    const t = (i + 0.5) / canvas.width,
      f = t < join ? t / join : (t - join) / (1 - join);
    const bend = f * f * (3 - 2 * f);
    const y =
      t < join
        ? start[1] + (bank[1] - start[1]) * (f * 0.5 + bend * 0.5)
        : bank[1] + (end[1] - bank[1]) * f;
    const h = rise * (1 - 0.37 * t);
    const x = side > 0 ? i : canvas.width - i - 1;
    // The downhill quarter of the native shoulder ends in a thin natural
    // edge. Its broader root emerges through the ridge's own basal outline.
    ctx.globalAlpha = Math.min(1, t / 0.19);
    ctx.drawImage(
      image,
      (0.43 + 0.56 * t) * (image.width - 1),
      0,
      1,
      image.height,
      x,
      (y - top - h * (0.9 - 0.24 * t)) * density,
      1,
      h * density,
    );
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = 'rgba(62,58,66,.59)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const left = Math.min(start[0], end[0]);
  return {
    x: left + width / 2,
    z: bottom / scenePitch,
    sortZ: peak.prop.sortZ - 0.03,
    width,
    height: bottom - top,
    owner: peak.cell.key,
    draw(ctx: CanvasRenderingContext2D) {
      ctx.drawImage(canvas, left, top, width, bottom - top);
    },
  };
}

function sweep(from, destination, sources, profiles) {
  const toward = destination.xy[0] >= from.x ? 1 : -1,
    side = from.flip * toward;
  const choice = random(destination, 251),
    shape = choice < 0.48 ? 'shoulder' : choice < 0.8 ? 'spur' : 'spire';
  const w = 0.41 + 0.35 * random(destination, 974),
    h = w * (shape === 'spur' ? 0.49 : 0.36);
  const flip = random(destination, 627) < 0.5 ? -1 : 1,
    px = destination.xy[0] + 0.12 * toward;
  const foot = destination.xy[1] - 0.23;
  const u = shape === 'spire' ? 0.54 : 0.35,
    profile = profiles.get(shape);
  const [crest, toe] = profile[Math.round(u * (profile.length - 1))];
  const knot = [px + (u - 0.5) * w * flip, foot + (crest + (toe - crest) * 0.25 - 1) * h];
  const strands: number[][][] = [];
  for (const [j, [start, depth]] of [
    [0.67, 0.5],
    [0.79, 0.88],
  ].entries()) {
    const a = from.point(side > 0 ? start : 1 - start, depth);
    const dx = knot[0] - a[0],
      dy = knot[1] - a[1];
    // The lower length initially rests on the slope. It climbs toward the
    // outcrop on the same diagonal as the taut upper length.
    strands.push([
      a,
      [a[0] + dx * (j ? 0.41 : 0.29), a[1] + dy * (j ? 0.04 : 0.12) + (j ? 0.04 : -0.017)],
      [knot[0] - dx * (j ? 0.14 : 0.22), knot[1] - dy * (j ? 0.7 : 0.41) + 0.016],
      knot,
    ]);
  }
  const tie = filamentProp(
    strands,
    knot,
    from.cell,
    Math.max(from.prop.sortZ, destination.xy[1] / scenePitch) + 0.02,
    0.012,
  );
  tie.left = Math.min(tie.left, px - w / 2);
  tie.right = Math.max(tie.right, px + w / 2);
  tie.top = Math.min(tie.top, foot - h);
  tie.bottom = Math.max(tie.bottom, foot);
  Object.assign(tie.prop, {
    x: (tie.left + tie.right) / 2,
    z: tie.bottom / scenePitch,
    width: tie.right - tie.left,
    height: tie.bottom - tie.top,
  });
  const draw = tie.prop.draw;
  tie.prop.draw = (ctx: CanvasRenderingContext2D, scale) => {
    ctx.save();
    ctx.translate(px, foot);
    ctx.scale(flip, 1);
    ctx.drawImage(sources.get(shape)[partial](w * scale), -w / 2, -h, w, h);
    ctx.restore();
    draw(ctx, scale);
  };
  return tie;
}

function filamentProp(strands, knot, owner, sortZ: number, glint = 0.026) {
  const bounds = strands.flat();
  const left = Math.min(...bounds.map((p) => p[0])) - 0.05,
    right = Math.max(...bounds.map((p) => p[0])) + 0.05;
  const top = Math.min(...bounds.map((p) => p[1])) - 0.08,
    bottom = Math.max(...bounds.map((p) => p[1])) + 0.08;
  return {
    strands,
    knot,
    glint,
    phase: random(owner, 914),
    left,
    right,
    top,
    bottom,
    prop: {
      x: (left + right) / 2,
      z: bottom / scenePitch,
      sortZ,
      width: right - left,
      height: bottom - top,
      owner: owner.key,
      draw(ctx: CanvasRenderingContext2D, scale: number) {
        ctx.save();
        ctx.lineCap = 'round';
        for (const [i, line] of strands.entries()) {
          const gradient = ctx.createLinearGradient(line[0][0], line[0][1], line[3][0], line[3][1]);
          const strength = i === 0 ? 0.89 : i === 1 ? 0.76 : 0.49;
          gradient.addColorStop(0, `rgba(232,223,253,${strength * 0.9})`);
          gradient.addColorStop(0.18, `rgba(226,217,246,${strength * 0.7})`);
          gradient.addColorStop(0.47, `rgba(192,187,219,${strength * 0.47})`);
          gradient.addColorStop(0.8, `rgba(232,223,255,${strength * 0.83})`);
          gradient.addColorStop(1, 'rgba(255,246,255,.98)');
          ctx.lineWidth = Math.max(0.011, Math.min(i === 0 ? 0.02 : 0.016, 1.18 / scale));
          ctx.strokeStyle = gradient;
          stroke(ctx, line);
        }
        bead(ctx, knot, glint, 0.88);
        ctx.restore();
      },
    },
  };
}

export async function makeRidges(
  world: { cells: SlateCell[] },
  art: WorldAtlas,
  channelRim: ((cell: PaintCell, point: number[]) => number[] | undefined) | null,
  { tileBound = false } = {},
) {
  const cells = world.cells.filter(rock);
  if (!cells.length) return { props: [] };
  const profiles = new Map(),
    sources = new Map(),
    bands = new Map();
  for (const c of cells) {
    const band = c.band ?? 0;
    if (!bands.has(band)) bands.set(band, []);
    bands.get(band).push(c);
  }
  await Promise.all(
    Object.entries(faces).map(async ([name, urls]) => {
      profiles.set(name, rockProfile(art.getImage('ridge-' + name, 128)));
      sources.set(name, await Promise.all(urls.map(load)));
    }),
  );
  const ties: ReturnType<typeof filamentProp>[] = [],
    props: Scenery[] = [],
    moored = new Set(),
    tethered = new Set(),
    crestPaint = new Map();
  const animate = !globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches;
  const contacts = channelRim
    ? cells.filter((c) => c.stitchContact).sort((a, b) => random(a, 318) - random(b, 318))
    : [];
  const crowned = new Set(contacts.slice(0, Math.ceil(contacts.length * 0.4)).map((c) => c.key));
  for (const [index, band] of [...bands.values()].entries()) {
    band.sort((a, b) => (a.bandStep ?? a.xy[0]) - (b.bandStep ?? b.xy[0]));
    const peaks = band.map((c, i) => {
      const phase = (c.bandStep ?? i) + index * 3;
      const hasCrest = crowned.has(c.key);
      const stage = Math.min(stages[phase % stages.length], hasCrest ? partial : solid);
      const shape = shapes[(i + index * 2) % shapes.length];
      const spectral = sources.get(shape),
        crestKey = shape + '/' + stage;
      if (hasCrest && !crestPaint.has(crestKey)) {
        const source =
          stage === outline ? spectral[partial](640) : art.getImage('ridge-' + shape, 640);
        crestPaint.set(crestKey, crestWash(source));
      }
      const p = peak(
        c,
        stage,
        shape,
        art,
        profiles.get(shape),
        spectral,
        animate && !hasCrest && stage === outline && index % 2 === 0,
        hasCrest ? crestPaint.get(crestKey) : null,
        animate,
        tileBound,
      );
      props.push(p.prop);
      return p;
    });
    if (channelRim)
      for (const p of peaks) {
        if (!p.cell.stitchContact) continue;
        const tie = channelTie(p, p.cell.stitchContact, channelRim, crowned.has(p.cell.key));
        if (tie) {
          ties.push(tie);
          props.push(tie.prop);
          tethered.add(p.cell.key);
        }
        const toe = bankToe(p, p.cell.stitchContact, channelRim, art);
        if (toe) props.push(toe);
      }
    for (let i = 1; i < peaks.length; i++) {
      const a = peaks[i - 1],
        b = peaks[i];
      if (tileBound && !a.cell.near.includes(b.cell)) continue;
      if (
        channelRim &&
        (tethered.has(a.cell.key) ||
          tethered.has(b.cell.key) ||
          Math.abs(a.cell.bandStep - b.cell.bandStep) > 1)
      )
        continue;
      const gap = Math.hypot(a.x - b.x, (a.base - b.base) / scenePitch);
      if (
        gap > 4.3 ||
        (!tileBound && Math.abs(a.x - b.x) < 0.34) ||
        (a.stage === solid && b.stage === solid) ||
        (a.stage !== outline &&
          b.stage !== outline &&
          random(b.cell, 322) < (tileBound ? 0.18 : 0.5))
      )
        continue;
      // Whole and half-painted faces pull the fainter mountain into place.
      const tie = a.stage >= b.stage ? makeTie(a, b) : makeTie(b, a);
      ties.push(tie);
      props.push(tie.prop);
    }
    // A few unpainted crests pull out over the surrounding open floor. Leave
    // the other banks bare, and keep the far ends clear of neighbouring relief.
    if (tileBound || channelRim || index % 3 === 2) continue;
    const fading = peaks
      .filter((p) => p.stage !== solid && !tethered.has(p.cell.key))
      .sort((a, b) => a.stage - b.stage || random(a.cell, 759) - random(b.cell, 759));
    for (const p of fading) {
      const open = (p.cell.near ?? []).filter(
        (c) =>
          c?.biome === 'stitchwork' &&
          c.claimable &&
          !c.poi &&
          !moored.has(c.key) &&
          c.near?.filter(rock).length <= 2 &&
          Math.abs(c.xy[0] - p.x) > 0.75 &&
          c.xy[1] < p.base - 0.44,
      );
      const direction = index % 4 === 1 ? -1 : 1;
      open.sort((a, b) => (b.xy[0] - a.xy[0]) * direction || a.xy[1] - b.xy[1]);
      if (!open.length) continue;
      let anchor = open[0];
      if (index % 3 === 1) {
        const dx = anchor.xy[0] - p.x,
          dy = anchor.xy[1] - p.cell.xy[1];
        const farther = anchor.near
          .filter(
            (c) =>
              c?.biome === 'stitchwork' &&
              c.claimable &&
              !c.poi &&
              !moored.has(c.key) &&
              c.near.filter(rock).length <= 1,
          )
          .sort((a, b) => (b.xy[0] - a.xy[0]) * dx + (b.xy[1] - a.xy[1]) * dy);
        if (
          farther.length &&
          (farther[0].xy[0] - anchor.xy[0]) * dx + (farther[0].xy[1] - anchor.xy[1]) * dy > 0.35
        )
          anchor = farther[0];
      }
      const tie = sweep(p, anchor, sources, profiles);
      ties.push(tie);
      props.push(tie.prop);
      moored.add(anchor.key);
      break;
    }
  }
  return {
    props,
    motion(ctx: CanvasRenderingContext2D, seconds: number) {
      const t = ctx.getTransform();
      if (t.a < 13) return;
      ctx.save();
      for (const tie of ties) {
        if (
          tie.right * t.a + t.e < 0 ||
          tie.left * t.a + t.e > ctx.canvas.width ||
          tie.bottom * t.d + t.f < 0 ||
          tie.top * t.d + t.f > ctx.canvas.height
        )
          continue;
        const travel = (seconds * 0.092 + tie.phase) % 1;
        if (travel < 0.74) {
          const u = travel / 0.74,
            point = sample(tie.strands[0], u);
          bead(ctx, point, 0.013, 0.68 * Math.sin(Math.PI * u));
        } else {
          bead(ctx, tie.knot, tie.glint * 1.1, 0.45 * Math.sin((Math.PI * (travel - 0.74)) / 0.26));
        }
      }
      ctx.restore();
    },
  };
}
