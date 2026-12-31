import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';
import { Buff } from '../../../types/buff';
import { flag } from '../../../util/flag';

import shardStrikeIcon from '../../../assets/monster/techniques/attack5.png';
import fractureBuildIcon from '../../../assets/monster/techniques/buff1.png';
import resonantVolleyIcon from '../../../assets/monster/techniques/attack6.png';
import crystalSpikeIcon from '../../../assets/monster/techniques/attackBig.png';

import image from '../../../assets/monster/VoidShard.png';
import hitImage from '../../../assets/monster/VoidShard-hit.png';

const resonantFracture: Buff = {
  name: 'Resonant Fracture',
  icon: fractureBuildIcon,
  canStack: true,
  stats: {
    power: { value: 0.05, stat: 'power', scaling: 'stacks' },
  },
  stacks: 1,
};

const shardStrike: Technique = {
  name: 'Shard Strike',
  icon: shardStrikeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 1.0, stat: 'power' },
    },
  ],
};

const fracturePulse: Technique = {
  name: 'Fracture Pulse',
  icon: fractureBuildIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: resonantFracture,
      amount: { value: 2, stat: undefined },
    },
  ],
};

const resonantVolley: Technique = {
  name: 'Resonant Volley',
  icon: resonantVolleyIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.1, stat: 'power', scaling: resonantFracture.name },
    },
  ],
};

const crystalSpike: Technique = {
  name: 'Crystal Spike',
  icon: crystalSpikeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 1.5, stat: 'power' },
    },
  ],
};

// Visuals: Void Shard, a jagged crystalline fragment the size of a fist, dark violet facets, interior glow, crackling resonance lines, void crystal, resonant shard, firmament fragment
export const voidShard: EnemyEntity = {
  name: 'Void Shard',
  image,
  hitImage: { image: hitImage },
  imageScale: 0.8,
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'mediumhard',
  battleLength: 'long',
  stances: [
    {
      // Builds 4 Resonant Fracture per stance (2 fracturePulse x2). Threshold of 18 reached ~round 5.
      name: 'Crystal Barrage',
      techniques: [
        shardStrike,
        shardStrike,
        shardStrike,
        fracturePulse,
        shardStrike,
        shardStrike,
        shardStrike,
        fracturePulse,
      ],
    },
    {
      name: 'Resonant Cascade',
      techniques: [
        resonantVolley,
        resonantVolley,
        crystalSpike,
        resonantVolley,
        resonantVolley,
        crystalSpike,
        resonantVolley,
        fracturePulse,
      ],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'Crystal Barrage' }],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(resonantFracture.name)} >= 18`,
      stance: 'Resonant Cascade',
      repeatable: true,
    },
  ],
  drops: [],
};
