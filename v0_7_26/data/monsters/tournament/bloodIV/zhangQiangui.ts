import { genericMan2 } from '../../../characters/generic/genericMan2';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { nineMountainHammerPlus } from '../../../items/artefacts/nineMountainHammer';
import { bleedingMark } from '../../../techniques/blood/2/bleedingMark';
import { immortalAmplification } from '../../../techniques/blood/2/immortalAmplification';
import { bloodyAmplification } from '../../../techniques/blood/2/bloodyAmplification';
import { consumeCorruption } from '../../../techniques/blood/1/consumeCorruption';
import { surgingCorruption } from '../../../techniques/blood/3/surgingCorruption';
import { arterialEjection } from '../../../techniques/blood/1/arterialEjection';
import { techniqueFromKnown } from '../../../../util/techniqueFromKnown';

const masteredMark = techniqueFromKnown({
  name: bleedingMark.name,
  mastery: [
    {
      name: 'heal',
      tier: 'resplendent',
    },
    {
      name: 'power',
      tier: 'resplendent',
    },
    {
      name: 'power',
      tier: 'resplendent',
    },
    {
      name: 'heal',
      tier: 'incandescent',
    },
  ],
});

export const zhangQuiangui: EnemyEntity = {
  ...genericMan2,
  name: 'Zhang Quiangui',

  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'setup',
      techniques: [
        masteredMark,
        masteredMark,
        immortalAmplification,
        masteredMark,
        bloodyAmplification,
        consumeCorruption,
      ],
    },
    {
      name: 'bolt',
      techniques: [
        surgingCorruption,
        arterialEjection,
        arterialEjection,
        arterialEjection,
        consumeCorruption,
        consumeCorruption,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'bolt',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: '1',
      stance: 'setup',
    },
  ],
  drops: [],
  artefacts: [nineMountainHammerPlus],
  pills: [
    {
      condition: 'hp < 0.6 * maxhp',
      pill: regenPillMap.coreFormation,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.coreFormation,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillMap.coreFormation,
    },
  ],
};
