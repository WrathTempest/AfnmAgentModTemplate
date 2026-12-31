import { lifeFragment } from '../../items/treasure/lifeFragment';
﻿import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';

import crushingDepthIcon from '../../../assets/monster/techniques/attackBig3.png';
import gravityPulseIcon from '../../../assets/monster/techniques/attack5.png';
import pressureSpikeIcon from '../../../assets/monster/techniques/attack2.png';
import gravitySurgeIcon from '../../../assets/monster/techniques/buff10.png';

import image from '../../../assets/monster/pressureFiend.png';
import defensiveImage from '../../../assets/monster/pressureFiend-defensive.png';
import offensiveImage from '../../../assets/monster/pressureFiend-offensive.png';
import hitImage from '../../../assets/monster/pressureFiend-hit.png';
import { coreFragment } from '../../items/treasure/coreFragment';
import { marbledHide, thickHide } from '../../items/material/hide';
import { abyssalHide } from '../../items/treasure/abyssalDrops';
import { pillarFragment } from '../../items/treasure/pillarFragment';

const crushingDepth: Technique = {
  name: 'Crushing Depth',
  icon: crushingDepthIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
  ],
};

const gravityPulse: Technique = {
  name: 'Gravity Pulse',
  icon: gravityPulseIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: {
        name: 'Gravity Well',
        icon: gravityPulseIcon,
        canStack: true,
        stats: {
          vulnerability: {
            value: 5,
            stat: undefined,
            scaling: 'stacks',
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const pressureSpike: Technique = {
  name: 'Pressure Spike',
  icon: pressureSpikeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2,
        stat: 'power',
      },
    },
  ],
};

const gravitySurge: Technique = {
  name: 'Gravity Surge',
  icon: gravitySurgeIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Gravity Mastery',
        icon: gravitySurgeIcon,
        canStack: true,
        stats: {
          power: {
            value: 0.05,
            stat: 'power',
            scaling: 'stacks',
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const pressureFiend: EnemyEntity = {
  name: 'Pressure Fiend',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'easy',
  battleLength: 'short',
  spawnRoar: 'GrowlSnuffle',
  stances: [
    {
      name: 'powerBuildUp',
      techniques: [
        gravitySurge,
        crushingDepth,
        gravitySurge,
        gravityPulse,
        gravitySurge,
        pressureSpike,
      ],
    },
    {
      name: 'pressureAssault',
      techniques: [
        pressureSpike,
        gravityPulse,
        crushingDepth,
        pressureSpike,
        gravityPulse,
        crushingDepth,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'powerBuildUp',
    },
    {
      kind: 'single',
      stance: 'pressureAssault',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: coreFragment,
      chance: 1,
      amount: 2,
    },
    {
      item: thickHide,
      chance: 0.6,
      amount: 2,
    },
  ],
};

export const pressureFiendV: EnemyEntity = {
  name: 'Pressure Fiend',
  image,
  imageScale: 1,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'easy',
  battleLength: 'short',
  spawnRoar: 'GrowlSnuffle',
  stances: [
    {
      name: 'powerBuildUp',
      techniques: [
        gravitySurge,
        crushingDepth,
        gravitySurge,
        gravityPulse,
        gravitySurge,
        pressureSpike,
        pressureSpike,
      ],
    },
    {
      name: 'pressureAssault',
      techniques: [
        pressureSpike,
        gravityPulse,
        crushingDepth,
        pressureSpike,
        gravityPulse,
        gravityPulse,
        crushingDepth,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'powerBuildUp',
    },
    {
      kind: 'single',
      stance: 'pressureAssault',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: pillarFragment,
      chance: 1,
      amount: 2,
    },
    {
      item: marbledHide,
      chance: 0.6,
      amount: 2,
    },
  ],
};

export const pressureFiendVI: EnemyEntity = {
  name: 'Pressure Fiend',
  image,
  imageScale: 1,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'easy',
  battleLength: 'short',
  spawnRoar: 'GrowlSnuffle',
  stances: [
    {
      name: 'powerBuildUp',
      techniques: [
        gravitySurge,
        crushingDepth,
        gravitySurge,
        gravityPulse,
        gravitySurge,
        pressureSpike,
        pressureSpike,
        gravitySurge,
      ],
    },
    {
      name: 'pressureAssault',
      techniques: [
        pressureSpike,
        gravityPulse,
        crushingDepth,
        pressureSpike,
        gravityPulse,
        gravityPulse,
        crushingDepth,
        pressureSpike,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'powerBuildUp' },
    { kind: 'single', stance: 'pressureAssault' },
  ],
  rotationOverrides: [],
  drops: [
    { item: abyssalHide, chance: 0.6, amount: 2 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
