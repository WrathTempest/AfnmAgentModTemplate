import { MysticalKeyItem } from '../../../types';
import { edictBlessing } from '../blessings/edict';
import { artefactPoolMap } from './rewardPools/artefactPool';
import { berryPoolVI } from './rewardPools/berryPool';
import { condensationArtPoolMap } from './rewardPools/condensationArtPool';
import { corruptKeyPoolVIName } from './rewardPools/corruptKeyPoolName';
import { pillPoolVI } from './rewardPools/pillPool';
import { talismanPoolMap } from './rewardPools/talismanPool';
import edictIcon from '../../../assets/item/mysticalKey/edictKey.png';

export const edictKey: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'balanced',
  rewardRarities: ['qitouched', 'empowered'],
  factionCurses: [edictBlessing.buff.name],
  difficulty: 'Middle',
  rewardPools: [
    condensationArtPoolMap.lifeFlourishing.name,
    artefactPoolMap.lifeFlourishing.name,
    talismanPoolMap.lifeFlourishing.name,
    pillPoolVI.name,
    berryPoolVI.name,
  ],
  hasCorePedestal: false,
  name: 'Edict Key',
  description:
    'The location of the tomb is no mere coincidence. Long ago, in the time of Yichan court, it is said something was uncovered there. A crypt that was dug too deeply and broke into something that should have been left alone. A discovery that instantly drew the eye of the emperor. The mausoleum valley was sealed for decades after that event, transformed into a hive of activity where only the most trusted of the Yichan court were allowed to enter. When it was finally complete, the great tomb of Lu Bu Lin stood proudly carved into the valley wall, whatever was uncovered buried deep within.',
  icon: edictIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};

export const edictKeyPlus: MysticalKeyItem = {
  kind: 'mystical_key',
  contentType: 'elite',
  rewardRarities: ['empowered', 'resplendent'],
  factionCurses: [edictBlessing.buff.name],
  difficulty: 'Late',
  rewardPools: [
    condensationArtPoolMap.lifeFlourishing.name,
    artefactPoolMap.lifeFlourishing.name,
    talismanPoolMap.lifeFlourishing.name,
    pillPoolVI.name,
    berryPoolVI.name,
    corruptKeyPoolVIName,
  ],
  hasCorePedestal: true,
  name: 'Edict Key+',
  description:
    'The location of the tomb is no mere coincidence. Long ago, in the time of Yichan court, it is said something was uncovered there. A crypt that was dug too deeply and broke into something that should have been left alone. A discovery that instantly drew the eye of the emperor. The mausoleum valley was sealed for decades after that event, transformed into a hive of activity where only the most trusted of the Yichan court were allowed to enter. When it was finally complete, the great tomb of Lu Bu Lin stood proudly carved into the valley wall, whatever was uncovered buried deep within.',
  icon: edictIcon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const edictKeys = [edictKey, edictKeyPlus];
