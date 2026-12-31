import type { WorldWaterDefinition } from '../../../types/worldAspectRendering';
import { ash, steam } from './thermalPlumes';

export const freshwater: WorldWaterDefinition = { tags: ['freshwater'] };
export const meltwater: WorldWaterDefinition = { tags: ['freshwater', 'glacial'] };
export const moltenMetal: WorldWaterDefinition = { tags: ['molten'] };
export const suspendedWater: WorldWaterDefinition = { tags: ['suspended'] };

export const lava: WorldWaterDefinition = {
  tags: ['molten', 'lava'],
  plumes: [{ minimumCells: 3, create: ash('#443646d1', 11) }],
  transitions: [
    { withTag: 'glacial', spacing: 38, create: steam('#c2dbf17e', 0.39) },
    { withTag: 'freshwater', spacing: 38, create: steam('#c2dbf17e', 0.255) },
  ],
};
