import { genericMan2 } from '../../../characters/generic/genericMan2';
import { EnemyEntity } from '../../../../types/entity';

import { regenPillMap } from '../../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../../items/pills/combatPills/healingPill';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { forgeFleetingShield } from '../../../techniques/weapon/1/forgeFleetingShield';
import { hammerFoe } from '../../../techniques/weapon/1/hammerFoe';
import { skyfallBowPlus } from '../../../items/artefacts/skyfallBow';
import { forgeUnstableAutomaton } from '../../../techniques/weapon/2/forgeUnstableAutomaton';
import { spinGrinder } from '../../../techniques/weapon/2/spinGrinder';
import { endlessShattering } from '../../../techniques/weapon/3/endlessShattering';
import { forgeDancingDagger } from '../../../techniques/weapon/2/forgeDancingDagger';
import { fracturingHammer } from '../../../techniques/weapon/3/fracturingHammer';
import { metalShardTalismanIII } from '../../../items/talisman/metalShardTalisman';

export const chenRuyi: EnemyEntity = {
  ...genericMan2,
  name: 'Chen Ruyi',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'attack',
      techniques: [
        endlessShattering,
        hammerFoe,
        forgeFleetingShield,
        forgeFleetingShield,
        fracturingHammer,
      ],
    },
    {
      name: 'setup',
      techniques: [
        endlessShattering,
        forgeUnstableAutomaton,
        spinGrinder,
        forgeDancingDagger,
        forgeDancingSword,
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
      stance: 'setup',
      condition: '1',
    },
  ],
  drops: [],
  artefacts: [skyfallBowPlus],
  talismans: [metalShardTalismanIII],
  pills: [
    {
      condition: 'hp < 0.6 * maxhp',
      pill: regenPillMap.qiCondensation,
    },
    {
      condition: 'hp < 0.3 * maxhp',
      pill: healingPillMap.qiCondensation,
    },
    {
      condition: 'hp < 0.4 * maxhp',
      pill: regenPillMap.qiCondensation,
    },
  ],
};
