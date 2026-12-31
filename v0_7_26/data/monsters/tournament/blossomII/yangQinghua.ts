import { fungalBlight } from '../../../techniques/blossom/2/fungalBlight';
import { genericWoman7 } from '../../../characters/generic/genericWoman7';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { razorRose } from '../../../techniques/blossom/1/razorRose';
import { petalCascade } from '../../../techniques/blossom/1/petalCascade';
import { flag } from '../../../../util/flag';
import { fragrantBlossom } from '../../../techniques/blossom/blossom';
import { scatterBlossoms } from '../../../techniques/blossom/1/scatterBlossoms';
import { celestialTalon } from '../../../items/artefacts/celestialTalon';
import { fragrantMultiplication } from '../../../techniques/blossom/2/fragrantMultiplication';

export const yangQinghua: EnemyEntity = {
  ...genericWoman7,
  name: 'Yang Qinghua',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [fungalBlight, razorRose, razorRose, fragrantMultiplication],
    },
    {
      name: 'unleash',
      techniques: [scatterBlossoms, scatterBlossoms, fragrantMultiplication, petalCascade],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(fragrantBlossom.name)} > 20`,
      stance: 'unleash',
      repeatable: true,
    },
  ],
  drops: [],
  artefacts: [celestialTalon],
  pills: [
    {
      condition: 'hp < 0.7 * maxhp',
      pill: regenPillPlusMap.meridianOpening,
    },
    {
      condition: '1',
      pill: ironskinPillPlusMap.meridianOpening,
    },
  ],
};
