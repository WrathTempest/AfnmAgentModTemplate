import { lifeFragment } from '../../items/treasure/lifeFragment';
// Archetype: Conditional Escalation (stack threshold).
// Concept: A forge spirit hammered into a vessel form, building Crucible Heat
// passively in its Containing baseline. At 10 stacks (or below 50% HP) it loses
// containment and shifts to the Overflow stance: heavy self-damaging bursts
// that scale off the heat it has accumulated.
// Counterplay: kill before the threshold trips, or brace through Overflow.
import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { flag } from '../../../util/flag';

import image from '../../../assets/monster/hammeredSentinel.png';
import defensiveImage from '../../../assets/monster/hammeredSentinel-defensive.png';
import offensiveImage from '../../../assets/monster/hammeredSentinel-offensive.png';
import hitImage from '../../../assets/monster/hammeredSentinel-hit.png';

import bellowsIcon from '../../../assets/monster/techniques/attack3.png';
import containIcon from '../../../assets/monster/techniques/buff3.png';
import overflowIcon from '../../../assets/monster/techniques/attackBig.png';
import crackIcon from '../../../assets/monster/techniques/attackBig3.png';

const crucibleHeat: Buff = {
  name: 'Crucible Heat',
  icon: containIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.02,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const crackedVessel: Buff = {
  name: 'Cracked Vessel',
  icon: crackIcon,
  canStack: true,
  stats: {
    weakness: {
      value: 10,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const bellowsStrike: Technique = {
  name: 'Bellows Strike',
  icon: bellowsIcon,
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
      kind: 'damageSelf',
      amount: {
        value: 0.08,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: crucibleHeat,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const heatForge: Technique = {
  name: 'Heat Forge',
  icon: containIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 2,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: crucibleHeat,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const overflowStrike: Technique = {
  name: 'Overflow Strike',
  icon: overflowIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'power',
        scaling: crucibleHeat.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: crucibleHeat,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
    {
      kind: 'damageSelf',
      amount: {
        value: 0.15,
        stat: 'power',
      },
    },
  ],
};

const crackVessel: Technique = {
  name: 'Crack Vessel',
  icon: crackIcon,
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
      kind: 'buffTarget',
      buff: crackedVessel,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'damageSelf',
      amount: {
        value: 0.1,
        stat: 'power',
      },
    },
  ],
};

export const hammeredSentinel: EnemyEntity = {
  name: 'Crucible Form',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.2,
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'veryhard++',
  battleLength: 'verylong',
  shardMult: 0,
  stances: [
    {
      name: 'containing',
      techniques: [
        bellowsStrike,
        heatForge,
        bellowsStrike,
        bellowsStrike,
        heatForge,
        bellowsStrike,
        bellowsStrike,
        bellowsStrike,
      ],
    },
    {
      name: 'overflow',
      techniques: [
        overflowStrike,
        crackVessel,
        bellowsStrike,
        overflowStrike,
        crackVessel,
        overflowStrike,
        bellowsStrike,
        bellowsStrike,
      ],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'containing' }],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(crucibleHeat.name)} >= 10`,
      stance: 'overflow',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: 'hp < maxhp * 0.5',
      stance: 'overflow',
      repeatable: true,
    },
  ],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
