import { lifeFragment } from '../../items/treasure/lifeFragment';
import { Buff, EnemyEntity, Technique } from '../../../types';
import { vividClaw } from '../../items/material/claw';
import { vividFur } from '../../items/material/fur';

import mijunImage from '../../../assets/monster/mijun.png';
import offensiveIcon from '../../../assets/monster/mijun-offensive.png';
import hitIcon from '../../../assets/monster/mijun-hit.png';

import summonIcon from '../../../assets/monster/techniques/buff9.png';
import gnawIcon from '../../../assets/monster/techniques/attack2.png';
import swarmIcon from '../../../assets/monster/techniques/attack5.png';

// Archetype: Swarm
// Concept: The Mijun is the den mother of a colony. Every Chittering Family
// stack she gains is another mouse darting in and out of the brush. Each
// round, every mouse takes a chip bite. Swarm Tear lets her channel the
// whole family into one stack-scaled strike. The host barely hits: if the
// family is allowed to grow, the chip damage becomes the fight. Counter-
// play: race the host's low HP pool, or out-sustain the chip.

const chitteringFamily: Buff = {
  name: 'Chittering Family',
  icon: summonIcon,
  canStack: true,
  stats: undefined,
  onRoundEffects: [
    {
      kind: 'damage',
      amount: { value: 0.08, stat: 'power' },
      hits: { value: 1, stat: undefined, scaling: 'stacks' },
    },
  ],
  stacks: 1,
};

const summonCousin: Technique = {
  name: 'Summon Cousin',
  icon: summonIcon,
  type: 'none',
  effects: [{ kind: 'buffSelf', buff: chitteringFamily, amount: { value: 1, stat: undefined } }],
};

const gnaw: Technique = {
  name: 'Gnaw',
  icon: gnawIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.0, stat: 'power' } }],
};

const swarmTear: Technique = {
  name: 'Swarm Tear',
  icon: swarmIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.12, stat: 'power', scaling: chitteringFamily.name } },
  ],
};

export const mijun: EnemyEntity = {
  name: 'Mijun',
  image: mijunImage, // this guy a MOUSE
  offensiveImage: { image: offensiveIcon, scale: 1 },
  hitImage: { image: hitIcon, scale: 1 },
  imageScale: 0.6,
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'veryhard',
  battleLength: 'long',
  stances: [
    {
      name: 'breed',
      techniques: [summonCousin, gnaw, gnaw, summonCousin, gnaw, gnaw, summonCousin, gnaw],
    },
    {
      name: 'swarm',
      techniques: [swarmTear, gnaw, swarmTear, gnaw, swarmTear, gnaw, swarmTear, swarmTear],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'breed' },
    { kind: 'single', stance: 'swarm' },
  ],
  rotationOverrides: [],
  spawnRoar: 'GrowlBark',
  drops: [
    { item: vividFur, amount: 1, chance: 0.5 },
    { item: vividClaw, amount: 1, chance: 0.5 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
