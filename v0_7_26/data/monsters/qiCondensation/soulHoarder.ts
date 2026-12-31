import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/soulHoarder.png';
import aggressiveImage from '../../../assets/monster/soulHoarder-aggressive.png';
import hitImage from '../../../assets/monster/soulHoarder-hit.png';
import drainedIcon from '../../../assets/monster/techniques/buff5.png';
import rendIcon from '../../../assets/monster/techniques/attack7.png';
import rendingClawsIcon from '../../../assets/monster/techniques/attack9.png';

import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { hardScale, marbledScale } from '../../items/material/scale';
import { congealedSoulQi } from '../../items/treasure/congealedSoulQi';
import { mysticalEcho } from '../../items/material/mysticalEcho';
import { pillarFragment } from '../../items/treasure/pillarFragment';

const drained: Buff = {
  name: 'Drained',
  icon: drainedIcon,
  canStack: true,
  stats: {
    weakness: {
      value: 2,
      stat: undefined,
      scaling: 'stacks',
    },
    vulnerability: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const strengthened: Buff = {
  name: 'Strengthened',
  icon: drainedIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.03,
      stat: 'power',
      scaling: 'stacks',
    },
    protection: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const drainingTouch: Technique = {
  name: 'Draining Touch',
  icon: drainedIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: drained,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: strengthened,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'power',
      },
    },
  ],
};

const rend: Technique = {
  name: 'Rend',
  icon: rendIcon,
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

export const soulHoarder: EnemyEntity = {
  name: 'Soul Hoarder',
  image: image,
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'medium',
  battleLength: 'long',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'attack',
      techniques: [drainingTouch, rend, drainingTouch, rend, rend],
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
      item: congealedSoulQi,
      chance: 1,
      amount: 1,
    },
    {
      item: mysticalEcho,
      chance: 1,
      amount: 1,
    },
    {
      item: hardScale,
      chance: 0.6,
      amount: 1,
    },
  ],
};

const rendingClaws: Technique = {
  name: 'Rending Claws',
  icon: rendingClawsIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.2,
        stat: 'power',
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.1,
        stat: 'power',
        scaling: strengthened.name,
      },
    },
  ],
};

// Enhanced Soul Hoarder (Pillar Creation level)
export const enhancedSoulHoarder: EnemyEntity = {
  name: 'Soul Hoarder',
  image: image,
  imageScale: 1,
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'enhanced_attack',
      techniques: [drainingTouch, rend, drainingTouch, rend, rend, rend, rendingClaws],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'enhanced_attack',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: pillarFragment,
      chance: 1,
      amount: 1,
    },
    {
      item: mysticalEcho,
      chance: 1,
      amount: 6,
    },
    {
      item: marbledScale,
      chance: 1,
      amount: 2,
    },
  ],
};
