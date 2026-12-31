import { genericWoman5 } from '../../../characters/generic/genericWoman5';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { consumeCorruption } from '../../../techniques/blood/1/consumeCorruption';
import { exsanguinate } from '../../../techniques/blood/2/exsanguinate';
import { reinforcementTalismanIV } from '../../../items/talisman/reinforcementTalisman';
import { nineMountainHammerPlus } from '../../../items/artefacts/nineMountainHammer';
import { surgingCorruption } from '../../../techniques/blood/3/surgingCorruption';
import { internalFocus } from '../../../techniques/blood/4/internalFocus';
import { arterialEjection } from '../../../techniques/blood/1/arterialEjection';

export const liXueyan: EnemyEntity = {
  ...genericWoman5,
  name: 'Li Xueyan',

  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [
        surgingCorruption,
        internalFocus,
        exsanguinate,
        arterialEjection,
        arterialEjection,
        consumeCorruption,
      ],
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
  artefacts: [nineMountainHammerPlus],
  talismans: [reinforcementTalismanIV],
  pills: [
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillMap.coreFormation,
    },
  ],
};
