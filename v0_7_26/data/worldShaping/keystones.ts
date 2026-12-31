import type { LandmarkArt, WorldKeystone } from '../../types/worldShaping';
import { crag, token, loadToken } from '../../screens/worldShaping/map/landmark';
import { atlasImage } from '../../screens/worldShaping/terrain/image';
import cloudsUrl from '../../assets/worldShaping/terrain/atlas/clouds.webp';
import bronze from '../../assets/worldShaping/terrain/atlas/bronze.webp';
import spark from '../../assets/worldShaping/pillars/crystal-spark.png';
import yichanFormationCoreImage from '../../assets/item/pillarShard/yichanFormationCore.png';
type Brush = CanvasRenderingContext2D;
let clouds: HTMLImageElement | undefined;
export async function loadKeystones() {
  [clouds] = await Promise.all([atlasImage(cloudsUrl), loadToken(bronze)]);
}
export function mist(c: Brush, t: number, y: number, width: number) {
  if (!clouds?.naturalWidth) return;
  c.save();
  c.globalAlpha *= 0.72;
  c.drawImage(clouds, -width / 2 + 6 * Math.sin(t * 0.29), y - 7, width, 14);
  c.restore();
}

function skyBreak(c: Brush, art: LandmarkArt, t: number) {
  c.save();
  c.translate(0, -28);
  c.rotate(t * 0.1);
  token(c, bronze, 23);
  c.restore();
  for (const sign of [-1, 1]) {
    const y = Math.sin(t + sign) * 1.3;
    crag(c, art, 'stepped-scarp', sign * 20, y + 4, sign * 32, 19);
    crag(c, art, 'rocks-2', sign * 26, y - 23, -sign * 10, 9);
    crag(c, art, 'rocks-1', sign * 19, y - 40, sign * 7, 5);
  }
  mist(c, t, -2, 54);
}

export function crystalSpark(foot: number): Pick<WorldKeystone, 'image' | 'marker'> {
  return {
    image: spark,
    marker: { kind: 'pillar', foot, heightRatio: 0.6, anchors: [0.295, 0.88] },
  };
}

export const ravineKeystone: WorldKeystone = {
  qitherPoints: 1,
  ...crystalSpark(14),
  hue: '#afdbff',
  terrain(c, _art, t) {
    mist(c, t, 6, 67);
  },
};

export const yichanFormationCore: WorldKeystone = {
  qitherPoints: 1,
  image: yichanFormationCoreImage,
  marker: { kind: 'shard', summit: 28 },
  hue: '#c4acff',
  terrain: skyBreak,
};
