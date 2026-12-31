import { Buff, EnemyEntity, Technique } from '../../../types';
import { flag } from '../../../util/flag';
import { marbledBone } from '../../items/material/bone';
import { marbledClaw } from '../../items/material/claw';
import { marbledFur } from '../../items/material/fur';
import { marbledHide } from '../../items/material/hide';
import { pillarFragment } from '../../items/treasure/pillarFragment';
import image from '../../../assets/monster/Yuhou.png';
import offensiveImage from '../../../assets/monster/Yuhou-offensive.png';
import hitImage from '../../../assets/monster/Yuhou-hit.png';
import bleedingWoundIcon from '../../../assets/monster/techniques/buff1.png';
import swipeIcon from '../../../assets/monster/techniques/attack1.png';
import biteIcon from '../../../assets/monster/techniques/attack2.png';
import bleedIcon from '../../../assets/monster/techniques/attack3.png';
import fleshburstIcon from '../../../assets/monster/techniques/attackBig.png';

const bleedBuff: Buff = {
  name: 'Bleeding Wound',
  icon: bleedingWoundIcon,
  canStack: true,
  stats: undefined,
  afterTechniqueEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.2,
        stat: 'power',
      },
    },
  ],
  stacks: 1,
};

const swipe: Technique = {
  name: 'Razor Swipe',
  icon: swipeIcon,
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

const bite: Technique = {
  name: 'Frenzied Bite',
  icon: biteIcon,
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

const bleed: Technique = {
  name: 'Cut Deep',
  icon: bleedIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.0,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: bleedBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const fleshburst: Technique = {
  name: 'Fleshburst',
  icon: fleshburstIcon,
  type: 'none',
  effects: [
    {
      kind: 'consumeTarget',
      buff: bleedBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 3,
        stat: 'power',
      },
    },
  ],
};

export const yuhou: EnemyEntity = {
  name: 'Yuhou',
  image,
  offensiveImage: { image: offensiveImage }, // this guy a LYNX
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'mediumhard',
  battleLength: 'medium',
  stances: [
    {
      name: 'attack',
      techniques: [swipe, bite, bleed, swipe, bleed, swipe, bite],
    },
    {
      name: 'heal',
      techniques: [swipe, swipe, swipe, bleed, swipe, swipe, swipe],
    },
    {
      name: 'burst',
      techniques: [bite, swipe, fleshburst, swipe, bleed, swipe, swipe],
    },
  ], //7 moves
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
    {
      kind: 'single',
      stance: 'heal',
    },
    {
      kind: 'single',
      stance: 'burst',
      condition: `${flag(bleedBuff.name)} == 5`,
    },
  ],
  rotationOverrides: [],
  spawnRoar: 'GrowlBark', //come back and change these per creature
  drops: [
    {
      item: pillarFragment,
      amount: 1,
      chance: 0.7,
    },
    {
      item: marbledBone,
      amount: 1,
      chance: 0.4,
    },
    {
      item: marbledBone,
      amount: 1,
      chance: 0.2,
    },
    {
      item: marbledFur,
      amount: 1,
      chance: 0.4,
    },
    {
      item: marbledFur,
      amount: 1,
      chance: 0.2,
    },
    {
      item: marbledClaw,
      amount: 1,
      chance: 0.4,
    },
    {
      item: marbledClaw,
      amount: 1,
      chance: 0.2,
    },
    {
      item: marbledHide,
      amount: 1,
      chance: 0.4,
    },
    {
      item: marbledHide,
      amount: 1,
      chance: 0.2,
    },
  ],
};
