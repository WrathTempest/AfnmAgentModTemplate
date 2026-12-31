import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/kongyu.png';
import aggressiveImage from '../../../assets/monster/kongyu-aggressive.png';
import hitImage from '../../../assets/monster/kongyu-hit.png';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';

import hardenIcon from '../../../assets/monster/techniques/block2.png';
import smashIcon from '../../../assets/monster/techniques/attack6.png';
import { kongyuFeeler } from '../../items/treasure/kongyuFeeler';
import { smallScale } from '../../items/material/scale';
import { smallClaw } from '../../items/material/claw';

const hardened: Buff = {
  name: 'Hardened',
  icon: hardenIcon,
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

const harden: Technique = {
  name: 'Harden',
  icon: hardenIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: hardened,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const smash: Technique = {
  name: 'Smash',
  icon: smashIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
  ],
};

export const kongyu: EnemyEntity = {
  name: 'Kongyu',
  image: image,
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  difficulty: 'medium',
  battleLength: 'short',
  spawnRoar: 'GrowlSlow',
  stances: [
    {
      name: 'attack',
      techniques: [harden, smash, smash, smash],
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
      item: kongyuFeeler,
      chance: 1,
      amount: 1,
    },
    {
      item: smallScale,
      chance: 0.5,
      amount: 3,
    },
    {
      item: smallClaw,
      chance: 0.5,
      amount: 3,
    },
  ],
};
