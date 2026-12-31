import { formationVfx } from '../../vfx/techniques/formation';
import { Buff, EnemyEntity, Technique } from '../../../types';
import constructsBuffIcon from '../../../assets/monster/techniques/buff3.png';
import techniqueIcon from '../../../assets/monster/techniques/buff2.png';
import { forgeBerserkDrone } from '../../techniques/weapon/3/forgeBerserkDrone';
import volleyIcon from '../../../assets/monster/techniques/attack7.png';
import barrierIcon from '../../../assets/monster/techniques/block2.png';
import constructFactoryIcon from '../../../assets/monster/techniques/buff6.png';
import bigAttackIcon from '../../../assets/monster/techniques/attackBig3.png';
import { flag } from '../../../util/flag';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { coreFragment } from '../../items/treasure/coreFragment';
import { zongshiIngot } from '../../items/material/zongshiIngot';
import { constructCore } from '../../items/material/constructCore';
import icon from '../../../assets/monster/azuriteColossal.png';
import defensiveImage from '../../../assets/monster/azuriteColossal-defensive.png';
import aggressiveImage from '../../../assets/monster/azuriteColossal-aggressive.png';
import hitImage from '../../../assets/monster/azuriteColossal-hit.png';

const overloadedConstructs: Buff = {
  vfx: [formationVfx],
  name: 'Overloaded Constructs',
  icon: constructsBuffIcon,
  canStack: true,
  stats: undefined,
  beforeTechniqueEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.025,
        stat: 'power',
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
  combatImage: {
    image: forgeBerserkDrone.icon,
    position: 'arc',
  },
};

const summonConstructs: Technique = {
  name: 'Unleash Constructs',
  icon: techniqueIcon,
  type: 'weapon',
  effects: [
    {
      kind: 'buffSelf',
      buff: overloadedConstructs,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const attackVolley: Technique = {
  name: 'Construct Attack Volley',
  icon: volleyIcon,
  type: 'weapon',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.175,
        stat: 'power',
        scaling: overloadedConstructs.name,
      },
    },
  ],
};

const barrierCreation: Technique = {
  name: 'Barrier Deployment',
  icon: barrierIcon,
  type: 'weapon',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.125,
        stat: 'power',
        scaling: overloadedConstructs.name,
      },
    },
  ],
};

const constructFactory: Technique = {
  name: 'Construct Factory',
  icon: constructFactoryIcon,
  type: 'weapon',
  effects: [
    {
      kind: 'buffSelf',
      buff: overloadedConstructs,
      amount: {
        value: 1,
        stat: undefined,
        scaling: overloadedConstructs.name,
        max: {
          value: 3,
          stat: undefined,
        },
      },
    },
  ],
};

const overwhelmingOrdinance: Technique = {
  name: 'Overwhelming Ordinance',
  icon: bigAttackIcon,
  type: 'weapon',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'power',
        scaling: overloadedConstructs.name,
      },
    },
  ],
};

export const azuriteColossus: EnemyEntity = {
  name: 'Azurite Colossus',
  image: icon,
  defensiveImage: { image: defensiveImage },
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  imageScale: 2,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  battleLength: 'verylong',
  stances: [
    {
      name: 'Summon Constructs',
      techniques: [
        summonConstructs,
        barrierCreation,
        summonConstructs,
        barrierCreation,
        summonConstructs,
        attackVolley,
      ],
    },
    {
      name: 'Overload Production',
      techniques: [
        summonConstructs,
        barrierCreation,
        constructFactory,
        attackVolley,
        barrierCreation,
        attackVolley,
      ],
    },
    {
      name: 'Order: Destruction',
      techniques: [
        constructFactory,
        attackVolley,
        barrierCreation,
        barrierCreation,
        attackVolley,
        overwhelmingOrdinance,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Summon Constructs' },
    { kind: 'single', stance: 'Overload Production' },
    { kind: 'single', stance: 'Order: Destruction' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(overloadedConstructs.name)} >= 8`,
      stance: 'Overload Production',
    },
    {
      kind: 'single',
      condition: `${flag(overloadedConstructs.name)} >= 16`,
      stance: 'Order: Destruction',
      repeatable: true,
    },
  ],
  drops: [
    {
      item: constructCore,
      chance: 1,
      amount: 1,
    },
    {
      item: spiritCoreMap.coreFormation,
      chance: 1,
      amount: 1,
    },
    {
      item: zongshiIngot,
      chance: 1,
      amount: 5,
    },
    {
      item: coreFragment,
      chance: 1,
      amount: 6,
    },
  ],
};
