import { LifeForm } from '../../../../types/life';
import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';

import image from '../../../../assets/life/fatewoven.png';
import hitImage from '../../../../assets/life/fatewoven-hit.png';
import offensiveImage from '../../../../assets/life/fatewoven-offensive.png';
import supportImage from '../../../../assets/life/fatewoven-support.png';

// Placeholder icons - will need proper icons later
import doomedFateIcon from '../../../../assets/techniques/omen/markOfPain.png';
import markOfRuinIcon from '../../../../assets/techniques/omen/MarkofRuin.png';
import markOfUnravelingIcon from '../../../../assets/techniques/omen/MarkofUnraveling.png';
import weaveFateIcon from '../../../../assets/techniques/omen/WeaveFate.png';
import readTheOmensIcon from '../../../../assets/techniques/none/ReadtheOmens.png';
import prophesyRuinIcon from '../../../../assets/techniques/omen/ProphesyRuin.png';
import prophesyUnravelingIcon from '../../../../assets/techniques/omen/ProphesyUnraveling.png';
import fulfillProphecyIcon from '../../../../assets/techniques/omen/FulfillProphecy.png';
import { pulseEssence } from '../../essence/pulseEssence';

const doomedFateName = 'Mark of Pain';
const markOfRuinName = 'Mark of Ruin';
const markOfUnravelingName = 'Mark of Unraveling';
export const prophecyType = 'Prophecy';
export const prophecyTrigger = 'prophecyFulfilled';

// Enemy debuff - prophecy mark that triggers on cumulative damage
export const doomedFate: Buff = {
  name: doomedFateName,
  icon: doomedFateIcon,
  canStack: true,
  buffType: prophecyType,
  stacks: 2,
  allowMultipleInstances: true,
  initialState: {
    damageAccumulated: '0',
    // Three times the damage this triggers for (the damageSelf below is 3.75 power).
    damageThreshold: 'power * 3.75 * 3',
  },
  stateTooltip: '<num>{damageAccumulated}</num> / <num>{damageThreshold}</num> damage accumulated',
  stats: undefined,
  tooltip:
    'Tracks the damage you take before any reductions. When that total reaches <num>{damageThreshold}</num>, this triggers and you take {damageSelf.amount} damage. Removed when triggered. Lasts <num>2</num> rounds.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'setState',
          key: 'damageAccumulated',
          value: {
            value: 0,
            stat: undefined,
            additiveEqn: 'incomingDamage',
          },
          mode: 'add',
        },
        {
          kind: 'damageSelf',
          amount: {
            value: 3.75,
            stat: 'power',
          },
          condition: {
            kind: 'condition',
            condition: 'damageAccumulated >= damageThreshold',
          },
          triggerKey: prophecyTrigger,
        },
        {
          kind: 'negate',
          condition: {
            kind: 'condition',
            condition: 'damageAccumulated >= damageThreshold',
          },
        },
      ],
    },
  ],
  combatImage: {
    position: 'formation',
    showSingleInstance: true,
    image: doomedFateIcon,
  },
};

// Enemy debuff - prophecy mark that triggers after taking damage enough times
export const markOfRuin: Buff = {
  name: markOfRuinName,
  icon: markOfRuinIcon,
  canStack: true,
  buffType: prophecyType,
  stacks: 3,
  allowMultipleInstances: true,
  initialState: {
    hitsTaken: '0',
    hitThreshold: '9',
  },
  stateTooltip: '<num>{hitsTaken}</num> / <num>{hitThreshold}</num> hits taken',
  stats: undefined,
  tooltip:
    'Counts how many times you take damage. On the <num>9th</num> hit, this triggers and you take {damageSelf.amount} damage. Removed when triggered. Lasts <num>3</num> rounds.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'setState',
          key: 'hitsTaken',
          value: {
            value: 1,
            stat: undefined,
          },
          mode: 'add',
          condition: {
            kind: 'condition',
            condition: 'hitsTaken < hitThreshold',
          },
        },
        {
          kind: 'damageSelf',
          amount: {
            value: 4.5,
            stat: 'power',
          },
          condition: {
            kind: 'condition',
            condition: 'hitsTaken >= hitThreshold',
          },
          triggerKey: prophecyTrigger,
        },
        {
          kind: 'negate',
          condition: {
            kind: 'condition',
            condition: 'hitsTaken >= hitThreshold',
          },
        },
      ],
    },
  ],
  combatImage: {
    position: 'formation',
    showSingleInstance: true,
    image: markOfRuinIcon,
  },
};

// Enemy debuff - prophecy mark that chains when other prophecies trigger
export const markOfUnraveling: Buff = {
  name: markOfUnravelingName,
  icon: markOfUnravelingIcon,
  canStack: true,
  buffType: prophecyType,
  stacks: 3,
  allowMultipleInstances: true,
  stats: undefined,
  tooltip:
    'When another <name>Prophecy</name> triggers on you this also triggers and you take {damageSelf.amount} damage. Removed when triggered. Lasts <num>3</num> rounds.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: prophecyTrigger,
      effects: [
        {
          kind: 'damageSelf',
          amount: {
            value: 3.0,
            stat: 'power',
          },
          triggerKey: prophecyTrigger,
        },
        {
          kind: 'negate',
        },
      ],
    },
  ],
  combatImage: {
    position: 'formation',
    showSingleInstance: true,
    image: markOfUnravelingIcon,
  },
};

// === TECHNIQUES ===

// 1. Basic offensive - primary HP drop mark
export const weaveFate: Technique = {
  name: 'Weave Fate',
  icon: weaveFateIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'meridianOpening',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.3,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: doomedFate,
      amount: {
        value: doomedFate.stacks,
        stat: undefined,
      },
    },
  ],
};

// 2. Apply mark that triggers on heavy damage taken
export const prophesyRuin: Technique = {
  name: 'Prophesy Ruin',
  icon: prophesyRuinIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'meridianOpening',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.0,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: markOfRuin,
      amount: {
        value: markOfRuin.stacks,
        stat: undefined,
      },
    },
  ],
};

// 3. Apply mark that chains off other prophecies
export const prophesyUnraveling: Technique = {
  name: 'Prophesy Unraveling',
  icon: prophesyUnravelingIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'meridianOpening',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.8,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: markOfUnraveling,
      amount: {
        value: markOfUnraveling.stacks,
        stat: undefined,
      },
    },
  ],
};

// 4. Defensive setup with prophecy application
export const readTheOmens: Technique = {
  name: 'Read the Omens',
  icon: readTheOmensIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'meridianOpening',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1.2,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: doomedFate,
      amount: {
        value: doomedFate.stacks,
        stat: undefined,
      },
    },
    {
      kind: 'buffTarget',
      buff: markOfUnraveling,
      amount: {
        value: markOfUnraveling.stacks,
        stat: undefined,
      },
    },
  ],
};

// 5. Bonus damage based on prophecy count
export const fulfillProphecy: Technique = {
  name: 'Fulfill Prophecy',
  icon: fulfillProphecyIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'meridianOpening',
  tooltip: `Deal {[0].amount} damage plus an additional <num>50%</num> damage for each active <name>${prophecyType}</name> mark on the target.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
        eqn: `1 + target.instances_${prophecyType} * 0.5`,
      },
    },
  ],
};

export const fatewoven: LifeForm = {
  worldAffinity: { aspectId: 'fate', school: 'fate' },
  role: 'Fatewoven',
  species: 'Fateling',
  image,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  supportImage: { image: supportImage },
  realm: 'meridianOpening',
  buffs: [],
  techniques: [weaveFate, prophesyRuin, prophesyUnraveling, readTheOmens, fulfillProphecy],
  unlockCost: [
    {
      essence: pulseEssence.name,
      amount: 9,
    },
  ],
};
