import { enlightenmentVfx } from '../../../../vfx/techniques/enlightenment';
import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';

// Import tier 1 inscriptions
import { enlightened, strikeInscription } from '../../tier1/enlightened';

import image from '../../../../../assets/life/jadeArrayist.png';
import hitImage from '../../../../../assets/life/jadeArrayist-hit.png';
import supportImage from '../../../../../assets/life/jadeArrayist-support.png';
import aggressiveImage from '../../../../../assets/life/jadeArrayist-aggressive.png';

// Icons
import arrayInscriptionIcon from '../../../../../assets/techniques/scholar/ArrayInscription.png';
import arrayResonanceIcon from '../../../../../assets/techniques/scholar/ArrayResonance.png';

import arrayBlastIcon from '../../../../../assets/techniques/scholar/ArrayBlast.png'; // TODO: replace with custom ArrayBlast icon
import arrayWardIcon from '../../../../../assets/techniques/scholar/ArrayWard.png'; // TODO: replace with custom ArrayWard icon

import arrayRestorationIcon from '../../../../../assets/techniques/scholar/ArrayRestoration.png'; // TODO: replace with custom ArrayRestoration icon
import arrayDischargeIcon from '../../../../../assets/techniques/scholar/ArrayDischarge.png';

import empoweredArrayIcon from '../../../../../assets/techniques/scholar/EmpoweredArray.png'; // TODO: replace with custom EmpoweredArray icon
import { growthEssence } from '../../../essence/growthEssence';

// ============================================================================
// JADE ARRAYIST - CORE MECHANIC: JADE ARRAY
// A conditional buff active when you have 3+ different inscription types.
// Tier 2 techniques REQUIRE the array to be active - they don't work otherwise.
// This creates a unique playstyle of maintaining variety to unlock power.
// ============================================================================

// Jade Array - Active when balanced, required for tier 2 techniques
export const jadeArray: Buff = {
  name: 'Jade Array',
  icon: image,
  canStack: false,
  stacks: 1,
  condition: {
    kind: 'condition',
    condition: 'unique_Inscription >= 3',
  },
  removeOnConditionFailed: true,
  stats: {
    critchance: {
      value: 20,
      stat: undefined,
    },
  },
  tooltip: "Removed if you don't have at least 3 unique <name>Inscription</name> types active.",
};

export const arrayPotential: Buff = {
  name: 'Jade Potential',
  icon: image,
  canStack: false,
  stacks: 1,
  stats: {},
  tooltip:
    'If you have at least 3 unique <name>Inscription</name> types active, gain <name>Jade Array</name>.',
  // Check after a technique can create its inscription so the threshold updates immediately.
  afterTechniqueEffects: [
    {
      kind: 'buffSelf',
      condition: {
        kind: 'condition',
        condition: 'unique_Inscription >= 3',
      },
      buff: jadeArray,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// Array Resonance - Permanent scaling from using array techniques
export const arrayResonance: Buff = {
  name: 'Array Resonance',
  icon: arrayResonanceIcon,
  canStack: true,
  stacks: 1,
  stats: {
    power: {
      value: 0.03,
      stat: 'power',
      scaling: 'stacks',
      max: {
        value: 0.6,
        stat: 'power',
      },
    },
  },
};

// Array Inscription - A new inscription type that deals bonus damage when Jade Array is active
export const arrayInscription: Buff = {
  vfx: [enlightenmentVfx],
  name: 'Array Inscription',
  icon: arrayInscriptionIcon,
  canStack: true,
  buffType: 'Inscription',
  stacks: 1,
  stats: undefined,
  tooltip:
    'When invoked, deals {damage.amount} damage per stack. Deals double damage if <name>Jade Array</name> is active.',
  triggeredBuffEffects: [
    {
      trigger: 'invokeInscriptions',
      effects: [
        // Base damage
        {
          kind: 'damage',
          amount: {
            value: 2.0,
            stat: 'power',
            scaling: 'stacks',
          },
        },
        // Bonus damage when array is active
        {
          kind: 'damage',
          amount: {
            value: 2.0,
            stat: 'power',
            scaling: 'stacks',
          },
          condition: {
            kind: 'buff',
            buff: jadeArray,
            count: 1,
            mode: 'more',
          },
        },
        {
          kind: 'negate',
        },
      ],
    },
  ],
  combatImage: {
    position: 'formation',
    image: arrayInscriptionIcon,
  },
};

export const arrayDischarge: Buff = {
  name: 'Array Discharge',
  icon: arrayDischargeIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.15,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  tooltip: 'At the end of the round, removed to invoke all <name>Inscriptions</name>.',
  onRoundEffects: [
    {
      kind: 'trigger',
      triggerKey: 'invokeInscriptions',
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

export const empoweredArray: Buff = {
  name: 'Empowered Array',
  icon: empoweredArrayIcon,
  canStack: true,
  statsTooltip: `<name>Damage Boost</name>: <num>5%</num> per unique <name>Inscription</name> type.`,
  stats: {
    damageBoost: {
      value: 5,
      stat: undefined,
      eqn: 'unique_Inscription',
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

// === TECHNIQUES ===
// These REQUIRE Jade Array - they're powerful but need balance to use
export const arrayBlast: Technique = {
  name: 'Array Blast',
  icon: arrayBlastIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'qiCondensation',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: arrayDischarge,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// 2. Inscribe Ward - Defensive inscription builder
export const arrayWard: Technique = {
  name: 'Array Ward',
  icon: arrayWardIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'qiCondensation',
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
      buff: arrayDischarge,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const arrayRestoration: Technique = {
  name: 'Array Restoration',
  icon: arrayRestorationIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'qiCondensation',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: arrayDischarge,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const empowerArray: Technique = {
  name: 'Empower Array',
  icon: empoweredArrayIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'qiCondensation',
  effects: [
    {
      kind: 'buffSelf',
      buff: empoweredArray,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 4. Inscribe Array - Create the unique Array Inscription
export const inscribeArray: Technique = {
  name: 'Inscribe Array',
  icon: arrayInscriptionIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'qiCondensation',
  costs: [
    {
      buff: strikeInscription,
      amount: 1,
    },
  ],
  tooltip: `Deal {damage.amount} damage and create <num>1</num> <name>Array Inscription</name>.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: arrayInscription,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// === LIFEFORM ===

export const arrayArchitect: LifeForm = {
  role: 'Jade Arrayist',
  species: 'Zhenarchi',
  image,
  hitImage: { image: hitImage },
  supportImage: { image: supportImage },
  aggressiveImage: { image: aggressiveImage },
  realm: 'qiCondensation',
  buffs: [arrayPotential],
  techniques: [arrayBlast, arrayWard, empowerArray, inscribeArray, arrayRestoration],
  parentSpecies: enlightened.species,
  unlockCost: [
    {
      essence: growthEssence.name,
      amount: 22,
    },
  ],
};
