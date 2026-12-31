import { Buff, EnemyEntity, Technique } from '../../../types';
import { flag } from '../../../util/flag';
import { vividBone } from '../../items/material/bone';
import { vividHide } from '../../items/material/hide';
import { jadeSpore } from '../../items/material/jadeSpore';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { lifeFragment } from '../../items/treasure/lifeFragment';
import image from '../../../assets/monster/BloomstoneColossus.png';
import offensiveImage from '../../../assets/monster/BloomstoneColossus-offensive.png';
import hitImage from '../../../assets/monster/BloomstoneColossus-hit.png';
import stoneSlamIcon from '../../../assets/monster/techniques/attack4.png';
import stoneSetIcon from '../../../assets/monster/techniques/block1.png';
import reknitPlatesIcon from '../../../assets/monster/techniques/buff4.png';
import coreEruptionIcon from '../../../assets/monster/techniques/buffBig.png';
import boulderCrashIcon from '../../../assets/monster/techniques/attackBig3.png';

const bloomFury: Buff = {
  name: 'Bloom Fury',
  icon: coreEruptionIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.05,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const stonePlating: Buff = {
  name: 'Stone Plating',
  icon: reknitPlatesIcon,
  canStack: true,
  stats: undefined,
  damageInterceptorEffects: [
    {
      damageModifier: {
        kind: 'reduce',
        percent: 60,
      },
    },
  ],
  maxStacks: 10,
  stacks: 1,
};

const stoneSlam: Technique = {
  name: 'Stone Slam',
  icon: stoneSlamIcon,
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

const stoneSet: Technique = {
  name: 'Stone Set',
  icon: stoneSetIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
  ],
};

const reknitPlates: Technique = {
  name: 'Reknit Plates',
  icon: reknitPlatesIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: stonePlating,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const coreEruption: Technique = {
  name: 'Core Eruption',
  icon: coreEruptionIcon,
  type: 'none',
  effects: [
    {
      kind: 'convertSelf',
      source: stonePlating,
      target: bloomFury,
      amount: {
        value: 2,
        stat: undefined,
        scaling: stonePlating.name,
      },
    },
    {
      kind: 'buffSelf',
      buff: bloomFury,
      amount: {
        value: 4,
        stat: undefined,
      },
    },
  ],
};

const boulderCrash: Technique = {
  name: 'Boulder Crash',
  icon: boulderCrashIcon,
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
      kind: 'damage',
      amount: {
        value: 0.1,
        stat: 'power',
        scaling: bloomFury.name,
      },
    },
  ],
};

// Visuals: Bloomstone Colossus, a towering humanoid golem of fused greenstone slabs, jade veins threading every joint, a hollow chest cavity housing a pulsing bloom-flower core, no face beyond two glowing green sockets, jade golem, bloom golem, stone colossus
export const bloomstoneColossus: EnemyEntity = {
  name: 'Bloomstone Colossus',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.6,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong',
  spawnRoar: 'GrowlLoud',
  stances: [
    {
      name: 'guarding',
      techniques: [
        stoneSlam,
        stoneSet,
        stoneSlam,
        reknitPlates,
        stoneSlam,
        stoneSet,
        stoneSlam,
        reknitPlates,
      ],
    },
    {
      name: 'erupt',
      techniques: [
        coreEruption,
        boulderCrash,
        boulderCrash,
        stoneSlam,
        boulderCrash,
        stoneSlam,
        boulderCrash,
        boulderCrash,
      ],
    },
    {
      name: 'fury',
      techniques: [
        boulderCrash,
        stoneSlam,
        boulderCrash,
        boulderCrash,
        stoneSlam,
        boulderCrash,
        boulderCrash,
        stoneSlam,
      ],
    },
  ], // 8 moves
  stanceRotation: [
    {
      kind: 'single',
      stance: 'guarding',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `hp / maxhp < 0.5 && ${flag(bloomFury.name)} == 0`,
      stance: 'erupt',
    },
    {
      kind: 'single',
      condition: `hp / maxhp < 0.5`,
      stance: 'fury',
      repeatable: true,
    },
  ],
  spawnCondition: {
    hpMult: 1,
    buffs: [{ ...stonePlating, stacks: 10 }],
  },
  drops: [
    {
      item: lifeFragment,
      amount: 1,
      chance: 0.7,
    },
    {
      item: spiritCoreMap.lifeFlourishing,
      amount: 1,
      chance: 1,
    },
    {
      item: vividBone,
      amount: 1,
      chance: 0.5,
    },
    {
      item: vividHide,
      amount: 1,
      chance: 0.5,
    },
    {
      item: jadeSpore,
      amount: 2,
      chance: 1,
    },
  ],
};
