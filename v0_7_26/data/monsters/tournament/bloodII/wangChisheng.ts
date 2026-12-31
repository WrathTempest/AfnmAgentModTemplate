import { genericMan5 } from '../../../characters/generic/genericMan5';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { bladeOfFirstMountainPlus } from '../../../items/artefacts/bladeOfFirstMountain';
import { arterialEjection } from '../../../techniques/blood/1/arterialEjection';
import { profaneBarrage } from '../../../techniques/blood/1/profaneBarrage';
import { bleedingMark } from '../../../techniques/blood/2/bleedingMark';
import { bloodyAmplification } from '../../../techniques/blood/2/bloodyAmplification';
import { consumeCorruption } from '../../../techniques/blood/1/consumeCorruption';
import { shieldTalismanMap } from '../../../items/talisman/shieldTalisman';

export const wangChisheng: EnemyEntity = {
  ...genericMan5,
  name: 'Wang Chisheng',

  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'block',
      techniques: [bleedingMark, bloodyAmplification, consumeCorruption, profaneBarrage],
    },
    {
      name: 'attack',
      techniques: [arterialEjection, arterialEjection, arterialEjection, consumeCorruption],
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
      condition: '1',
      stance: 'block',
    },
  ],
  drops: [],
  artefacts: [bladeOfFirstMountainPlus],
  talismans: [shieldTalismanMap.meridianOpening],
  pills: [
    {
      condition: 'hp < 0.7 * maxhp',
      pill: regenPillPlusMap.meridianOpening,
    },
    {
      condition: 'hp < 0.7 * maxhp',
      pill: regenPillPlusMap.meridianOpening,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillMap.meridianOpening,
    },
  ],
};
