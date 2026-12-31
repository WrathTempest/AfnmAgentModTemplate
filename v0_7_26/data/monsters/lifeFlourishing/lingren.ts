import { lifeFragment } from '../../items/treasure/lifeFragment';
import { Buff, EnemyEntity, Technique } from '../../../types';
import { flag } from '../../../util/flag';
import { vividClaw } from '../../items/material/claw';
import { vividFur } from '../../items/material/fur';

import lingrenImage from '../../../assets/monster/lingren.png';
import offensiveIcon from '../../../assets/monster/lingren-offensive.png';
import hitIcon from '../../../assets/monster/lingren-hit.png';

import coiledIcon from '../../../assets/techniques/buffs/FieryInfusion.png';
import shuffleIcon from '../../../assets/monster/techniques/attack3.png';
import kickIcon from '../../../assets/monster/techniques/attackBig.png';

// Archetype: Hourglass
// Concept: A great kangaroo coils its legs lower each round. Coiled Spring
// accrues passively via onRoundEffects, three stacks per round, no
// per-technique build. Once the coil reaches nine stacks the override fires
// Spring Kick, a stack-scaled detonation that resets the buff. Predictable
// spike on a three-round heartbeat. Counterplay: barrier the spike round.

const coiledSpring: Buff = {
  name: 'Coiled Spring',
  icon: coiledIcon,
  canStack: true,
  stats: { power: { value: 0.01, stat: 'power', scaling: 'stacks' } },
  onRoundEffects: [{ kind: 'add', amount: { value: 3, stat: undefined } }],
  stacks: 1,
};

const shuffle: Technique = {
  name: 'Shuffling Strike',
  icon: shuffleIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 0.9, stat: 'power' } }],
};

const springKick: Technique = {
  name: 'Spring Kick',
  icon: kickIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.3, stat: 'power', scaling: coiledSpring.name } },
    {
      kind: 'consumeSelf',
      buff: coiledSpring,
      amount: { value: 1, stat: undefined, scaling: coiledSpring.name },
    },
  ],
};

export const lingren: EnemyEntity = {
  name: 'Lingren',
  image: lingrenImage, // this guy a KANGAROO
  offensiveImage: { image: offensiveIcon },
  hitImage: { image: hitIcon },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'veryhard',
  battleLength: 'long',
  stances: [
    {
      name: 'coil',
      techniques: [shuffle, shuffle, shuffle, shuffle, shuffle, shuffle, shuffle, shuffle],
    },
    {
      name: 'release',
      techniques: [shuffle, shuffle, shuffle, shuffle, shuffle, shuffle, shuffle, springKick],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'coil' }],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(coiledSpring.name)} >= 9`,
      stance: 'release',
      repeatable: true,
    },
  ],
  spawnCondition: {
    hpMult: 1,
    buffs: [{ ...coiledSpring }],
  },
  spawnRoar: 'GrowlBark',
  drops: [
    { item: vividFur, amount: 1, chance: 0.5 },
    { item: vividClaw, amount: 1, chance: 0.5 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
