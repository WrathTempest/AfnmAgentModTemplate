import { Buff, EnemyEntity, Technique } from '../../../types';
import { marbledBone } from '../../items/material/bone';
import { marbledFur } from '../../items/material/fur';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { pillarFragment } from '../../items/treasure/pillarFragment';
import image from '../../../assets/monster/Drink-MadStag.png';
import offensiveImage from '../../../assets/monster/Drink-MadStag-offensive.png';
import hitImage from '../../../assets/monster/Drink-MadStag-hit.png';
import icon from '../../../assets/monster/techniques/attack1.png';
import stagChargeIcon from '../../../assets/monster/techniques/attack1.png';
import antlerSweepIcon from '../../../assets/monster/techniques/attack2.png';
import reekingBellowIcon from '../../../assets/monster/techniques/buff1.png';
import { jadeSporeling } from '../../items/material/jadeSpore';

const madnessReek: Buff = {
  name: 'Madness Reek',
  icon: icon,
  canStack: true,
  stats: {
    power: {
      value: 0.01,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const stagCharge: Technique = {
  name: 'Stag Charge',
  icon: stagChargeIcon,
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
      buff: madnessReek,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const antlerSweep: Technique = {
  name: 'Antler Sweep',
  icon: antlerSweepIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.6,
        stat: 'power',
      },
      hits: {
        value: 2,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: madnessReek,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const reekingBellow: Technique = {
  name: 'Reeking Bellow',
  icon: reekingBellowIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: madnessReek,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// Visuals: Drink-Mad Stag, a heavy-shouldered great stag, wet matted bark-coloured fur, broad rack of dark antlers, water streaming from its open mouth, white-rimmed mad eyes, mad stag, feral demon stag, bloom-touched stag
export const drinkMadStag: EnemyEntity = {
  name: 'Drink-Mad Stag',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.3,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong',
  stances: [
    {
      name: 'graze',
      techniques: [
        stagCharge,
        stagCharge,
        reekingBellow,
        stagCharge,
        antlerSweep,
        stagCharge,
        stagCharge,
      ],
    },
    {
      name: 'rampage',
      techniques: [
        antlerSweep,
        stagCharge,
        antlerSweep,
        reekingBellow,
        antlerSweep,
        stagCharge,
        antlerSweep,
      ],
    },
  ], // 7 moves
  stanceRotation: [
    {
      kind: 'single',
      stance: 'graze',
    },
    {
      kind: 'single',
      stance: 'rampage',
    },
  ],
  rotationOverrides: [],
  spawnRoar: 'GrowlLoud',
  drops: [
    {
      item: pillarFragment,
      amount: 1,
      chance: 0.7,
    },
    {
      item: spiritCoreMap.pillarCreation,
      amount: 1,
      chance: 1,
    },
    {
      item: marbledBone,
      amount: 1,
      chance: 0.5,
    },
    {
      item: marbledFur,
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
