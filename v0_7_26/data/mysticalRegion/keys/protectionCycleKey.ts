import { MysticalKeyItem } from '../../../types/item';
import { protectionCycleBlessing } from '../blessings/protectionCycle';
import { berryPoolV } from './rewardPools/berryPool';
import { mountPoolMap } from './rewardPools/mountPool';
import { pillPoolV } from './rewardPools/pillPool';

import icon from '../../../assets/item/mysticalKey/protectionCycleKey.png';
import { clothingPoolMap } from './rewardPools/clothingPool';
import { cauldronPoolMap } from './rewardPools/cauldronPool';
import { corruptKeyPoolVName } from './rewardPools/corruptKeyPoolName';

export const protectionKeyV: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'balanced',
  rewardRarities: ['qitouched', 'empowered'],
  factionCurses: [protectionCycleBlessing.buff.name],
  difficulty: 'Middle',
  rewardPools: [
    mountPoolMap.pillarCreation.name,
    clothingPoolMap.pillarCreation.name,
    cauldronPoolMap.pillarCreation.name,
    pillPoolV.name,
    berryPoolV.name,
  ],
  hasCorePedestal: false,
  name: 'Protection Key (V)',
  description:
    'The deepest point of any Mystical Region is guarded by a terrifying echo of the celestial emperor himself. Unlike the man that once ruled the heavens, they are seemingly mindless beasts, screaming and raging against any who venture within. Yet, the further one progresses through the realms, the less mad these reflections seem. It is said that if anyone managed to reach the ninth realm, maybe these echoes would have lucidity enough to speak.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const protectionKeyVPlus: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'elite',
  rewardRarities: ['empowered', 'resplendent'],
  factionCurses: [protectionCycleBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    mountPoolMap.pillarCreation.name,
    clothingPoolMap.pillarCreation.name,
    cauldronPoolMap.pillarCreation.name,
    pillPoolV.name,
    berryPoolV.name,
    corruptKeyPoolVName,
  ],
  hasCorePedestal: true,
  name: 'Protection Key+ (V)',
  description:
    'The deepest point of any Mystical Region is guarded by a terrifying echo of the celestial emperor himself. Unlike the man that once ruled the heavens, they are seemingly mindless beasts, screaming and raging against any who venture within. Yet, the further one progresses through the realms, the less mad these reflections seem. It is said that if anyone managed to reach the ninth realm, maybe these echoes would have lucidity enough to speak.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const protectionKeys = [protectionKeyV, protectionKeyVPlus];
