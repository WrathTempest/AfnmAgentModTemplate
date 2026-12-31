import { genericMan5 } from '../../../characters/generic/genericMan5';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { arterialEjection } from '../../../techniques/blood/1/arterialEjection';
import { profaneExchange } from '../../../techniques/blood/3/profaneExchange';
import { chenmaiBellPlus } from '../../../items/artefacts/chenmaiBell';
import { surgingCorruption } from '../../../techniques/blood/3/surgingCorruption';
import { bleedingMark } from '../../../techniques/blood/2/bleedingMark';
import { bloodyAmplification } from '../../../techniques/blood/2/bloodyAmplification';
import { internalFocus } from '../../../techniques/blood/4/internalFocus';
import { ritualOfRegeneration } from '../../../techniques/blood/3/ritualOfRegeneration';
import { ritualOfWounding } from '../../../techniques/blood/2/ritualOfWounding';
import { shieldTalismanMap } from '../../../items/talisman/shieldTalisman';
import { techniqueFromKnown } from '../../../../util/techniqueFromKnown';
import { bloodBolt } from '../../../techniques/blood/1/bloodBolt';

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

export const wangChisheng: EnemyEntity = {
  ...genericMan5,
  name: 'Wang Chisheng',

  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'verylong',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'opener1',
      techniques: [
        bloodBolt,
        ritualOfRegeneration,
        internalFocus,
        internalFocus,
        masteredMark,
        bloodyAmplification,
      ],
    },
    {
      name: 'opener2',
      techniques: [
        arterialEjection,
        internalFocus,
        internalFocus,
        arterialEjection,
        internalFocus,
        profaneExchange,
      ],
    },
    {
      name: 'attack',
      techniques: [
        surgingCorruption,
        internalFocus,
        ritualOfRegeneration,
        bloodBolt,
        ritualOfWounding,
        arterialEjection,
      ],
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
      stance: 'opener1',
    },
    {
      kind: 'single',
      condition: '1',
      stance: 'opener2',
    },
  ],
  drops: [],
  artefacts: [chenmaiBellPlus],
  talismans: [shieldTalismanMap.coreFormation],
  pills: [
    {
      condition: 'hp < 0.7 * maxhp',
      pill: regenPillPlusMap.coreFormation,
    },
  ],
};
