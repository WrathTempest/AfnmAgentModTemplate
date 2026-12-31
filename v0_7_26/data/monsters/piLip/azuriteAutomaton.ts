import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/azuritePuppet.png';
import defensiveImage from '../../../assets/monster/azuritePuppet-defensive.png';
import offensiveImage from '../../../assets/monster/azuritePuppet-offensive.png';
import hitImage from '../../../assets/monster/azuritePuppet-hit.png';
import { igniteFurnace } from '../../techniques/weapon/2/igniteFurnace';
import { forgeDancingSword } from '../../techniques/weapon/1/forgeDancingSword';
import { forgeDancingSpear } from '../../techniques/weapon/3/forgeDancingSpear';
import { forgeDancingAxe } from '../../techniques/weapon/2/forgeDancingAxe';
import { metalShard } from '../../techniques/weapon/weapon';
import { fracturingHammer } from '../../techniques/weapon/3/fracturingHammer';
import { hammerAnvil } from '../../techniques/weapon/1/hammerAnvil';
import { replicateMaterials } from '../../techniques/weapon/3/replicateMaterials';
import { createWeakpoint } from '../../techniques/weapon/1/createWeakpoint';
import { forgeFleetingShield } from '../../techniques/weapon/1/forgeFleetingShield';
import { discardedRemnant } from '../../items/material/discardedRemnant';
import { shimmeringCopperite } from '../../items/material/copper';

export const azuriteAutomaton: EnemyEntity = {
  name: 'Azurite Automaton',
  image: image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'medium+',
  battleLength: 'verylong',
  isCharacter: true,
  stances: [
    {
      name: 'setup1',
      techniques: [
        igniteFurnace,
        forgeDancingAxe,
        forgeDancingSword,
        forgeDancingSpear,
        fracturingHammer,
      ],
    },
    {
      name: 'setup2',
      techniques: [hammerAnvil, hammerAnvil, hammerAnvil, createWeakpoint, fracturingHammer],
    },
    {
      name: 'attack',
      techniques: [
        replicateMaterials,
        forgeFleetingShield,
        createWeakpoint,
        createWeakpoint,
        fracturingHammer,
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
      stance: 'setup1',
    },
    {
      kind: 'single',
      condition: '1',
      stance: 'setup2',
    },
  ],
  drops: [
    {
      item: discardedRemnant,
      amount: 3,
      chance: 1,
    },
    {
      item: shimmeringCopperite,
      amount: 3,
      chance: 1,
    },
  ],
  spawnCondition: {
    hpMult: 1,
    buffs: [
      { ...metalShard, stacks: 9 },
      {
        name: 'Azurite Furnace',
        icon: igniteFurnace.icon,
        canStack: false,
        stats: undefined,
        beforeTechniqueEffects: [
          {
            kind: 'buffSelf',
            buff: metalShard,
            amount: { value: 1, stat: undefined },
          },
        ],
        stacks: 1,
      },
    ],
  },
};
