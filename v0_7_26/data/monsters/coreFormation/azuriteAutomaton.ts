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
import { replicateMaterials } from '../../techniques/weapon/3/replicateMaterials';
import { createWeakpoint } from '../../techniques/weapon/1/createWeakpoint';
import { forgeFleetingShield } from '../../techniques/weapon/1/forgeFleetingShield';
import { forgeBerserkDrone } from '../../techniques/weapon/3/forgeBerserkDrone';
import { endlessShattering } from '../../techniques/weapon/3/endlessShattering';
import { reinforceWeaponry } from '../../techniques/weapon/1/reinforceWeaponry';
import { zongshiIngot } from '../../items/material/zongshiIngot';
import { hammerAnvil } from '../../techniques/weapon/1/hammerAnvil';

export const azuriteAutomaton: EnemyEntity = {
  name: 'Azurite Automaton',
  image: image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryeasy',
  battleLength: 'verylong',
  isCharacter: true,
  stances: [
    {
      name: 'setup2',
      techniques: [
        forgeBerserkDrone,
        forgeDancingAxe,
        forgeDancingSword,
        forgeDancingSpear,
        hammerAnvil,
        fracturingHammer,
      ],
    },
    {
      name: 'setup1',
      techniques: [
        endlessShattering,
        igniteFurnace,
        hammerAnvil,
        hammerAnvil,
        hammerAnvil,
        fracturingHammer,
      ],
    },
    {
      name: 'attack',
      techniques: [
        forgeBerserkDrone,
        replicateMaterials,
        forgeFleetingShield,
        createWeakpoint,
        reinforceWeaponry,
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
      item: zongshiIngot,
      chance: 1,
      amount: 2,
    },
  ],
  spawnCondition: {
    hpMult: 1,
    buffs: [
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
