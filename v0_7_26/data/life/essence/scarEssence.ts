import scarIcon from '../../../assets/techniques/scar/Scars.png';
import transferPainIcon from '../../../assets/techniques/scar/TransferPain.png';
import strikeScarIcon from '../../../assets/techniques/scar/StrikeScar.png';
import memoryOfAgonyIcon from '../../../assets/techniques/scar/MemoryofAgony.png';
import sharedSufferingIcon from '../../../assets/techniques/scar/SharedSuffering.png';
// Placeholder art: reuses MemoryofAgony.png until dedicated Festering Wounds art exists.
import festeringWoundsIcon from '../../../assets/techniques/scar/FesteringWounds.png';
import icon from '../../../assets/item/life_essence/ScarEssence.png';

import { Buff } from '../../../types/buff';
import { LifeEssenceItem } from '../../../types/item';
import { Technique } from '../../../types/technique';

// Enemy debuff - permanent wounds that weaken them
export const scars: Buff = {
  name: 'Scars',
  icon: scarIcon,
  canStack: true,
  stacks: 1,
  stats: {
    vulnerability: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 99,
        stat: undefined,
      },
    },
  },
};

export const memoryOfWounds: Buff = {
  name: 'Memory of Wounds',
  icon: scarIcon,
  canStack: false,
  stacks: 1,
  stats: {},
  tooltip:
    'Each time you deal health damage, inflict <num>1</num> stack of <name>Scars</name>. Each time you take health damage, gain <num>1</num> stack of <name>Scars</name>.',
  triggeredBuffEffects: [
    {
      trigger: 'damageHp',
      effects: [
        {
          kind: 'buffTarget',
          buff: scars,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'buffSelf',
          buff: scars,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
};

// === TIER 1 TECHNIQUES ===

export const transferPain: Technique = {
  name: 'Transfer Pain',
  icon: transferPainIcon,
  type: 'none',
  noneType: 'Scar',
  realm: 'lifeFlourishing',
  costs: [
    {
      buff: scars,
      amount: 3,
    },
  ],
  effects: [
    {
      kind: 'buffTarget',
      buff: scars,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// === TIER 2 TECHNIQUES ===

// Exploit enemy wounds for massive damage
export const strikeScar: Technique = {
  name: 'Strike Scar',
  icon: strikeScarIcon,
  type: 'none',
  noneType: 'Scar',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2,
        stat: 'power',
        customScaling: {
          multiplier: 0.3,
          scaling: 'target.' + scars.name,
        },
      },
    },
  ],
};

const sharedSuffering: Technique = {
  name: 'Shared Suffering',
  icon: sharedSufferingIcon,
  type: 'none',
  noneType: 'Scar',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'buffSelf',
      buff: scars,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
    {
      kind: 'buffTarget',
      buff: scars,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// === TIER 3 BUFFS & TECHNIQUES ===

const memoryOfAgony: Buff = {
  name: 'Memory of Agony',
  icon: memoryOfAgonyIcon,
  canStack: false,
  stacks: 1,
  stats: {
    power: {
      value: 0.1,
      stat: 'power',
      scaling: scars.name,
    },
  },
};

// === TIER 4 BUFFS ===

// Apex passive - the wounds you inflict rot on their own
export const festeringWounds: Buff = {
  name: 'Festering Wounds',
  icon: festeringWoundsIcon,
  canStack: false,
  stacks: 1,
  stats: undefined,
  onRoundEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.25,
        stat: 'power',
        scaling: 'target.' + scars.name,
      },
    },
  ],
};

// Scar Essence Item Definition
export const scarEssence: LifeEssenceItem = {
  kind: 'life_essence',
  name: 'Scar Essence',
  description: 'The memory of trauma that defines.',
  icon: icon,
  color: '#8c3a44',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  thresholds: [
    {
      level: 1,
      buffs: [memoryOfWounds],
      techniques: [transferPain],
    },
    {
      level: 2,
      buffs: [],
      techniques: [strikeScar, sharedSuffering],
    },
    {
      level: 3,
      buffs: [memoryOfAgony],
      techniques: [],
    },
    {
      level: 4,
      buffs: [festeringWounds],
      techniques: [],
    },
  ],
};
