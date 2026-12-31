import { resonanceVfx } from '../../../../vfx/signatures/gapProfiles';
import { resonanceState } from '../../../../vfx/states/combatStates';
import { fateVfx } from '../../../../vfx/techniques/fate';
import { cataclysmVfx } from '../../../../vfx/signatures/cataclysm';
import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';

import image from '../../../../../assets/life/doomDetonator.png';
import portrait from '../../../../../assets/life/doomDetonatorPortrait.png';
import maleImage from '../../../../../assets/life/doomDetonator-t4-male.png';
import malePortrait from '../../../../../assets/life/doomDetonator-t4-malePortrait.png';
import maleHitImage from '../../../../../assets/life/doomDetonator-t4-male-hit.png';
import maleOffensiveImage from '../../../../../assets/life/doomDetonator-t4-male-offensive.png';
import maleSupportImage from '../../../../../assets/life/doomDetonator-t4-male-support.png';
import femaleImage from '../../../../../assets/life/doomDetonator-t4-female.png';
import femalePortrait from '../../../../../assets/life/doomDetonator-t4-femalePortrait.png';
import femaleHitImage from '../../../../../assets/life/doomDetonator-t4-female-hit.png';
import femaleOffensiveImage from '../../../../../assets/life/doomDetonator-t4-female-offensive.png';
import femaleSupportImage from '../../../../../assets/life/doomDetonator-t4-female-support.png';
import hitImage from '../../../../../assets/life/doomDetonator-hit.png';
import offensiveImage from '../../../../../assets/life/doomDetonator-offensive.png';
import defensiveImage from '../../../../../assets/life/doomDetonator-defensive.png';
import utilityImage from '../../../../../assets/life/doomDetonator-utility.png';
import aggressiveImage from '../../../../../assets/life/doomDetonator-aggressive.png';
import supportImage from '../../../../../assets/life/doomDetonator-support.png';

// Import from tier 1 Fatewoven
import { prophecyTrigger, prophecyType } from '../../tier1/fatewoven';

// Import from tier 2 Fate Conduit
import { fateConduit, markOfFleeting } from '../../tier2/fatewoven/fateConduit';

// Icons
import cascadeEchoIcon from '../../../../../assets/techniques/omen/CascadeEcho.png';
import resonantFuryIcon from '../../../../../assets/techniques/omen/ResonantFury.png';
import detonationWardIcon from '../../../../../assets/techniques/omen/DetonationWard.png';
import exposedFateIcon from '../../../../../assets/techniques/omen/ExposedFate.png';
import markOfCataclysmIcon from '../../../../../assets/techniques/omen/MarkofCataclysm.png';
import { pulseEssence } from '../../../essence/pulseEssence';
import { elationEssence } from '../../../essence/elationEssence';
import { techniqueCompleteTrigger } from '../../../../../util/triggerKeys';

// ============================================================================
// DOOM DETONATOR - MASS DETONATION SPECIALIST
// Rewards triggering many prophecies with a single technique. The more marks
// you pop at once, the bigger the bonus damage (quadratic scaling).
// Build-around: Stack marks high, then use one big technique to pop them all.
// ============================================================================

// === PASSIVE ===

// Resonant Detonation - Tracks triggers per technique, deals quadratic bonus damage
export const resonantDetonation: Buff = {
  vfx: [resonanceVfx],
  vfxState: resonanceState,
  name: 'Resonant Detonation',
  icon: image,
  canStack: false,
  stacks: 1,
  initialState: {
    triggersThisTechnique: '0',
  },
  stateTooltip: '<num>{triggersThisTechnique}</num> triggers this technique',
  stats: undefined,
  tooltip:
    'When a <name>Prophecy</name> triggers, track it. After each technique, deal {damage.amount} damage multiplied by triggers squared, then reset.',
  triggeredBuffEffects: [
    {
      trigger: prophecyTrigger,
      listenToOpponent: true,
      effects: [
        {
          kind: 'setState',
          key: 'triggersThisTechnique',
          value: { value: 1, stat: undefined },
          mode: 'add',
        },
      ],
    },
    {
      trigger: techniqueCompleteTrigger,
      effects: [
        {
          kind: 'damage',
          amount: {
            value: 0.2,
            stat: 'power',
            eqn: 'triggersThisTechnique * triggersThisTechnique',
          },
          condition: {
            kind: 'condition',
            condition: 'triggersThisTechnique > 0',
          },
        },
        {
          kind: 'setState',
          key: 'triggersThisTechnique',
          value: { value: 0, stat: undefined },
          mode: 'set',
        },
      ],
    },
  ],
};

// === BUFFS ===

// Resonant Fury - Extra damage per prophecy trigger
export const resonantFuryBuff: Buff = {
  vfx: [fateVfx],
  name: 'Resonant Fury',
  icon: resonantFuryIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When a <name>Prophecy</name> triggers, deal {damage.amount} damage. At the end of each round lose a stack.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: prophecyTrigger,
      listenToOpponent: true,
      effects: [
        {
          kind: 'damage',
          amount: {
            value: 0.4,
            stat: 'power',
          },
        },
      ],
    },
  ],
};

// Exposed Fate - Vulnerability debuff that scales with prophecy triggers
export const exposedFate: Buff = {
  name: 'Exposed Fate',
  icon: exposedFateIcon,
  canStack: true,
  stacks: 2,
  initialState: {
    triggersThisRound: '0',
  },
  stateTooltip: '<num>{triggersThisRound}</num> triggers this round',
  stats: {
    vulnerability: {
      value: 10,
      stat: undefined,
      eqn: 'triggersThisRound',
    },
  },
  statsTooltip:
    '<name>Vulnerability</name>: <num>+10%</num> per <name>Prophecy</name> triggered this round. Resets each round.',
  tooltip: 'At the end of each round lose a stack.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  onRoundStartEffects: [
    {
      kind: 'setState',
      key: 'triggersThisRound',
      value: { value: 0, stat: undefined },
      mode: 'set',
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: prophecyTrigger,
      effects: [
        {
          kind: 'setState',
          key: 'triggersThisRound',
          value: { value: 1, stat: undefined },
          mode: 'add',
        },
      ],
    },
  ],
};

// Detonation Ward - Barrier per prophecy trigger
export const detonationWardBuff: Buff = {
  name: 'Detonation Ward',
  icon: detonationWardIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When a <name>Prophecy</name> triggers, gain {barrier.amount} barrier. At the end of each round lose a stack.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: prophecyTrigger,
      listenToOpponent: true,
      effects: [
        {
          kind: 'barrier',
          amount: {
            value: 0.5,
            stat: 'power',
          },
        },
      ],
    },
  ],
};

// Cascade Echo Tracker - Temporary buff that tracks triggers and deals bonus damage
// Applied by the Cascade Echo technique, self-removes after dealing damage
export const cascadeEchoTracker: Buff = {
  vfx: [fateVfx],
  name: 'Cascade Echo',
  icon: cascadeEchoIcon,
  canStack: false,
  stacks: 1,
  initialState: {
    triggersThisTechnique: '0',
  },
  stateTooltip: '<num>{triggersThisTechnique}</num> triggers this technique',
  stats: undefined,
  tooltip:
    'Tracking prophecy triggers. After this technique, deal {damage.amount} damage per trigger.',
  triggeredBuffEffects: [
    {
      trigger: prophecyTrigger,
      listenToOpponent: true,
      effects: [
        {
          kind: 'setState',
          key: 'triggersThisTechnique',
          value: { value: 1, stat: undefined },
          mode: 'add',
        },
      ],
    },
    {
      trigger: techniqueCompleteTrigger,
      effects: [
        {
          kind: 'damage',
          amount: {
            value: 1.5,
            stat: 'power',
            eqn: 'triggersThisTechnique',
          },
          condition: {
            kind: 'condition',
            condition: 'triggersThisTechnique > 0',
          },
        },
        {
          kind: 'negate',
        },
      ],
    },
  ],
};

// Mark of Cataclysm - Prophecy that triggers when 3+ other prophecies trigger
// Rewards mass detonation with chain reaction + mark refund
export const markOfCataclysm: Buff = {
  vfx: [cataclysmVfx],
  name: 'Mark of Cataclysm',
  icon: markOfCataclysmIcon,
  canStack: true,
  buffType: prophecyType,
  stacks: 2,
  allowMultipleInstances: true,
  initialState: {
    triggersThisTechnique: '0',
  },
  stateTooltip: '<num>{triggersThisTechnique}</num> triggers this technique',
  stats: undefined,
  tooltip:
    'When <num>3</num> or more other <name>Prophecy</name> marks trigger in a single technique, this triggers dealing {damageSelf.amount} damage and applying <num>2</num> <name>Mark of Fleeting</name>. Removed when triggered. Lasts <num>2</num> rounds.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: prophecyTrigger,
      effects: [
        {
          kind: 'setState',
          key: 'triggersThisTechnique',
          value: { value: 1, stat: undefined },
          mode: 'add',
        },
        {
          kind: 'damageSelf',
          amount: {
            value: 3.0,
            stat: 'power',
          },
          condition: {
            kind: 'condition',
            condition: 'triggersThisTechnique >= 3',
          },
          triggerKey: prophecyTrigger,
        },
        {
          kind: 'buffSelf',
          buff: markOfFleeting,
          amount: { value: markOfFleeting.stacks, stat: undefined },
          condition: {
            kind: 'condition',
            condition: 'triggersThisTechnique >= 3',
          },
        },
        {
          kind: 'buffSelf',
          buff: markOfFleeting,
          amount: { value: markOfFleeting.stacks, stat: undefined },
          condition: {
            kind: 'condition',
            condition: 'triggersThisTechnique >= 3',
          },
        },
        {
          kind: 'negate',
          condition: {
            kind: 'condition',
            condition: 'triggersThisTechnique >= 3',
          },
        },
      ],
    },
    {
      trigger: techniqueCompleteTrigger,
      effects: [
        {
          kind: 'setState',
          key: 'triggersThisTechnique',
          value: { value: 0, stat: undefined },
          mode: 'set',
        },
      ],
    },
  ],
  combatImage: {
    position: 'formation',
    showSingleInstance: true,
    image: markOfCataclysmIcon,
  },
};

// === TECHNIQUES ===

// 2. Resonant Fury - Grant the extra damage per trigger buff
export const resonantFury: Technique = {
  name: 'Resonant Fury',
  icon: resonantFuryIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: resonantFuryBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 3. Detonation Ward - Grant barrier per trigger buff
export const detonationWard: Technique = {
  name: 'Detonation Ward',
  icon: detonationWardIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: detonationWardBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 4. Expose Fate - Apply vulnerability debuff
export const exposeFate: Technique = {
  name: 'Expose Fate',
  icon: exposedFateIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffTarget',
      buff: exposedFate,
      amount: {
        value: exposedFate.stacks,
        stat: undefined,
      },
    },
  ],
};

// 5. Primed Cataclysm - Apply the chain-reaction prophecy mark
export const primedCataclysm: Technique = {
  name: 'Primed Cataclysm',
  icon: markOfCataclysmIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  tooltip: 'Inflict <num>2</num> <name>Mark of Cataclysm</name>.',
  effects: [
    {
      kind: 'buffTarget',
      buff: markOfCataclysm,
      amount: {
        value: markOfCataclysm.stacks,
        stat: undefined,
      },
    },
    {
      kind: 'buffTarget',
      buff: markOfCataclysm,
      amount: {
        value: markOfCataclysm.stacks,
        stat: undefined,
      },
    },
  ],
};

// 6. Cascade Echo - Damage technique that deals bonus damage per prophecy triggered
export const cascadeEcho: Technique = {
  name: 'Cascade Echo',
  icon: cascadeEchoIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  tooltip:
    'Deal {[1].amount} damage. After this technique, deal additional {[1].amount} damage for each <name>Prophecy</name> that triggered.',
  effects: [
    {
      kind: 'buffSelf',
      buff: cascadeEchoTracker,
      amount: {
        value: 1,
        stat: undefined,
      },
      hideBuff: true,
    },
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
  ],
};

// === LIFEFORM ===

export const doomDetonator: LifeForm = {
  worldImages: {
    male: {
      image: maleImage,
      portrait: malePortrait,
      hitImage: { image: maleHitImage },
      offensiveImage: { image: maleOffensiveImage },
      supportImage: { image: maleSupportImage },
    },
    female: {
      image: femaleImage,
      portrait: femalePortrait,
      hitImage: { image: femaleHitImage },
      offensiveImage: { image: femaleOffensiveImage },
      supportImage: { image: femaleSupportImage },
    },
  },
  role: 'Doom Detonator',
  species: 'Boomju',
  image,

  portrait,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'coreFormation',
  buffs: [resonantDetonation],
  techniques: [resonantFury, detonationWard, exposeFate, primedCataclysm, cascadeEcho],
  parentSpecies: fateConduit.species,
  unlockCost: [
    {
      essence: pulseEssence.name,
      amount: 30,
    },
    {
      essence: elationEssence.name,
      amount: 18,
    },
  ],
};
