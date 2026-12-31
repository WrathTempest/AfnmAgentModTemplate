import potentialIcon from '../../../assets/techniques/growth/GrowingPotential.png';
import consolidatedGrowthIcon from '../../../assets/techniques/growth/ConsolidatedGrowth.png';
import barrageIcon from '../../../assets/techniques/growth/FlourishingAssault.png';
import impactIcon from '../../../assets/techniques/growth/FoundationalImpact.png';
import refinedGrowthIcon from '../../../assets/techniques/growth/DeadlyForm.png';
// Placeholder art: reuses ConsolidatedGrowth.png until dedicated Eternal Flourish art exists.
import eternalFlourishIcon from '../../../assets/techniques/growth/EternalFlourish.png';
import icon from '../../../assets/item/life_essence/GrowthEssence.png';

import { Buff } from '../../../types/buff';
import { LifeEssenceItem } from '../../../types/item';
import { Technique } from '../../../types/technique';
import { flag } from '../../../util/flag';

const potentialName = 'Growing Potential';
const consolidatedGrowthName = 'Consolidated Growth';
const eternalFlourishName = 'Eternal Flourish';

// Permanent consolidated power
const consolidatedGrowth: Buff = {
  name: consolidatedGrowthName,
  icon: consolidatedGrowthIcon,
  canStack: true,
  stacks: 1,
  stats: {
    power: {
      value: 0.05,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  triggeredBuffEffects: [],
};

// Temporary offensive power - resets each round
const potential: Buff = {
  name: potentialName,
  icon: potentialIcon,
  canStack: true,
  stacks: 1,
  stats: {
    power: {
      value: 0.05,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  tooltip:
    'When you deal damage to enemy health, gain a stack, up to once per technique. Removed at the end of the round.',
  afterTechniqueEffects: [
    {
      kind: 'setState',
      key: 'gainedPotential',
      value: { value: 0, stat: undefined },
    },
  ],
  onRoundEffects: [
    {
      kind: 'buffSelf',
      condition: {
        kind: 'condition',
        condition: `${flag(eternalFlourishName)} >= 1`,
      },
      buff: consolidatedGrowth,
      amount: { value: 0.3, stat: undefined, scaling: potentialName },
    },
    {
      kind: 'negate',
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'damageHp',
      effects: [
        {
          kind: 'add',
          condition: { kind: 'condition', condition: 'gainedPotential < 1' },
          amount: { value: 1, stat: undefined },
        },
        {
          kind: 'setState',
          key: 'gainedPotential',
          value: { value: 1, stat: undefined },
        },
      ],
    },
  ],
};

// === TIER 1 TECHNIQUES ===

const hiddenPotential: Buff = {
  name: 'Hidden Potential',
  icon: potential.icon,
  type: 'none',
  noneType: 'Growth',
  canStack: false,
  stacks: 1,
  stats: {},
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: potential,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// Consolidate temporary growth while striking
export const consolidate: Technique = {
  name: 'Consolidate Foundations',
  icon: consolidatedGrowthIcon,
  type: 'none',
  noneType: 'Growth',
  realm: 'lifeFlourishing',
  maxInstances: 1,
  tooltip:
    'Deal {damage.amount} damage per <name>Growing Potential</name>. Then, give self and allies <num>1</num> <name>Consolidated Growth</name> for each <num>3</num> <name>Growing Potential</name>.',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: potential.name,
      },
    },
    {
      kind: 'buffSelf',
      buff: consolidatedGrowth,
      amount: {
        value: 0.3,
        stat: undefined,
        scaling: potential.name,
      },
      targeting: 'all',
    },
  ],
};

// === TIER 2 TECHNIQUES ===

// Multi-hit attack - builds Potential faster
export const barrage: Technique = {
  name: 'Flourishing Assault',
  icon: barrageIcon,
  type: 'none',
  noneType: 'Growth',
  realm: 'lifeFlourishing',
  tooltip: 'Deal {damage.amount} damage <num>3</num> times.',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.6,
        stat: 'power',
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.6,
        stat: 'power',
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.6,
        stat: 'power',
      },
    },
  ],
};

// Heavy strike scaling with consolidated power
export const impact: Technique = {
  name: 'Foundational Impact',
  icon: impactIcon,
  type: 'none',
  noneType: 'Growth',
  realm: 'lifeFlourishing',
  requirements: [
    {
      buff: consolidatedGrowth,
      amount: 1,
      mode: 'more',
    },
  ],
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
        scaling: consolidatedGrowthName,
      },
    },
  ],
};

// === TIER 3 BUFFS & TECHNIQUES ===

// Mastery passive - gain damage boost per Consolidated Growth
export const refinedGrowth: Buff = {
  name: 'Deadly Form',
  icon: refinedGrowthIcon,
  canStack: false,
  stacks: 1,
  // The stat scaling names this buff but does not reference it as an effect.
  childBuffs: [{ condition: '1', buff: consolidatedGrowth }],
  stats: {
    damageBoost: {
      value: 3,
      stat: undefined,
      scaling: consolidatedGrowthName,
    },
  },
};

// === TIER 4 BUFFS ===

// Apex passive - bank a portion of fleeting Potential as permanent growth
export const eternalFlourish: Buff = {
  name: eternalFlourishName,
  icon: eternalFlourishIcon,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip:
    'At the end of each round, gain <num>1</num> <name>Consolidated Growth</name> for each <num>3</num> <name>Growing Potential</name>.',
};

// Growth Essence Item Definition
export const growthEssence: LifeEssenceItem = {
  kind: 'life_essence',
  name: 'Growth Essence',
  description: 'The potential of transformation inherent in all living things.',
  icon: icon,
  color: '#00ff00',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  thresholds: [
    {
      level: 1,
      buffs: [hiddenPotential],
      techniques: [consolidate],
    },
    {
      level: 2,
      buffs: [],
      techniques: [barrage, impact],
    },
    {
      level: 3,
      buffs: [refinedGrowth],
      techniques: [],
    },
    {
      level: 4,
      buffs: [eternalFlourish],
      techniques: [],
    },
  ],
};
