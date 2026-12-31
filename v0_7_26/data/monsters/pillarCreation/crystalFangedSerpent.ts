import { Buff, EnemyEntity, Technique } from '../../../types';
import { marbledClaw } from '../../items/material/claw';
import { marbledFur } from '../../items/material/fur';
import { pillarFragment } from '../../items/treasure/pillarFragment';
import image from '../../../assets/monster/Crystal-FangedSerpent.png';
import offensiveImage from '../../../assets/monster/Crystal-FangedSerpent-offensive.png';
import hitImage from '../../../assets/monster/Crystal-FangedSerpent-hit.png';
import icon from '../../../assets/monster/techniques/attack1.png';
import crystalfangBiteIcon from '../../../assets/monster/techniques/attack1.png';
import coilLashIcon from '../../../assets/monster/techniques/attack2.png';
import brittleBindIcon from '../../../assets/monster/techniques/buff1.png';
import venomCoilIcon from '../../../assets/monster/techniques/attackBig.png';
import { jadeSporeling } from '../../items/material/jadeSpore';

const brittle: Buff = {
  name: 'Brittle',
  icon: icon,
  canStack: true,
  maxStacks: 5,
  stats: {
    vulnerability: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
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

const crystalfangBite: Technique = {
  name: 'Crystalfang Bite',
  icon: crystalfangBiteIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.3,
        stat: 'power',
      },
      damageType: 'disruption',
    },
  ],
};

const coilLash: Technique = {
  name: 'Coil Lash',
  icon: coilLashIcon,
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

const brittleBind: Technique = {
  name: 'Brittle Bind',
  icon: brittleBindIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: brittle,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const venomCoil: Technique = {
  name: 'Venom Coil',
  icon: venomCoilIcon,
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
      kind: 'buffTarget',
      buff: brittle,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// Visuals: Crystal-Fanged Serpent, a long jade-scaled serpent, mineral fangs bared, glittering scaled body, jade snake, crystal serpent, jade naga
export const crystalFangedSerpent: EnemyEntity = {
  name: 'Crystal-Fanged Serpent',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'veryhard',
  battleLength: 'medium',
  stances: [
    {
      name: 'crack',
      techniques: [
        crystalfangBite,
        crystalfangBite,
        brittleBind,
        crystalfangBite,
        coilLash,
        crystalfangBite,
        crystalfangBite,
      ],
    },
    {
      name: 'tear',
      techniques: [
        coilLash,
        brittleBind,
        coilLash,
        venomCoil,
        coilLash,
        crystalfangBite,
        venomCoil,
      ],
    },
  ], // 7 moves
  stanceRotation: [
    {
      kind: 'single',
      stance: 'crack',
    },
    {
      kind: 'single',
      stance: 'tear',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'crack',
      condition: 'target.barrier > target.maxbarrier * 0.5',
      repeatable: true,
    },
  ],
  spawnRoar: 'GrowlBark',
  drops: [
    {
      item: pillarFragment,
      amount: 1,
      chance: 0.7,
    },
    {
      item: marbledFur,
      amount: 1,
      chance: 0.5,
    },
    {
      item: marbledClaw,
      amount: 1,
      chance: 0.5,
    },
    {
      item: jadeSporeling,
      amount: 1,
      chance: 1,
    },
  ],
};
