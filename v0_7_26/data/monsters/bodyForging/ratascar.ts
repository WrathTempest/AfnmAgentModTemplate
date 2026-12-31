import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/ratascar.png';
import { Technique } from '../../../types/technique';
import { smallClaw } from '../../items/material/claw';
import { thinFur } from '../../items/material/fur';
import { thinHide } from '../../items/material/hide';

import offensiveImage from '../../../assets/monster/ratascar-offensive.png';
import hitImage from '../../../assets/monster/ratascar-hit.png';

import scratchIcon from '../../../assets/monster/techniques/attack1.png';
import { ratascarTail } from '../../items/treasure/ratascarTail';

import realmRuptureIcon from '../../../assets/monster/techniques/attack5.png';
import realityWarpIcon from '../../../assets/monster/techniques/block1.png';
import dimensionalSlashIcon from '../../../assets/monster/techniques/attack4.png';
import realmBreakIcon from '../../../assets/monster/techniques/buff7.png';

import { Buff } from '../../../types';

const scratch: Technique = {
  name: 'Scratch',
  icon: scratchIcon,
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

export const ratascar: EnemyEntity = {
  name: 'Ratascar',
  image: image,

  offensiveImage: { image: offensiveImage },

  hitImage: { image: hitImage },
  imageScale: 0.7,
  realm: 'bodyForging',
  realmProgress: 'Early',
  battleLength: 'veryshort',
  difficulty: 'veryeasy',
  spawnRoar: 'GrowlFrog',
  stances: [
    {
      name: 'Scratch',
      techniques: [scratch, scratch, scratch],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'Scratch',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: ratascarTail,
      amount: 1,
      chance: 1,
    },
    {
      item: smallClaw,
      amount: 1,
      chance: 0.5,
    },
    {
      item: thinFur,
      amount: 1,
      chance: 0.3,
    },
    {
      item: thinHide,
      amount: 1,
      chance: 0.2,
    },
  ],
};

const realmInstability: Buff = {
  name: 'Realm Instability',
  icon: realmRuptureIcon,
  canStack: true,
  stats: {
    vulnerability: {
      value: 10,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const dimensionalPower: Buff = {
  name: 'Dimensional Power',
  icon: realityWarpIcon,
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

const realmRupture: Technique = {
  name: 'Realm Rupture',
  icon: realmRuptureIcon,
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
      kind: 'buffTarget',
      buff: realmInstability,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const realityWarp: Technique = {
  name: 'Reality Warp',
  icon: realityWarpIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: dimensionalPower,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'barrier',
      amount: {
        value: 0.5,
        stat: 'power',
      },
    },
  ],
};

const dimensionalSlash: Technique = {
  name: 'Dimensional Slash',
  icon: dimensionalSlashIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.8,
        stat: 'power',
        scaling: dimensionalPower.name,
      },
    },
  ],
};

const realmBreak: Technique = {
  name: 'Realm Break',
  icon: realmBreakIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
        scaling: `target.${realmInstability.name}`,
      },
    },
    {
      kind: 'consumeTarget',
      buff: realmInstability,
      amount: {
        value: 1,
        stat: undefined,
        scaling: `target.${realmInstability.name}`,
      },
    },
    {
      kind: 'consumeSelf',
      buff: dimensionalPower,
      amount: {
        value: 1,
        stat: undefined,
        scaling: dimensionalPower.name,
      },
    },
  ],
};

export const ratascarRealmbreaker: EnemyEntity = {
  name: 'Ratascar',
  image: image,
  imageScale: 1.2,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  realm: 'coreFormation',
  realmProgress: 'Early',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  spawnRoar: 'GrowlFrog',
  stances: [
    {
      name: 'destabilize',
      techniques: [
        realmRupture,
        realityWarp,
        dimensionalSlash,
        dimensionalSlash,
        realmRupture,
        realityWarp,
      ],
    },
    {
      name: 'shatter',
      techniques: [
        dimensionalSlash,
        dimensionalSlash,
        realmBreak,
        realmBreak,
        realmBreak,
        realmBreak,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'destabilize',
    },
    {
      kind: 'single',
      stance: 'destabilize',
    },
    {
      kind: 'single',
      stance: 'shatter',
    },
  ],
  rotationOverrides: [],
  drops: [],
};
