import { Buff, EnemyEntity, Technique } from '../../../types';
import { marbledClaw } from '../../items/material/claw';
import { marbledFur } from '../../items/material/fur';
import { pillarFragment } from '../../items/treasure/pillarFragment';
import image from '../../../assets/monster/BloomsporeRoostmoth.png';
import offensiveImage from '../../../assets/monster/BloomsporeRoostmoth-offensive.png';
import hitImage from '../../../assets/monster/BloomsporeRoostmoth-hit.png';
import icon from '../../../assets/monster/techniques/attack1.png';
import wingBeatIcon from '../../../assets/monster/techniques/attack1.png';
import pollenBurstIcon from '../../../assets/monster/techniques/buff1.png';
import clingBiteIcon from '../../../assets/monster/techniques/attack2.png';
import { jadeSporeling } from '../../items/material/jadeSpore';

const sporeCloud: Buff = {
  name: 'Spore Cloud',
  icon: icon,
  canStack: true,
  stats: undefined,
  onRoundEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.15,
        stat: 'power',
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
};

const wingBeat: Technique = {
  name: 'Wing Beat',
  icon: wingBeatIcon,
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
      buff: sporeCloud,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const pollenBurst: Technique = {
  name: 'Pollen Burst',
  icon: pollenBurstIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: sporeCloud,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const clingBite: Technique = {
  name: 'Cling Bite',
  icon: clingBiteIcon,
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

// Visuals: Bloomspore Roostmoth, a hound-sized moth, dusty grey wings half-spread, six gripping legs, faceted dull green eyes, spore moth, bloom moth, fungal moth
export const bloomsporeRoostmoth: EnemyEntity = {
  name: 'Bloomspore Roostmoth',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'hard',
  battleLength: 'long',
  stances: [
    {
      name: 'seed',
      techniques: [wingBeat, pollenBurst, wingBeat, clingBite, wingBeat, pollenBurst, wingBeat],
    },
    {
      name: 'press',
      techniques: [clingBite, wingBeat, clingBite, pollenBurst, wingBeat, clingBite, wingBeat],
    },
  ], // 7 moves
  stanceRotation: [
    {
      kind: 'single',
      stance: 'seed',
    },
    {
      kind: 'single',
      stance: 'press',
    },
  ],
  rotationOverrides: [],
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
