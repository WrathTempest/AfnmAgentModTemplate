import { genericWoman2 } from '../../../characters/generic/genericWoman2';
import { EnemyEntity } from '../../../../types/entity';

import { healingPillMap, healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import { exsanguinate } from '../../../techniques/blood/2/exsanguinate';
import { purityTalismanIII } from '../../../items/talisman/purityTalisman';
import { nineMountainHammerPlus } from '../../../items/artefacts/nineMountainHammer';
import { surgingCorruption } from '../../../techniques/blood/3/surgingCorruption';
import { arterialEjection } from '../../../techniques/blood/1/arterialEjection';
import { consumeCorruption } from '../../../techniques/blood/1/consumeCorruption';

export const linXuewei: EnemyEntity = {
  ...genericWoman2,
  name: 'Lin Xuewei',

  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'medium+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [
        surgingCorruption,
        arterialEjection,
        exsanguinate,
        exsanguinate,
        exsanguinate,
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
  talismans: [purityTalismanIII],
  pills: [
    {
      condition: 'hp < 0.7 * maxhp',
      pill: healingPillPlusMap.coreFormation,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillMap.coreFormation,
    },
  ],
};
