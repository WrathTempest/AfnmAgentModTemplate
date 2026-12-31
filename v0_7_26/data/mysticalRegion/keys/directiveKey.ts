import { MysticalKeyItem } from '../../../types';
import { directiveBlessing } from '../blessings/directive';
import { berryPoolVI } from './rewardPools/berryPool';
import { cauldronPoolMap } from './rewardPools/cauldronPool';
import { clothingPoolMap } from './rewardPools/clothingPool';
import { corruptKeyPoolVIName } from './rewardPools/corruptKeyPoolName';
import { mountPoolMap } from './rewardPools/mountPool';
import { pillPoolVI } from './rewardPools/pillPool';
import directiveIcon from '../../../assets/item/mysticalKey/directiveKey.png';

export const directiveKey: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'balanced',
  rewardRarities: ['qitouched', 'empowered'],
  factionCurses: [directiveBlessing.buff.name],
  difficulty: 'Middle',
  rewardPools: [
    mountPoolMap.lifeFlourishing.name,
    clothingPoolMap.lifeFlourishing.name,
    cauldronPoolMap.lifeFlourishing.name,
    pillPoolVI.name,
    berryPoolVI.name,
  ],
  hasCorePedestal: false,
  name: 'Directive Key',
  description:
    "As one delves deeper into the Mystical Regions the push back of it's inhabitants continues to climb. Mindless, continuous, and frenzied creatures stop at nothing to expel intruders the instant they are detected. Clearly they differ from the typical spirit beast of the continent, but what drives them? Is there someone maintaining their orders, <b><i>do</i></b> they have orders? How do they continue to populate the space even after decades?",
  icon: directiveIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};

export const directiveKeyPlus: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'elite',
  rewardRarities: ['empowered', 'resplendent'],
  factionCurses: [directiveBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    mountPoolMap.lifeFlourishing.name,
    clothingPoolMap.lifeFlourishing.name,
    cauldronPoolMap.lifeFlourishing.name,
    pillPoolVI.name,
    berryPoolVI.name,
    corruptKeyPoolVIName,
  ],
  hasCorePedestal: true,
  name: 'Directive Key+',
  description:
    "As one delves deeper into the Mystical Regions the push back of it's inhabitants continues to climb. Mindless, continuous, and frenzied creatures stop at nothing to expel intruders the instant they are detected. Clearly they differ from the typical spirit beast of the continent, but what drives them? Is there someone maintaining their orders, <b><i>do</i></b> they have orders? How do they continue to populate the space even after decades?",
  icon: directiveIcon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const directiveKeys = [directiveKey, directiveKeyPlus];
