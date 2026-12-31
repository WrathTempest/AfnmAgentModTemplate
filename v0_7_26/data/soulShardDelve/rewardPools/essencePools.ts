import { DelveDropPool, LifeEssenceItem } from '../../../types';
import { tr } from '../../../util/translation';
import { breathEssence } from '../../life/essence/breathEssence';
import { devotionEssence } from '../../life/essence/devotionEssence';
import { elationEssence } from '../../life/essence/elationEssence';
import { growthEssence } from '../../life/essence/growthEssence';
import { marrowEssence } from '../../life/essence/marrowEssence';
import { prideEssence } from '../../life/essence/prideEssence';
import { pulseEssence } from '../../life/essence/pulseEssence';
import { scarEssence } from '../../life/essence/scarEssence';
import { sorrowEssence } from '../../life/essence/sorrowEssence';

const createEssencePool = (essence: LifeEssenceItem): DelveDropPool => ({
  id: essence.name,
  displayName: essence.displayName ?? tr(essence.name),
  items: [
    {
      name: essence.name,
      stacks: 1,
      rarity: 'qitouched',
    },
    {
      name: essence.name,
      stacks: 3,
      rarity: 'empowered',
    },
    {
      name: essence.name,
      stacks: 5,
      rarity: 'resplendent',
    },
    {
      name: essence.name,
      stacks: 7,
      rarity: 'incandescent',
    },
    {
      name: essence.name,
      stacks: 9,
      rarity: 'transcendent',
    },
  ],
});

export type DroppableEssence =
  | 'breath'
  | 'devotion'
  | 'elation'
  | 'growth'
  | 'marrow'
  | 'pride'
  | 'pulse'
  | 'scar'
  | 'sorrow';

export const essencePoolMap: Record<DroppableEssence, DelveDropPool> = {
  breath: createEssencePool(breathEssence),
  devotion: createEssencePool(devotionEssence),
  elation: createEssencePool(elationEssence),
  growth: createEssencePool(growthEssence),
  marrow: createEssencePool(marrowEssence),
  pride: createEssencePool(prideEssence),
  pulse: createEssencePool(pulseEssence),
  scar: createEssencePool(scarEssence),
  sorrow: createEssencePool(sorrowEssence),
};
