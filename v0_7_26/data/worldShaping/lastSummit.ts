import type { WorldKeystone } from '../../types/worldShaping';
import type { MountainRange } from './firstPeakRange';
import { crystalSpark } from './keystones';
import { atlasImage } from '../../screens/worldShaping/terrain/image';
import { panelReader, type Panel } from '../../screens/worldShaping/terrain/atlas';
import { glow, disk } from '../../screens/worldShaping/map/ink';
import starfallUrl from '../../assets/worldShaping/terrain/survey/starfall.webp';

type Brush = CanvasRenderingContext2D;
let sheet: HTMLImageElement | undefined;
// The survey and the game share the same registration points. In each
// panel the crystal's ground contact is at horizontal centre and row zero.
export const impactScale = 5;
export const impactPanels = {
  dust: { width: 208, top: -64, height: 128, row: 64 },
  core: { width: 132, top: -30, height: 48, row: 158 },
  iron: { width: 132, top: -14, height: 36, row: 202 },
};
type Layer = keyof typeof impactPanels;
const rects = new Map<string, Panel['rect']>();
for (const [name, p] of Object.entries(impactPanels)) {
  rects.set(name, [
    ((impactPanels.dust.width - p.width) * impactScale) / 2,
    (p.row + p.top) * impactScale,
    p.width * impactScale,
    p.height * impactScale,
  ]);
}
const layers = panelReader((name) => {
  const rect = rects.get(name);
  if (sheet && rect) return { sheet, rect };
});
function paint(c: Brush, layer: Layer) {
  const { width, top, height } = impactPanels[layer];
  const image = layers(layer, width * Math.abs(c.getTransform().a));
  c.drawImage(image, -width / 2, top, width, height);
}
const stars = [
  [-46, -3],
  [-37, -8],
  [-29, -12],
  [-42, 1],
  [-30, 6],
  [-20, 6],
  [32, -12],
  [37, -9],
  [44, -6],
  [42, 2],
  [29, 6],
  [24, 8],
  [-24, 10],
  [14, 6],
];

export const starfall: WorldKeystone = {
  qitherPoints: 1,
  ...crystalSpark(7),
  hue: '#c6fff0',
  async preload() {
    sheet = await atlasImage(starfallUrl);
  },
  ground(c) {
    paint(c, 'dust');
  },
  terrain(c) {
    paint(c, 'core');
  },
  foreground(c, t) {
    c.save();
    paint(c, 'iron');
    c.globalCompositeOperation = 'screen';
    for (const [i, [x, y]] of stars.entries()) {
      const spark = (0.5 + 0.5 * Math.sin(t * (1.35 + 0.09 * i) + i * 2.38)) ** 4;
      c.globalAlpha = 0.24 + 0.76 * spark;
      glow(c, x, y, 2 + spark * 3, '#74baffca');
      disk(c, x, y, 0.24 + 0.45 * spark);
      c.fillStyle = '#f4ffff';
      c.fill();
    }
    c.restore();
  },
};

export const impactRim: MountainRange = {
  recessed: true,
  columns: [
    [-31, 52, 52],
    [-30, 51, 52],
    [-29, 50, 50],
    [-29, 52, 52],
    [-28, 49, 49],
    [-28, 52, 53],
    [-27, 49, 49],
    [-26, 48, 49],
    [-26, 52, 52],
    [-25, 48, 48],
    [-25, 51, 51],
    [-24, 48, 50],
    [-23, 48, 49],
  ],
  peaks: [
    { anchor: '-28,49', art: 'ridge-twins', x: -25, top: -71, width: 56, height: 35 },
    { anchor: '-27,49', art: 'ridge-shoulder', x: 3, top: -64, width: 41, height: 28 },
    { anchor: '-26,48', art: 'ridge-shoulder', x: 31, top: -63, width: 53, height: 32, flip: true },
    { anchor: '-29,50', art: 'ridge-spur', x: -59, top: -58, width: 57, height: 33 },
    { anchor: '-25,48', art: 'ridge-spire', x: 70, top: -58, width: 48, height: 35 },
    { anchor: '-30,51', art: 'ridge-twins', x: -83, top: -41, width: 55, height: 31 },
    { anchor: '-24,48', art: 'ridge-spur', x: 91, top: -43, width: 56, height: 35, flip: true },
    { anchor: '-26,49', art: 'impact-wall', x: 0, top: -70, width: 208, height: 84 },
    { anchor: '-31,52', art: 'ridge-shoulder', x: -91, top: -14, width: 29, height: 17 },
    { anchor: '-31,52', art: 'ridge-shoulder', x: -101, top: -29, width: 48, height: 31 },
    { anchor: '-23,48', art: 'ridge-twins', x: 105, top: -26, width: 50, height: 31 },
    { anchor: '-30,52', art: 'ridge-spur', x: -97, top: -16, width: 44, height: 29, flip: true },
    { anchor: '-24,49', art: 'ridge-buttress', x: 96, top: -22, width: 45, height: 38 },
    { anchor: '-23,49', art: 'ridge-shoulder', x: 107, top: -10, width: 41, height: 26 },
    { anchor: '-29,52', art: 'ridge-shoulder', x: -77, top: -4, width: 51, height: 30, flip: true },
    { anchor: '-24,50', art: 'ridge-spur', x: 77, top: -3, width: 55, height: 31 },
    { anchor: '-28,52', art: 'ridge-twins', x: -57, top: 13, width: 47, height: 27, flip: true },
    { anchor: '-25,51', art: 'ridge-shoulder', x: 51, top: 16, width: 48, height: 25 },
    { anchor: '-29,52', art: 'ridge-twins', x: -78, top: 12, width: 35, height: 20 },
    { anchor: '-25,51', art: 'ridge-spur', x: 66, top: 15, width: 38, height: 24 },
    { anchor: '-28,53', art: 'ridge-spur', x: -34, top: 25, width: 47, height: 27, flip: true },
    { anchor: '-26,52', art: 'ridge-spur', x: 32, top: 24, width: 44, height: 28 },
  ],
};
