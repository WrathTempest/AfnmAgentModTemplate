import { Buff } from '../../../types/buff';
import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';

import shellIcon from '../../../assets/monster/techniques/block2.png';
import sandArmorIcon from '../../../assets/monster/techniques/block3.png';
import chargeIcon from '../../../assets/monster/techniques/attack6.png';
import { hardScale } from '../../items/material/scale';
import { hardClaw } from '../../items/material/claw';

import image from '../../../assets/monster/shamen.png';
import defensiveImage from '../../../assets/monster/shamen-defensive.png';
import offensiveImage from '../../../assets/monster/shamen-offensive.png';
import hitImage from '../../../assets/monster/shamen-hit.png';
import { coreFragment } from '../../items/treasure/coreFragment';

const sandArmor: Buff = {
  name: 'Sand Armor',
  icon: sandArmorIcon,
  canStack: true,
  stats: {
    protection: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const shellSmash: Technique = {
  name: 'Shell Smash',
  icon: shellIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.35,
        stat: 'power',
        scaling: sandArmor.name,
      },
    },
  ],
};

const sandBarrier: Technique = {
  name: 'Sand Barrier',
  icon: sandArmorIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: sandArmor,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const charge: Technique = {
  name: 'Charge',
  icon: chargeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2,
        stat: 'power',
      },
    },
    {
      kind: 'damageSelf',
      amount: {
        value: 0.05,
        stat: 'hp',
      },
    },
  ],
};

export const shamen: EnemyEntity = {
  name: 'Shamen',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Early',
  difficulty: 'medium',
  battleLength: 'medium',
  spawnRoar: 'GrowlRumble',
  stances: [
    {
      name: 'attack',
      techniques: [shellSmash, charge, sandBarrier, shellSmash, charge, sandBarrier],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: coreFragment,
      chance: 1,
      amount: 1,
    },
    {
      item: hardScale,
      chance: 0.5,
      amount: 2,
    },
    {
      item: hardClaw,
      chance: 0.4,
      amount: 1,
    },
  ],
};
