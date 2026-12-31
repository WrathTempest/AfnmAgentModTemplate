import { lifeFragment } from '../../items/treasure/lifeFragment';
import { Buff, EnemyEntity, Technique } from '../../../types';
import { vividClaw } from '../../items/material/claw';
import { vividFur } from '../../items/material/fur';
import { spiritCoreMap } from '../../items/material/spiritCore';

import baishiImage from '../../../assets/monster/baishi.png';
import baishiOffensive from '../../../assets/monster/baishi-Offensive.png';
import baishiHit from '../../../assets/monster/baishi-hit.png';

import laughIcon from '../../../assets/techniques/buffs/FueltheFlame.png';
import biteIcon from '../../../assets/monster/techniques/attack2.png';
import packIcon from '../../../assets/monster/techniques/attackBig2.png';

// Archetype: Snowball
// Concept: A hyena starts laughing the moment combat begins. Each Laughing
// Pack stack she already holds doubles the number of stacks the next
// Laughing Pack application yields. The pack escalates geometrically. By
// the late game one Yip applies five or six stacks instead of one. Stack
// power scaling is modest per stack but compounds quickly. Counterplay:
// burn her down early. Patience is the trap.

const laughingPack: Buff = {
  name: 'Laughing Pack',
  icon: laughIcon,
  canStack: true,
  stats: { power: { value: 0.03, stat: 'power', scaling: 'stacks' } },
  stacks: 1,
};

const yip: Technique = {
  name: 'Yip',
  icon: laughIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: laughingPack,
      amount: { value: 1, stat: undefined, scaling: laughingPack.name },
    },
  ],
};

const bite: Technique = {
  name: 'Hyena Bite',
  icon: biteIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
};

const packRend: Technique = {
  name: 'Pack Rend',
  icon: packIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.6, stat: 'power' } }],
};

export const baishi: EnemyEntity = {
  name: 'Baishi',
  image: baishiImage,
  offensiveImage: { image: baishiOffensive }, // this guy a HYENA
  hitImage: { image: baishiHit },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard+++',
  battleLength: 'verylong',
  stances: [
    {
      name: 'stalk',
      techniques: [bite, bite, bite, bite, bite, bite, bite, packRend],
    },
    {
      name: 'circle',
      techniques: [bite, bite, bite, bite, bite, bite, packRend, packRend],
    },
    {
      name: 'hunt',
      techniques: [bite, bite, bite, bite, yip, bite, bite, packRend],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'stalk' },
    { kind: 'single', stance: 'circle' },
    { kind: 'single', stance: 'hunt' },
  ],
  rotationOverrides: [],
  spawnCondition: {
    hpMult: 1,
    buffs: [{ ...laughingPack, stacks: 1 }],
  },
  spawnRoar: 'GrowlBark',
  drops: [
    { item: spiritCoreMap.lifeFlourishing, amount: 1, chance: 1 },
    { item: vividFur, amount: 1, chance: 0.5 },
    { item: vividClaw, amount: 1, chance: 0.5 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
