import { genericMan3 } from '../../characters/generic/genericMan3';
import { EnemyEntity } from '../../../types/entity';

import { healingPillPlusMap } from '../../items/pills/combatPills/healingPill';
import { regenPillPlusMap } from '../../items/pills/combatPills/regenPill';
import { changingTidesPlus } from '../../items/artefacts/changingTides';
import { shieldTalismanMap } from '../../items/talisman/shieldTalisman';
import { endlessShattering } from '../../techniques/weapon/3/endlessShattering';
import { hammerAnvil } from '../../techniques/weapon/1/hammerAnvil';
import { spinGrinder } from '../../techniques/weapon/2/spinGrinder';
import { fracturingHammer } from '../../techniques/weapon/3/fracturingHammer';
import { forgeDancingSword } from '../../techniques/weapon/1/forgeDancingSword';
import { forgeFleetingShield } from '../../techniques/weapon/1/forgeFleetingShield';
import { armourUp } from '../../techniques/weapon/2/armourUp';
import { createWeakpoint } from '../../techniques/weapon/1/createWeakpoint';
import { replicateMaterials } from '../../techniques/weapon/3/replicateMaterials';
import { forgeDart } from '../../techniques/weapon/1/forgeDart';

export const genericMaleLesserNoble: EnemyEntity = {
  ...genericMan3,
  name: 'Angry Noble Cultivator',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Early',
  difficulty: 'medium',
  battleLength: 'medium',
  talismans: [shieldTalismanMap.qiCondensation],
  artefacts: [changingTidesPlus],
  pillsPerRound: 1,
  pills: [
    {
      condition: 'hp < 0.7 * maxhp',
      pill: regenPillPlusMap.qiCondensation,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.qiCondensation,
    },
  ],
  stances: [
    {
      name: 'setup',
      techniques: [
        endlessShattering,
        hammerAnvil,
        forgeDancingSword,
        spinGrinder,
        fracturingHammer,
      ],
    },
    {
      name: 'attack1',
      techniques: [
        forgeFleetingShield,
        armourUp,
        createWeakpoint,
        replicateMaterials,
        fracturingHammer,
      ],
    },
    {
      name: 'attack2',
      techniques: [
        endlessShattering,
        replicateMaterials,
        createWeakpoint,
        forgeDart,
        fracturingHammer,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack1',
    },
    {
      kind: 'single',
      stance: 'attack2',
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
};
