import { fateVfx } from '../../../../vfx/techniques/fate';
import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';
import { flag } from '../../../../../util/flag';

import image from '../../../../../assets/life/heraldOfRuin.png';
import portrait from '../../../../../assets/life/heraldOfRuinPortrait.png';
import maleImage from '../../../../../assets/life/heraldOfRuin-t4-male.png';
import malePortrait from '../../../../../assets/life/heraldOfRuin-t4-malePortrait.png';
import maleHitImage from '../../../../../assets/life/heraldOfRuin-t4-male-hit.png';
import maleOffensiveImage from '../../../../../assets/life/heraldOfRuin-t4-male-offensive.png';
import maleSupportImage from '../../../../../assets/life/heraldOfRuin-t4-male-support.png';
import femaleImage from '../../../../../assets/life/heraldOfRuin-t4-female.png';
import femalePortrait from '../../../../../assets/life/heraldOfRuin-t4-femalePortrait.png';
import femaleHitImage from '../../../../../assets/life/heraldOfRuin-t4-female-hit.png';
import femaleOffensiveImage from '../../../../../assets/life/heraldOfRuin-t4-female-offensive.png';
import femaleSupportImage from '../../../../../assets/life/heraldOfRuin-t4-female-support.png';
import hitImage from '../../../../../assets/life/heraldOfRuin-hit.png';
import offensiveImage from '../../../../../assets/life/heraldOfRuin-offensive.png';
import defensiveImage from '../../../../../assets/life/heraldOfRuin-defensive.png';
import utilityImage from '../../../../../assets/life/heraldOfRuin-utility.png';
import aggressiveImage from '../../../../../assets/life/heraldOfRuin-aggressive.png';
import supportImage from '../../../../../assets/life/heraldOfRuin-support.png';

// Import from tier 2 Destined Harbinger
import { destinedHarbinger, fulfilledOmen } from '../../tier2/fatewoven/destinedHarbinger';

// Import from tier 1 Fatewoven
import { prophecyTrigger } from '../../tier1/fatewoven';

// Icons
import gatheringDoomIcon from '../../../../../assets/techniques/omen/GatheringDoom.png';
import markedForRuinIcon from '../../../../../assets/techniques/omen/MarkedforRuin.png';
import fatesReverberationIcon from '../../../../../assets/techniques/omen/FatesReverberation.png'; // TODO: replace with custom FatesReverberation icon
import resonantStrikeIcon from '../../../../../assets/techniques/omen/ResonantStrike.png'; // TODO: replace with custom ResonantStrike icon
import ruinousInsightIcon from '../../../../../assets/techniques/omen/RuinousInsight.png';
import heraldsWardIcon from '../../../../../assets/techniques/omen/HeraldsWard.png';
import { pulseEssence } from '../../../essence/pulseEssence';
import { growthEssence } from '../../../essence/growthEssence';

// ============================================================================
// HERALD OF RUIN - AMPLIFICATION SPECIALIST
// Each prophecy trigger makes future triggers MORE devastating.
// Quality over quantity: fewer triggers, but each one hits like a truck.
// Core synergy: Prophesy Ruin + Mark of Ruin + Fulfill Prophecy
// ============================================================================

// Echoing Ruin - Permanent power stacking from prophecy triggers (separate from Fulfilled Omen)
export const echoingRuin: Buff = {
  name: 'Echoing Ruin',
  icon: image,
  canStack: true,
  stacks: 1,
  stats: {
    power: {
      value: 0.01,
      stat: 'power',
      scaling: 'stacks',
      max: {
        value: 3.0,
        stat: 'power',
      },
    },
  },
};

// Marked for Ruin - Enemy debuff that grows when prophecies trigger on them
export const markedForRuin: Buff = {
  name: 'Marked for Ruin',
  icon: markedForRuinIcon,
  canStack: true,
  stacks: 1,
  stats: {
    vulnerability: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  tooltip: 'When a <name>Prophecy</name> triggers on you, gain a stack.',
  triggeredBuffEffects: [
    {
      trigger: prophecyTrigger,
      effects: [
        {
          kind: 'add',
          amount: { value: 1, stat: undefined },
        },
      ],
    },
  ],
};

// Herald's Sight - Passive that grants Echoing Ruin + Fulfilled Omen on trigger
export const heraldsSight: Buff = {
  name: "Herald's Sight",
  icon: image,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip: 'When a <name>Prophecy</name> triggers, gain <num>1</num> <name>Echoing Ruin</name>.',
  triggeredBuffEffects: [
    {
      trigger: prophecyTrigger,
      listenToOpponent: true,
      effects: [
        {
          kind: 'buffSelf',
          buff: echoingRuin,
          amount: { value: 1, stat: undefined },
        },
      ],
    },
  ],
};

// === BUFFS ===

// Gathering Doom - Accumulates from prophecy triggers, detonates at 9 stacks
export const gatheringDoomBuff: Buff = {
  name: 'Gathering Doom',
  icon: gatheringDoomIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When a <name>Prophecy</name> triggers, gain a stack. At <num>9</num> stacks, deal {damage.amount} damage and remove this buff.',
  triggeredBuffEffects: [
    {
      trigger: prophecyTrigger,
      listenToOpponent: true,
      effects: [
        {
          kind: 'add',
          amount: { value: 1, stat: undefined },
        },
        {
          kind: 'negate',
          condition: {
            kind: 'condition',
            condition: 'stacks >= 9',
          },
        },
        {
          kind: 'damage',
          condition: {
            kind: 'condition',
            condition: 'stacks >= 9',
          },
          amount: {
            value: 5.0,
            stat: 'power',
          },
        },
      ],
    },
  ],
  combatImage: {
    position: 'arc',
    image: gatheringDoomIcon,
    showSingleInstance: true,
  },
};

// Fate's Reverberation - Deal damage when prophecies trigger
export const fatesReverberationBuff: Buff = {
  vfx: [fateVfx],
  name: "Fate's Reverberation",
  icon: fatesReverberationIcon,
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
            value: 1.0,
            stat: 'power',
          },
        },
      ],
    },
  ],
  combatImage: {
    position: 'arc',
    image: fatesReverberationIcon,
    showSingleInstance: true,
  },
};

// === TECHNIQUES ===

// 1. Gathering Doom - Apply the Gathering Doom buff for accumulating power
export const gatheringDoom: Technique = {
  name: 'Gathering Doom',
  icon: gatheringDoomIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: gatheringDoomBuff,
      amount: { value: 1, stat: undefined },
    },
  ],
};

// 2. Ruinous Insight - Gain Echoing Ruin from prophecy setup
export const ruinousInsight: Technique = {
  name: 'Ruinous Insight',
  icon: ruinousInsightIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  tooltip: `Gain <name>Echoing Ruin</name> equal to the number of <name>Prophecy</name> instances on the enemy.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: echoingRuin,
      amount: {
        value: 1,
        stat: undefined,
        eqn: `target.instances_Prophecy`,
      },
    },
  ],
};

// 3. Herald's Ward - Barrier scaling with Fulfilled Omen
export const heraldsWard: Technique = {
  name: "Herald's Ward",
  icon: heraldsWardIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  tooltip: `Gain {barrier.amount} barrier per <name>Fulfilled Omen</name>.`,
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.075,
        stat: 'power',
        scaling: fulfilledOmen.name,
      },
    },
  ],
};

// 4. Resonant Strike - Damage per Marked for Ruin on enemy
export const resonantStrike: Technique = {
  name: 'Resonant Strike',
  icon: resonantStrikeIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  tooltip: `Deal {damage.amount} damage per <name>Marked for Ruin</name> on the enemy.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
        eqn: `target.${flag(markedForRuin.name)}`,
      },
    },
  ],
};

// 5. Fate's Reverberation - Amplify prophecy triggers with bonus damage
export const fatesReverberation: Technique = {
  name: "Fate's Reverberation",
  icon: fatesReverberationIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: fatesReverberationBuff,
      amount: { value: 3, stat: undefined },
    },
  ],
};

// === LIFEFORM ===

export const heraldOfRuin: LifeForm = {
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
  role: 'Herald of Ruin',
  species: 'Ruisha',
  image,

  portrait,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'coreFormation',
  buffs: [heraldsSight],
  techniques: [gatheringDoom, ruinousInsight, heraldsWard, resonantStrike, fatesReverberation],
  parentSpecies: destinedHarbinger.species,
  unlockCost: [
    {
      essence: pulseEssence.name,
      amount: 30,
    },
    {
      essence: growthEssence.name,
      amount: 25,
    },
  ],
};
