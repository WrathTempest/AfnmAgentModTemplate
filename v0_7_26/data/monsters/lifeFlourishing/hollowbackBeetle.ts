import { lifeFragment } from '../../items/treasure/lifeFragment';
import { Buff, EnemyEntity, Technique } from '../../../types';
import { vividClaw } from '../../items/material/claw';
import { vividScale } from '../../items/material/scale';
import image from '../../../assets/monster/HollowbackBeetle.png';
import offensiveImage from '../../../assets/monster/HollowbackBeetle-offensive.png';
import hitImage from '../../../assets/monster/HollowbackBeetle-hit.png';
import icon from '../../../assets/monster/techniques/attack1.png';
import chitinSnapIcon from '../../../assets/monster/techniques/attack1.png';
import mandibleClampIcon from '../../../assets/monster/techniques/attackBig.png';
import rePlateIcon from '../../../assets/monster/techniques/buff1.png';
import { jadeSpore } from '../../items/material/jadeSpore';

const chitinPlate: Buff = {
  name: 'Chitin Plate',
  icon: icon,
  canStack: true,
  stats: undefined,
  tooltip: 'When hit, reduce incoming damage by {damageInterceptor.percent} and lose <num>1</num> stack.',
  damageInterceptorEffects: [
    {
      damageModifier: {
        kind: 'reduce',
        percent: 30,
      },
      effects: [
        {
          kind: 'add',
          amount: {
            value: -1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stacks: 1,
};

const chitinSnap: Technique = {
  name: 'Chitin Snap',
  icon: chitinSnapIcon,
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

const mandibleClamp: Technique = {
  name: 'Mandible Clamp',
  icon: mandibleClampIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.3,
        stat: 'power',
      },
    },
  ],
};

const rePlate: Technique = {
  name: 'Re-Plate',
  icon: rePlateIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: chitinPlate,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// Visuals: Hollowback Beetle, a massive iridescent stag beetle, jade-fused chitin shell, hooked black mandibles, six segmented legs, faceted dark green eyes, jade beetle, crystal beetle, bloom beetle
export const hollowbackBeetle: EnemyEntity = {
  name: 'Hollowback Beetle',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.1,
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'veryhard',
  battleLength: 'long',
  stances: [
    {
      name: 'plate',
      techniques: [
        rePlate,
        chitinSnap,
        chitinSnap,
        rePlate,
        chitinSnap,
        chitinSnap,
        mandibleClamp,
        chitinSnap,
      ],
    },
    {
      name: 'press',
      techniques: [
        mandibleClamp,
        chitinSnap,
        mandibleClamp,
        rePlate,
        mandibleClamp,
        chitinSnap,
        mandibleClamp,
        chitinSnap,
      ],
    },
  ], // 8 moves
  stanceRotation: [
    {
      kind: 'single',
      stance: 'plate',
    },
    {
      kind: 'single',
      stance: 'press',
    },
  ],
  rotationOverrides: [],
  spawnCondition: {
    hpMult: 1,
    buffs: [{ ...chitinPlate, stacks: 6 }],
  },
  spawnRoar: 'GrowlBark',
  drops: [
    {
      item: vividScale,
      amount: 1,
      chance: 0.5,
    },
    {
      item: vividClaw,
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
