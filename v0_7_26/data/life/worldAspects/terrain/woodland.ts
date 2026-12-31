import type { WorldWoodland, WorldTreeInk, WorldTreeStand } from '../../../../types/worldScenery';

type ForestInk = 'jade' | 'rose' | 'frost' | 'rime' | 'silver' | 'rust' | 'char' | 'copper';
const foliage = new WeakMap<HTMLCanvasElement, Map<string, HTMLCanvasElement>>();
function forestInk(image: HTMLCanvasElement, kind: ForestInk, strength: number) {
  // Share five pigment mixtures across the atlas. A light wash changes
  // the needles without softening the black lines around their crowns.
  const stops = Math.round(5 * Math.min(1, Math.max(0, strength)));
  if (!stops) return image;
  const key = kind + stops;
  let inks = foliage.get(image);
  if (!inks) foliage.set(image, (inks = new Map()));
  const cached = inks.get(key);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  const w = (canvas.width = image.width),
    h = (canvas.height = image.height);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw Error('Canvas unavailable');
  ctx.drawImage(image, 0, 0);
  const data = ctx.getImageData(0, 0, w, h),
    px = data.data;
  for (let i = 0; i < px.length; i += 4) {
    if (px[i + 3] < 2) continue;
    const r = px[i],
      g = px[i + 1],
      b = px[i + 2];
    const v = Math.min(1, px[i + 1] / 177);
    const light = v * v;
    if (kind === 'jade') {
      px[i] = 19 + 103 * light;
      px[i + 1] = 40 + 184 * v;
      px[i + 2] = 39 + 133 * light;
    } else if (kind === 'rose') {
      px[i] = 48 + 223 * v;
      px[i + 1] = 22 + 143 * light;
      px[i + 2] = 38 + 125 * light;
    } else if (kind === 'frost') {
      px[i] = 35 + 184 * light;
      px[i + 1] = 53 + 177 * light;
      px[i + 2] = 72 + 165 * light;
    } else if (kind === 'rime') {
      px[i] = 28 + 146 * light;
      px[i + 1] = 52 + 154 * light;
      px[i + 2] = 56 + 151 * light;
    } else if (kind === 'silver') {
      px[i] = 44 + 141 * light;
      px[i + 1] = 35 + 131 * light;
      px[i + 2] = 61 + 150 * light;
    } else if (kind === 'rust') {
      px[i] = 66 + 124 * light;
      px[i + 1] = 31 + 69 * light;
      px[i + 2] = 31 + 32 * light;
    } else if (kind === 'char') {
      px[i] = 35 + 88 * light;
      px[i + 1] = 26 + 54 * light;
      px[i + 2] = 34 + 40 * light;
    } else if (kind === 'copper') {
      px[i] = 35 + 130 * v;
      px[i + 1] = 28 + 98 * v;
      px[i + 2] = 27 + 42 * v;
    }
    px[i] = r + ((px[i] - r) * stops) / 5;
    px[i + 1] = g + ((px[i + 1] - g) * stops) / 5;
    px[i + 2] = b + ((px[i + 2] - b) * stops) / 5;
  }
  ctx.putImageData(data, 0, 0);
  inks.set(key, canvas);
  return canvas;
}

export function pigment(kind: ForestInk): WorldTreeInk {
  return (image, strength) => forestInk(image, kind, strength);
}
export const jade = pigment('jade');
export const rose = pigment('rose');
const frost = pigment('frost'),
  rime = pigment('rime'),
  char = pigment('char'),
  copper = pigment('copper');
export const oldGrowth: WorldWoodland = { suppliesTrees: true, groveStrength: 1 };

// On a sheltered slope trees outlast the advancing snow. A stream or the
// lee of a rocky outcrop also protects pockets of woodland from a fire.
function shelter(site: WorldTreeStand, protection: number) {
  const cover = 0.39 * site.fold + 0.31 * site.glade + 0.45 * site.rain + 0.17 * site.rock;
  const sheltered =
    site.forest && !site.border ? Math.min(1, Math.max(0, 0.31 + cover + 0.16 * site.water)) : 0;
  return Math.min(1, 0.33 * site.neighbours + sheltered * protection);
}
export const snowWood: WorldWoodland = {
  fringe: { group: 'frost', tint: frost },
  groveStrength: 0.7,
  stand(site) {
    const survive = site.rock > 0.85 && site.rain > 0.07 ? 1 : shelter(site, 1.03);
    if (survive < 0.06 || site.seed > 0.08 + survive) return;
    return { tint: site.seed < 0.6 ? frost : rime, strength: 1 - 0.085 * site.neighbours };
  },
};
export const burntWood: WorldWoodland = {
  fringe: { group: 'warm', tint: copper },
  shadowOpacity: 0.23,
  stand(site) {
    const survive = shelter(site, 0.68);
    if (site.border || survive < 0.06 || site.seed > 0.08 + survive) return;
    return {
      tint: survive > 0.8 && site.seed < 0.34 ? copper : char,
      strength: 1 - 0.085 * site.neighbours,
    };
  },
};
function remnant(group: string, tint: WorldTreeInk): WorldWoodland {
  return {
    fringe: { group, tint },
    stand({ seed, neighbours }) {
      if (neighbours < 0.22 + 1.8 * seed || seed > 0.26) return;
      return { tint, strength: 1 };
    },
  };
}
export const silverWood = remnant('silver', pigment('silver'));
export const silkWood = remnant('warm', pigment('rust'));
