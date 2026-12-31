import { lifeFragment } from '../../items/treasure/lifeFragment';
// Archetype: Build and Consume.
// Concept: A Bifang manifestation that has cohered into partial bird-shape
// but cannot sustain it. Builds Cohering Bond stacks in its Reaching stance,
// then consumes them in its Manifesting stance to flicker briefly into a
// fuller form, taking self-damage as the cohesion burns out.
// Counterplay: burst during Reaching (the safer phase), brace through
// Manifesting.
import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';

import image from '../../../assets/monster/Half-Wing.png';
import defensiveImage from '../../../assets/monster/Half-Wing-defensive.png';
import hitImage from '../../../assets/monster/Half-Wing-hit.png';

import strikeIcon from '../../../assets/monster/techniques/attack3.png';
import sustainIcon from '../../../assets/monster/techniques/buff2.png';
import surgeIcon from '../../../assets/monster/techniques/attack4.png';

const coheringBond: Buff = {
  name: 'Cohering Bond',
  icon: surgeIcon,
  canStack: true,
  maxStacks: 8,
  stats: {
    power: {
      value: 0.04,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const halfStrike: Technique = {
  name: 'Half-Strike',
  icon: strikeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.7,
        stat: 'power',
      },
    },
    {
      kind: 'damageSelf',
      amount: {
        value: 0.06,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: coheringBond,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const sustain: Technique = {
  name: 'Sustain',
  icon: sustainIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.5,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: coheringBond,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const surge: Technique = {
  name: 'Surge',
  icon: surgeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: coheringBond.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: coheringBond,
      amount: {
        value: 4,
        stat: undefined,
      },
    },
    {
      kind: 'damageSelf',
      amount: {
        value: 0.18,
        stat: 'power',
      },
    },
  ],
};

export const halfWing: EnemyEntity = {
  name: 'Half-Wing',
  image,
  defensiveImage: { image: defensiveImage },
  hitImage: { image: hitImage },
  imageScale: 0.95,
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'veryhard++',
  battleLength: 'long',
  shardMult: 0,
  stances: [
    {
      name: 'reaching',
      techniques: [
        halfStrike,
        halfStrike,
        sustain,
        halfStrike,
        sustain,
        halfStrike,
        halfStrike,
        halfStrike,
      ],
    },
    {
      name: 'manifesting',
      techniques: [halfStrike, surge, sustain, surge, halfStrike, surge, halfStrike, halfStrike],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'reaching' },
    { kind: 'single', stance: 'reaching' },
    { kind: 'single', stance: 'manifesting' },
  ],
  rotationOverrides: [],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
