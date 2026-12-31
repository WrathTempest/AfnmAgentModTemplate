import { genericMan8 } from '../../../characters/generic/genericMan8';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { celestialTalonPlus } from '../../../items/artefacts/celestialTalon';
import { intensifyLight } from '../../../techniques/celestial/2/intensifyLight';
import { moonrise } from '../../../techniques/celestial/1/moonrise';
import { heavenlyBlast } from '../../../techniques/celestial/2/heavenlyBlast';
import { moonveil } from '../../../techniques/celestial/1/moonveil';

export const linTianzing: EnemyEntity = {
  ...genericMan8,
  name: 'Lin Tianzing',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [moonrise, moonveil, intensifyLight, heavenlyBlast],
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
  artefacts: [celestialTalonPlus],
  pills: [
    {
      condition: 'hp < 0.6 * maxhp',
      pill: healingPillMap.meridianOpening,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.meridianOpening,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.meridianOpening,
    },
  ],
};
