import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/quijian.png';
import utilityImage from '../../../assets/monster/quijian-utility.png';
import offensiveImage from '../../../assets/monster/quijian-offensive.png';
import hitImage from '../../../assets/monster/quijian-hit.png';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';

import sicknessIcon from '../../../assets/monster/techniques/buff4.png';
import powerIcon from '../../../assets/monster/techniques/buff6.png';
import sprayIcon from '../../../assets/monster/techniques/attack7.png';
import healIcon from '../../../assets/monster/techniques/block2.png';
import { smallScale } from '../../items/material/scale';
import { shardsII } from '../../items/technique/shard';
import { quijianStarshell } from '../../items/treasure/quijianStarshell';
import { spiritCoreMap } from '../../items/material/spiritCore';

const starsickness: Buff = {
  name: 'Star Sickness',
  icon: sicknessIcon,
  canStack: true,
  stats: {
    weakness: {
      value: 20,
      stat: undefined,
    },
    vulnerability: {
      value: 20,
      stat: undefined,
    },
  },
  beforeTechniqueEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.1,
        stat: 'power',
      },
    },
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const starpower: Buff = {
  name: 'Star Power',
  icon: powerIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.1,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const starSpray: Technique = {
  name: 'Star Spray',
  icon: sprayIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'power',
      },
      hits: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

const sickeningPulse: Technique = {
  name: 'Sickening Pulse',
  icon: sicknessIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: starsickness,
      amount: {
        value: 1,
        stat: undefined,
        scaling: starpower.name,
      },
    },
  ],
};

const absorbStarlight: Technique = {
  name: 'Absorb Starlight',
  icon: powerIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: starpower,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const processStarlight: Technique = {
  name: 'Process Starlight',
  icon: healIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
  ],
};

export const quijian: EnemyEntity = {
  name: 'Quijian',
  image: image,
  utilityImage: { image: utilityImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.3,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'long',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'attack',
      techniques: [starSpray, starSpray, starSpray, starSpray],
    },
    {
      name: 'buff',
      techniques: [sickeningPulse, absorbStarlight, processStarlight, processStarlight],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
    {
      kind: 'single',
      stance: 'buff',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: spiritCoreMap.meridianOpening,
      chance: 1,
      amount: 1,
    },
    {
      item: quijianStarshell,
      chance: 1,
      amount: 1,
    },
    {
      item: smallScale,
      chance: 0.6,
      amount: 3,
    },
    ...shardsII.map((e) => ({
      item: e,
      chance: 0.4,
      amount: 1,
    })),
  ],
  spawnCondition: {
    buffs: [{ ...starpower, stacks: 1 }],
    hpMult: 1,
  },
};

export const quijianRealmbreaker: EnemyEntity = {
  name: 'Quijian',
  image: image,
  imageScale: 1.5,
  utilityImage: { image: utilityImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'attack',
      techniques: [starSpray, starSpray, starSpray, starSpray, starSpray, absorbStarlight],
    },
    {
      name: 'buff',
      techniques: [
        sickeningPulse,
        absorbStarlight,
        absorbStarlight,
        sickeningPulse,
        processStarlight,
        processStarlight,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
    {
      kind: 'single',
      stance: 'buff',
    },
  ],
  rotationOverrides: [],
  drops: [],
  spawnCondition: {
    buffs: [{ ...starpower, stacks: 1 }],
    hpMult: 1,
  },
};
