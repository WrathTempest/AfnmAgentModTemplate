import { lifeFragment } from '../../items/treasure/lifeFragment';
import { Buff, EnemyEntity, Technique } from '../../../types';
import { flag } from '../../../util/flag';
import { vividClaw } from '../../items/material/claw';
import { vividScale } from '../../items/material/scale';

import hideIcon from '../../../assets/techniques/buffs/JadewoodEssence.png';
import shiftIcon from '../../../assets/monster/techniques/buff3.png';
import lashIcon from '../../../assets/monster/techniques/attack3.png';
import ambushIcon from '../../../assets/monster/techniques/attackBig3.png';

import fangxieIcon from '../../../assets/monster/fangxie.png';
import offensiveIcon from '../../../assets/monster/fangxie-offensive.png';
import hitIcon from '../../../assets/monster/fangxie-hit.png';

// Archetype: Mirror (Conversion)
// Concept: A chameleon vanishes into the colour of the rock, building up
// Concealing Hide each round. When the hide has been allowed to reach five
// stacks the override fires Ambush, a single stack-scaled strike that
// strips the hide and resets the cycle. The fight has two beats: melt into
// the background, then explode out of it.

const concealingHide: Buff = {
  name: 'Concealing Hide',
  icon: hideIcon,
  canStack: true,
  stats: {
    dr: { value: 4, stat: undefined, scaling: 'stacks', max: { value: 40, stat: undefined } },
  },
  stacks: 1,
};

const colorShift: Technique = {
  name: 'Color Shift',
  icon: shiftIcon,
  type: 'none',
  effects: [{ kind: 'buffSelf', buff: concealingHide, amount: { value: 1, stat: undefined } }],
};

const tongueLash: Technique = {
  name: 'Tongue Lash',
  icon: lashIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
};

const ambushStrike: Technique = {
  name: 'Ambush Strike',
  icon: ambushIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.4, stat: 'power', scaling: concealingHide.name } },
    {
      kind: 'consumeSelf',
      buff: concealingHide,
      amount: { value: 1, stat: undefined, scaling: concealingHide.name },
    },
  ],
};

export const fangxie: EnemyEntity = {
  name: 'Fangxie',
  image: fangxieIcon, // this guy a CHAMELEON
  offensiveImage: { image: offensiveIcon },
  hitImage: { image: hitIcon },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'medium',
  stances: [
    {
      name: 'conceal',
      techniques: [
        colorShift,
        tongueLash,
        tongueLash,
        colorShift,
        tongueLash,
        tongueLash,
        colorShift,
        tongueLash,
      ],
    },
    {
      name: 'ambush',
      techniques: [
        tongueLash,
        tongueLash,
        tongueLash,
        tongueLash,
        tongueLash,
        tongueLash,
        tongueLash,
        ambushStrike,
      ],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'conceal' }],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(concealingHide.name)} >= 5`,
      stance: 'ambush',
      repeatable: true,
    },
  ],
  spawnRoar: 'GrowlBark',
  drops: [
    { item: vividScale, amount: 1, chance: 0.5 },
    { item: vividClaw, amount: 1, chance: 0.5 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
