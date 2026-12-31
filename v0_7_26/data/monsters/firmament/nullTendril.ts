import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';
import { Buff } from '../../../types/buff';

import nullTouchIcon from '../../../assets/monster/techniques/attack7.png';
import voidDrainIcon from '../../../assets/monster/techniques/buff5.png';
import unravelIcon from '../../../assets/monster/techniques/attackBig2.png';

import image from '../../../assets/monster/NullTendril.png';
import hitImage from '../../../assets/monster/NullTendril-hit.png';

const nullCorrosion: Buff = {
  name: 'Null Corrosion',
  icon: voidDrainIcon,
  canStack: true,
  stats: {
    vulnerability: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
      max: { value: 50, stat: undefined },
    },
    weakness: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
      max: { value: 30, stat: undefined },
    },
  },
  stacks: 1,
};

// Applies Null Corrosion and deals minor direct damage
const nullTouch: Technique = {
  name: 'Null Touch',
  icon: nullTouchIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.7, stat: 'power' },
    },
    {
      kind: 'buffTarget',
      buff: nullCorrosion,
      amount: { value: 1, stat: undefined },
    },
  ],
};

// Pure corrosion application, no direct hit
const voidDrain: Technique = {
  name: 'Void Drain',
  icon: voidDrainIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: nullCorrosion,
      amount: { value: 2, stat: undefined },
    },
  ],
};

// Detonates all Null Corrosion stacks
const unravel: Technique = {
  name: 'Unravel',
  icon: unravelIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.4, stat: 'power', scaling: `target.${nullCorrosion.name}` },
    },
    {
      kind: 'consumeTarget',
      buff: nullCorrosion,
      amount: { value: 1, stat: undefined, scaling: `target.${nullCorrosion.name}` },
    },
  ],
};

// Visuals: Null Tendril, a writhing void-space tentacle, deep black with faint violet edge-light, segmented void anatomy, hollow eyeless tip, void tendril, null feeder, firmament appendage
export const nullTendril: EnemyEntity = {
  name: 'Null Tendril',
  image,
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'veryhard',
  battleLength: 'long',
  stances: [
    {
      // Builds 10 stacks (4 from nullTouch, 6 from voidDrain), unravel = 5x power spike
      name: 'Null Feeding',
      techniques: [
        nullTouch,
        voidDrain,
        nullTouch,
        voidDrain,
        nullTouch,
        voidDrain,
        nullTouch,
        unravel,
      ],
    },
    {
      // Builds 12 stacks (10 from voidDrain, 2 from nullTouch), unravel = 6x power spike
      name: 'Rapid Null',
      techniques: [
        voidDrain,
        voidDrain,
        nullTouch,
        voidDrain,
        voidDrain,
        nullTouch,
        voidDrain,
        unravel,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Null Feeding' },
    { kind: 'single', stance: 'Rapid Null' },
  ],
  rotationOverrides: [],
  drops: [],
};
