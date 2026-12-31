import { lifeFragment } from '../../../items/treasure/lifeFragment';
import { EnemyEntity } from '../../../../types/entity';
import { Technique } from '../../../../types/technique';
import { Buff } from '../../../../types/buff';

import image from '../../../../assets/monster/UnmadeGnawling.png';
import hitImage from '../../../../assets/monster/UnmadeGnawling-hit.png';

import gnawIcon from '../../../../assets/monster/techniques/attack1.png';
import multiplyIcon from '../../../../assets/monster/techniques/buff3.png';
import swarmIcon from '../../../../assets/monster/techniques/attackBig3.png';

// LF-tier mob for the Maker shard delve. A half-formed ratascar pup the shard keeps
// spitting out, too many of them and never finished. Build-and-Consume swarm: the
// Brood self-buff climbs as it calls more of itself in, then Swarm Over dumps the
// whole brood into one bite at the end of the swarm stance. Reuses the wild-ratascar
// sprite; these are the degraded descendants of the Maker's true life, so they all
// look alike. Kill it before the brood stacks, or soak the one big bite.
const brood: Buff = {
  name: 'Brood',
  icon: multiplyIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.05,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const tatter: Buff = {
  name: 'Tatter',
  icon: gnawIcon,
  canStack: true,
  stats: {
    vulnerability: {
      value: 4,
      stat: undefined,
      scaling: 'stacks',
      max: { value: 60, stat: undefined },
    },
  },
  onRoundEffects: [
    {
      kind: 'damageSelf',
      amount: { value: 0.06, stat: 'power', scaling: 'stacks' },
    },
  ],
  stacks: 1,
};

const gnaw: Technique = {
  name: 'Gnaw',
  icon: gnawIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.5, stat: 'power' } },
    { kind: 'buffTarget', buff: tatter, amount: { value: 1, stat: undefined } },
  ],
};

const multiply: Technique = {
  name: 'Multiply',
  icon: multiplyIcon,
  type: 'none',
  effects: [{ kind: 'buffSelf', buff: brood, amount: { value: 1, stat: undefined } }],
};

const swarmOver: Technique = {
  name: 'Swarm Over',
  icon: swarmIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.4, stat: 'power', scaling: brood.name } },
    {
      kind: 'consumeSelf',
      buff: brood,
      amount: { value: 1, stat: undefined, scaling: brood.name },
    },
  ],
};

// Visuals: Unmade Gnawling, a small half-formed ratascar pup, patchy grey fur over raw pink skin, too many teeth in a wet mouth, milky unfinished eyes, ratascar pup, unmade rat, half-formed vermin
export const unmadeGnawling: EnemyEntity = {
  name: 'Unmade Gnawling',
  image,
  hitImage: { image: hitImage },
  imageScale: 0.6,
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'veryhard',
  battleLength: 'long',
  spawnRoar: 'GrowlFrog',
  stances: [
    {
      name: 'teem',
      techniques: [gnaw, multiply, gnaw, multiply, gnaw, multiply, gnaw, multiply],
    },
    {
      name: 'swarm',
      techniques: [gnaw, gnaw, multiply, gnaw, multiply, gnaw, gnaw, swarmOver],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'teem' },
    { kind: 'single', stance: 'swarm' },
  ],
  rotationOverrides: [],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
