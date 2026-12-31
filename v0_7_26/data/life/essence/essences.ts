import { breathEssence } from './breathEssence';
import { devotionEssence } from './devotionEssence';
import { elationEssence } from './elationEssence';
import { growthEssence } from './growthEssence';
import { marrowEssence } from './marrowEssence';
import { memoryEssence } from './memoryEssence';
import { prideEssence } from './prideEssence';
import { pulseEssence } from './pulseEssence';
import { scarEssence } from './scarEssence';
import { sorrowEssence } from './sorrowEssence';

import { LifeEssenceItem } from '../../../types/item';

export const essences: LifeEssenceItem[] = [
  breathEssence,
  devotionEssence,
  elationEssence,
  growthEssence,
  marrowEssence,
  memoryEssence,
  prideEssence,
  pulseEssence,
  scarEssence,
  sorrowEssence,
];

export const essenceMap: Record<string, LifeEssenceItem> = essences.reduce(
  (map, essence) => {
    map[essence.name] = essence;
    return map;
  },
  {} as Record<string, LifeEssenceItem>,
);
