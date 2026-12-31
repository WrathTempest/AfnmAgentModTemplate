import { lifeFragment } from '../../items/treasure/lifeFragment';
import { EnemyEntity } from '../../../types/entity';
import { thickFur } from '../../items/material/fur';
import { thickHide } from '../../items/material/hide';

import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';

import mirageIcon from '../../../assets/monster/techniques/buff2.png';
import timeDistortIcon from '../../../assets/monster/techniques/buff8.png';
import pulseIcon from '../../../assets/monster/techniques/attack1.png';
import echoIcon from '../../../assets/monster/techniques/attack2.png';

import image from '../../../assets/monster/zhiyan.png';
import defensiveImage from '../../../assets/monster/zhiyan-defensive.png';
import aggressiveImage from '../../../assets/monster/zhiyan-aggressive.png';
import hitImage from '../../../assets/monster/zhiyan-hit.png';
import { coreFragment } from '../../items/treasure/coreFragment';
import { spiritCoreMap } from '../../items/material/spiritCore';

const mirageBuff: Buff = {
  name: 'Mirage',
  icon: mirageIcon,
  canStack: true,
  stats: {
    barrierMitigation: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  onRoundStartEffects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.01,
        stat: 'power',
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
};

const timeDistortDebuff: Buff = {
  name: 'Time Distortion',
  icon: timeDistortIcon,
  canStack: true,
  stats: {
    critchance: {
      value: -5,
      stat: undefined,
      scaling: 'stacks',
    },
    weakness: {
      value: 2.5,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const miragePulse: Technique = {
  name: 'Mirage Pulse',
  icon: pulseIcon,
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
      kind: 'buffSelf',
      buff: mirageBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const distortTime: Technique = {
  name: 'Distort Time',
  icon: timeDistortIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.05,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: timeDistortDebuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const desertEcho: Technique = {
  name: 'Desert Echo',
  icon: echoIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.25,
        stat: 'power',
        scaling: mirageBuff.name,
      },
    },
  ],
};

export const zhiyan: EnemyEntity = {
  name: 'Zhiyan',
  image: image,
  defensiveImage: { image: defensiveImage },
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'mystic',
      techniques: [miragePulse, distortTime, desertEcho, miragePulse, distortTime, desertEcho],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'mystic',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: spiritCoreMap.coreFormation,
      chance: 1,
      amount: 1,
    },
    {
      item: coreFragment,
      chance: 1,
      amount: 6,
    },
    {
      item: thickFur,
      chance: 0.7,
      amount: 5,
    },
    {
      item: thickHide,
      chance: 0.5,
      amount: 2,
    },
  ],
};

// Visuals: Zhiyan Realmbreaker, a massive sleek desert beast, heat-blurred hide, glowing eyes, wavering outline, mirage beast, desert predator, distortion beast
export const zhiyanRealmbreaker: EnemyEntity = {
  name: 'Zhiyan',
  image,
  defensiveImage: { image: defensiveImage },
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'verylong',
  spawnRoar: 'GrowlDrone',
  hideFromCompendium: true,
  stances: [
    {
      name: 'mystic',
      techniques: [
        miragePulse,
        distortTime,
        desertEcho,
        miragePulse,
        distortTime,
        desertEcho,
        miragePulse,
        desertEcho,
      ],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'mystic' }],
  rotationOverrides: [],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
