import { panelReader, type Panel } from '../../../../../screens/worldShaping/terrain/atlas';
import groveSheet from '../../../../../assets/worldShaping/terrain/atlas/dormant-forest.webp';

// Register the paired stands with Living World's atlas reader. The
// regular woodland painter chooses the stand, its footprint and mip.
const stands = ['stand-1', 'stand-3', 'stand-4'];

export async function loadDormantForest() {
  const sheet = new Image();
  sheet.src = groveSheet;
  const panels = new Map<string, Panel>();
  const getImage = panelReader((name) => panels.get(name));
  await sheet.decode();
  const width = sheet.naturalWidth / 4;
  const height = sheet.naturalHeight / (stands.length * 2);
  const variants = Array.from({ length: 8 }, (_, variant: number) => {
    const prefix = 'dormant-' + variant + '-';
    const x = (variant % 4) * width;
    const top = variant >= 4 ? stands.length : 0;
    for (const [row, name] of stands.entries()) {
      panels.set(prefix + name, { sheet, rect: [x, (row + top) * height, width, height] });
    }
    return { getImage: (name: string, pixels?: number) => getImage(prefix + name, pixels) };
  });
  const dormantForest = (seed: number, infested: boolean) =>
    variants[Math.floor(seed * 4) + (infested ? 4 : 0)];
  return dormantForest;
}
