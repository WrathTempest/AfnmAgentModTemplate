import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/npc/faceless2.png';

import offensiveImage from '../../../assets/npc/faceless2-offensive.png';
import hitImage from '../../../assets/npc/faceless2-hit.png';

import { crushingDownpour } from '../../techniques/cloud/3/crushingDownpour';
import { cloudTalismanII } from '../../items/talisman/cloudTalisman';
import { yichanCenser } from '../../items/artefacts/yichanCenser';
import { gatherClouds } from '../../techniques/cloud/1/gatherClouds';
import { megavolt } from '../../techniques/cloud/3/megavolt';
import { soothingMist } from '../../techniques/cloud/1/soothingMist';

export const sketchyNobleThug2: EnemyEntity = {
  name: 'Sketchy Thug',
  image: image,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'medium',
  battleLength: 'long',
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [gatherClouds, soothingMist, crushingDownpour, gatherClouds, megavolt],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [],
  artefacts: [yichanCenser],
  talismans: [cloudTalismanII],
};
