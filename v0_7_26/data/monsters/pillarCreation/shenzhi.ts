import { Buff, EnemyEntity, Technique } from '../../../types';
import { flag } from '../../../util/flag';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { compressedZongshiIngot } from '../../items/material/zongshiIngot';
import { pillarFragment } from '../../items/treasure/pillarFragment';
import image from '../../../assets/monster/Shenzhi.png';
import offensiveImage from '../../../assets/monster/Shenzhi-offensive.png';
import hitImage from '../../../assets/monster/Shenzhi-hit.png';
import bouldersIcon from '../../../assets/monster/techniques/buff1.png';
import lumberingPunchIcon from '../../../assets/monster/techniques/attack1.png';
import rockCocoonIcon from '../../../assets/monster/techniques/block1.png';
import grabStonesIcon from '../../../assets/monster/techniques/buff2.png';
import rockCannonIcon from '../../../assets/monster/techniques/attackBig.png';

const rockBuff: Buff = {
  name: 'Boulders',
  icon: bouldersIcon,
  canStack: true,
  stats: {
    protection: {
      value: 10,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const lumberingPunch: Technique = {
  name: 'Lumbering Punch',
  icon: lumberingPunchIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.6,
        stat: 'power',
      },
    },
  ],
};

const rockCocoon: Technique = {
  name: 'Rock Cocoon',
  icon: rockCocoonIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.9,
        stat: 'power',
        scaling: rockBuff.name,
      },
    },
  ],
};

const grabStones: Technique = {
  name: 'Grab Stones',
  icon: grabStonesIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: rockBuff,
      amount: {
        value: 5,
        stat: undefined,
      },
    },
  ],
};

const rockCannon: Technique = {
  name: 'Rock Cannon',
  icon: rockCannonIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.9,
        stat: 'power',
      },
    },
    {
      kind: 'consumeSelf',
      buff: rockBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const shenzhi: EnemyEntity = {
  name: 'Shenzhi',
  image,
  offensiveImage: { image: offensiveImage }, // this guy a GOLEM
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard++',
  battleLength: 'medium',
  stances: [
    {
      name: 'stacks',
      techniques: [
        grabStones,
        rockCocoon,
        lumberingPunch,
        lumberingPunch,
        rockCocoon,
        lumberingPunch,
        rockCocoon,
      ],
    },
    {
      name: 'damage',
      techniques: [
        lumberingPunch,
        rockCocoon,
        rockCannon,
        rockCannon,
        rockCocoon,
        lumberingPunch,
        grabStones,
      ],
    },
    {
      name: 'heal',
      techniques: [
        grabStones,
        grabStones,
        rockCannon,
        rockCannon,
        rockCocoon,
        rockCocoon,
        rockCannon,
      ],
    },
  ], //7 moves
  stanceRotation: [
    {
      kind: 'random',
      stances: ['stacks', 'damage'],
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'heal',
      condition: `${flag(rockBuff.name)} > 5`,
    },
  ],
  spawnRoar: 'GrowlBark', //come back and change these per creature
  drops: [
    {
      item: pillarFragment,
      amount: 1,
      chance: 0.7,
    },
    {
      item: compressedZongshiIngot,
      amount: 2,
      chance: 0.4,
    },
    {
      item: spiritCoreMap.pillarCreation,
      amount: 1,
      chance: 0.4,
    },
  ],
};
