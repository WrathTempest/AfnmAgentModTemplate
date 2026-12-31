import type { WorldWaterMaterial } from '../../../../../types/worldAspectRendering';
import { freshwater } from '../../water';

export const material: WorldWaterMaterial = {
  shallow: [133, 176, 171],
  deep: [47, 100, 129],
  gleam: [210, 230, 226],
  banks: true,
  shade: `ink=col;`,
};
export const water = { ...freshwater, material };
