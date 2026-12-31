import { lifeFragment } from '../../items/treasure/lifeFragment';
import { Buff, EnemyEntity, Technique } from '../../../types';
import { vividClaw } from '../../items/material/claw';
import { vividHide } from '../../items/material/hide';
import image from '../../../assets/monster/LatticefangStalker.png';
import offensiveImage from '../../../assets/monster/LatticefangStalker-offensive.png';
import hitImage from '../../../assets/monster/LatticefangStalker-hit.png';
import icon from '../../../assets/monster/techniques/attack1.png';
import webStrikeIcon from '../../../assets/monster/techniques/attack1.png';
import latticeDropIcon from '../../../assets/monster/techniques/attackBig.png';
import spinWebIcon from '../../../assets/monster/techniques/buff1.png';
import { jadeSpore } from '../../items/material/jadeSpore';

const silkSpinning: Buff = {
  name: 'Silk Spinning',
  icon: icon,
  canStack: true,
  stats: {
    power: {
      value: 0.02,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const webStrike: Technique = {
  name: 'Web Strike',
  icon: webStrikeIcon,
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
      buff: silkSpinning,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const latticeDrop: Technique = {
  name: 'Lattice Drop',
  icon: latticeDropIcon,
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

const spinWeb: Technique = {
  name: 'Spin Web',
  icon: spinWebIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: silkSpinning,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// Visuals: Latticefang Stalker, a massive jade-bone spider, eight bristled legs, translucent crystalline abdomen, hooked black fangs, cluster of red eyes, jade spider, bone spider, lattice arachnid
export const latticefangStalker: EnemyEntity = {
  name: 'Latticefang Stalker',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.2,
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'hard',
  battleLength: 'long',
  stances: [
    {
      name: 'spin',
      techniques: [
        webStrike,
        webStrike,
        spinWeb,
        webStrike,
        webStrike,
        spinWeb,
        webStrike,
        webStrike,
      ],
    },
    {
      name: 'pounce',
      techniques: [
        latticeDrop,
        webStrike,
        latticeDrop,
        webStrike,
        latticeDrop,
        webStrike,
        latticeDrop,
        webStrike,
      ],
    },
  ], // 8 moves
  stanceRotation: [
    {
      kind: 'single',
      stance: 'spin',
    },
    {
      kind: 'single',
      stance: 'pounce',
    },
  ],
  rotationOverrides: [],
  spawnCondition: {
    hpMult: 1,
    buffs: [{ ...silkSpinning, stacks: 4 }],
  },
  spawnRoar: 'GrowlBark',
  drops: [
    {
      item: vividClaw,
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
      amount: 1,
      chance: 1,
    },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
