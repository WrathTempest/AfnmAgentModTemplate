// The island study needs real plates for the waterfall and span masks
// before the map knows how many islands share the texture budget.

export interface Plate {
  x: number;
  y: number;
  width: number;
  height: number;
  paper?: HTMLCanvasElement;
  rock?: HTMLCanvasElement;
}
const surveys = new WeakMap();

const extras = new WeakMap();

export function plate<Args extends unknown[], Tile extends Plate | undefined>(
  paint: (...args: [...Args, number]) => Tile,
  ...args: Args
): Tile {
  const density = 64;
  const p = paint(...args, density);
  if (p) {
    surveys.set(p, {
      density,
      ready: false,
      area: p.width * p.height,
      render: (scale: number) => paint(...args, scale),
    });
  }
  return p;
}

export function register(owner: object, tiles: Plate[]) {
  extras.set(owner, tiles);
}

// Called once the crossing survey is complete. Replace the survey
// raster in place so depth tests and the artwork use the same rim.
export function prepareIslands(
  islands: { plates: Plate[]; span?: (ctx: CanvasRenderingContext2D) => void }[],
) {
  const tiles: Plate[] = [];
  for (const island of islands) {
    tiles.push(...island.plates, ...extras.get(island.plates));
  }
  for (const island of islands) {
    if (island.span) tiles.push(...extras.get(island.span));
  }
  const area = tiles.reduce((sum, p) => sum + surveys.get(p).area, 0);
  // Leave headroom for local changes. A slight change in the atlas's
  // average density should never trigger a repaint of every island.
  const density = Math.max(16, Math.min(272, 8 * Math.floor(Math.sqrt(12_000_000 / area) / 8)));
  let pixels = 0;
  const existing: Plate[] = [];
  const updates: Plate[] = [];
  for (const tile of tiles) {
    const survey = surveys.get(tile);
    if (survey.ready) {
      const image = tile.paper ?? tile.rock;
      if (!image) throw new Error('Missing island plate artwork.');
      pixels += image.width * image.height;
      if (survey.density > density) existing.push(tile);
    } else {
      pixels += survey.area * density ** 2;
      updates.push(tile);
    }
  }
  if (pixels > 13_500_000) {
    // Trim just the largest oversized sheets until the atlas fits.
    const target = Math.max(16, Math.floor(density * 0.9));
    const saving = (tile) => {
      const survey = surveys.get(tile);
      return survey.area * (survey.density ** 2 - target ** 2);
    };
    for (const tile of existing.sort((a, b) => saving(b) - saving(a))) {
      if (pixels <= 13_000_000) break;
      pixels -= saving(tile);
      const survey = surveys.get(tile);
      Object.assign(tile, survey.render(target));
      survey.density = target;
    }
  }
  for (const tile of updates) {
    const survey = surveys.get(tile);
    if (survey.density !== density) Object.assign(tile, survey.render(density));
    survey.density = density;
    survey.ready = true;
  }
}

export function drawPlates(ctx: CanvasRenderingContext2D, tiles: Plate[]) {
  const { a, d, e, f } = ctx.getTransform();
  const left = -e / a,
    right = (ctx.canvas.width - e) / a;
  const top = -f / d,
    bottom = (ctx.canvas.height - f) / d;
  for (const p of tiles) {
    if (p.x + p.width <= left || p.x >= right || p.y + p.height <= top || p.y >= bottom) continue;
    const image = p.paper ?? p.rock;
    if (!image) throw new Error('Missing island plate artwork.');
    ctx.drawImage(image, p.x, p.y, p.width, p.height);
  }
}
