import { lifeFragment } from '../../items/treasure/lifeFragment';
// Archetype: Dual State Duality + Phase Shift.
// Concept: The Forgelord's shattered consciousness, still oscillating between
// the two paths he taught and the one he chose to die on.
// - Controlled stance: builds Controlled Forge stacks safely, modest damage.
// - Forced stance: builds Forced Forge stacks at the cost of self-damage,
//   detonates them in Sphere Collapse for massive scaling damage.
// At 30% HP or 8 Forced Forge stacks, shifts to Shatter: pure aggression with
// stacking Cracked Vessel debuff on the player.
// Counterplay: in Controlled, build damage to outpace the safe scaling;
// in Forced, defend through the Sphere Collapse spike; below 30%, brace.
import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { flag } from '../../../util/flag';

import image from '../../../assets/monster/theImprint.png';
import defensiveImage from '../../../assets/monster/theImprint-defensive.png';
import aggressiveImage from '../../../assets/monster/theImprint-aggressive.png';
import hitImage from '../../../assets/monster/theImprint-hit.png';

import controlledIcon from '../../../assets/monster/techniques/buff1.png';
import gatherIcon from '../../../assets/monster/techniques/buff2.png';
import honedIcon from '../../../assets/monster/techniques/attack3.png';
import forcedIcon from '../../../assets/monster/techniques/buff3.png';
import shatterIcon from '../../../assets/monster/techniques/attackBig3.png';
import collapseIcon from '../../../assets/monster/techniques/attackBig.png';

const controlledForge: Buff = {
  name: 'Controlled Forge',
  icon: controlledIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.03,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const forcedForge: Buff = {
  name: 'Forced Forge',
  icon: forcedIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.1,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const crackedVessel: Buff = {
  name: 'Cracked Vessel',
  icon: shatterIcon,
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

const measuredFolding: Technique = {
  name: 'Measured Folding',
  icon: controlledIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.6,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: controlledForge,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const gatherQi: Technique = {
  name: 'Gather Qi',
  icon: gatherIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: controlledForge,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const honedStrike: Technique = {
  name: 'Honed Strike',
  icon: honedIcon,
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

const forceTheFold: Technique = {
  name: 'Force the Fold',
  icon: forcedIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: forcedForge,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
    {
      kind: 'damageSelf',
      amount: {
        value: 0.3,
        stat: 'power',
      },
    },
  ],
};

const sphereCollapse: Technique = {
  name: 'Sphere Collapse',
  icon: collapseIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
        scaling: forcedForge.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: forcedForge,
      amount: {
        value: 5,
        stat: undefined,
      },
    },
    {
      kind: 'damageSelf',
      amount: {
        value: 0.5,
        stat: 'power',
      },
    },
  ],
};

const shatterStrike: Technique = {
  name: 'Shatter Strike',
  icon: shatterIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.6,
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
  ],
};

export const theImprint: EnemyEntity = {
  name: 'The Imprint',
  image,
  defensiveImage: { image: defensiveImage },
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong++',
  shardMult: 0,
  stances: [
    {
      name: 'controlled',
      techniques: [
        gatherQi,
        measuredFolding,
        honedStrike,
        measuredFolding,
        honedStrike,
        gatherQi,
        honedStrike,
        honedStrike,
      ],
    },
    {
      name: 'forced',
      techniques: [
        forceTheFold,
        honedStrike,
        forceTheFold,
        shatterStrike,
        sphereCollapse,
        forceTheFold,
        honedStrike,
        honedStrike,
      ],
    },
    {
      name: 'shatter',
      techniques: [
        shatterStrike,
        sphereCollapse,
        shatterStrike,
        forceTheFold,
        sphereCollapse,
        shatterStrike,
        honedStrike,
        shatterStrike,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'controlled' },
    { kind: 'single', stance: 'forced' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp < maxhp * 0.3',
      stance: 'shatter',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: `${flag(forcedForge.name)} >= 8`,
      stance: 'shatter',
    },
  ],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
