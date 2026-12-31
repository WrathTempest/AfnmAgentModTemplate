import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';

// Import tier 1 prophecy marks
import { doomedFate, fatewoven, prophecyTrigger } from '../../tier1/fatewoven';

import image from '../../../../../assets/life/destinedHarbinger.png';
import hitImage from '../../../../../assets/life/destinedHarbinger-hit.png';
import aggressiveImage from '../../../../../assets/life/destinedHarbinger-aggressive.png';
import supportImage from '../../../../../assets/life/destinedHarbinger-support.png';

// Icons
import unleashOmensIcon from '../../../../../assets/techniques/omen/UnleashOmens.png';
import fatesEchoIcon from '../../../../../assets/techniques/omen/FatesEcho.png';
import doomManifestIcon from '../../../../../assets/techniques/omen/DoomManifest.png';
import swiftFateIcon from '../../../../../assets/techniques/omen/SwiftFate.png';
import doomedFrailtyIcon from '../../../../../assets/techniques/omen/DoomedFrailty.png';
import { pulseEssence } from '../../../essence/pulseEssence';
import { growthEssence } from '../../../essence/growthEssence';

// ============================================================================
// DESTINED HARBINGER - CORE MECHANIC: FULFILLED OMEN
// Gain permanent power stacks when prophecies trigger.
// Techniques enhance prophecy triggers and let you capitalize on accumulated power.
// ============================================================================

// Fulfilled Omen - Pure power scaling buff (no listening logic)
export const fulfilledOmen: Buff = {
  name: 'Fulfilled Omen',
  icon: image,
  canStack: true,
  stacks: 1,
  stats: {
    power: {
      value: 0.03,
      stat: 'power',
      scaling: 'stacks',
      max: {
        value: 3,
        stat: 'power',
      },
    },
  },
};

// Harbinger's Sight - Passive that listens for prophecy triggers
export const harbingersSight: Buff = {
  name: "Harbinger's Sight",
  icon: image,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip: 'When a <name>Prophecy</name> triggers, gain <num>1</num> <name>Fulfilled Omen</name>.',
  triggeredBuffEffects: [
    {
      trigger: prophecyTrigger,
      listenToOpponent: true,
      effects: [
        {
          kind: 'buffSelf',
          buff: fulfilledOmen,
          amount: { value: 1, stat: undefined },
        },
      ],
    },
  ],
};

// Fate's Echo - Cascade prophecies when one triggers (multiple uses)
export const fatesEcho: Buff = {
  name: "Fate's Echo",
  icon: fatesEchoIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When a <name>Prophecy</name> triggers, apply <name>Mark of Pain</name> to the target and lose <num>1</num> stack.',
  triggeredBuffEffects: [
    {
      trigger: prophecyTrigger,
      listenToOpponent: true,
      effects: [
        {
          kind: 'buffTarget',
          buff: doomedFate,
          amount: {
            value: doomedFate.stacks,
            stat: undefined,
          },
        },
        {
          kind: 'add',
          amount: { value: -1, stat: undefined },
        },
      ],
    },
  ],
};

// Swift Fate - Bonus omen gain when prophecies trigger (consumed on use)
export const swiftFate: Buff = {
  name: 'Swift Fate',
  icon: swiftFateIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When a <name>Prophecy</name> triggers, gain an additional <name>Fulfilled Omen</name> and lose <num>1</num> stack.',
  triggeredBuffEffects: [
    {
      trigger: prophecyTrigger,
      listenToOpponent: true,
      effects: [
        {
          kind: 'buffSelf',
          buff: fulfilledOmen,
          amount: { value: 1, stat: undefined },
        },
        {
          kind: 'add',
          amount: { value: -1, stat: undefined },
        },
      ],
    },
  ],
};

// Doom Manifest - Deals damage on prophecy trigger, accumulates for round-end burst
export const doomManifest: Buff = {
  name: 'Doom Manifest',
  icon: doomManifestIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When a <name>Prophecy</name> triggers, deal {damage.amount} damage and gain a stack. At round end, deal {damage.amount} damage per stack and remove this buff.',
  onRoundEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: 'stacks',
      },
    },
    {
      kind: 'negate',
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
            value: 0.8,
            stat: 'power',
          },
        },
        {
          kind: 'add',
          amount: { value: 1, stat: undefined },
        },
      ],
    },
  ],
};

// Doomed Frailty - Enemy vulnerability that grows when prophecies trigger
export const doomedFrailty: Buff = {
  name: 'Doomed Frailty',
  icon: doomedFrailtyIcon,
  canStack: true,
  stacks: 1,
  stats: {
    vulnerability: {
      value: 10,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  tooltip:
    'When a <name>Prophecy</name> triggers on you, gain a stack. At the end of each round, halve the stacks.',
  onRoundEffects: [
    {
      kind: 'multiply',
      amount: { value: -0.5, stat: undefined },
    },
  ],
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

// === TECHNIQUES ===
// Design: Techniques reward having Fulfilled Omens, not spending them.
// Build power through prophecies, use that power through scaling techniques.

// 1. Echo of Fate - Cascade prophecies when one triggers
export const echoOfFate: Technique = {
  name: 'Echo of Fate',
  icon: fatesEchoIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'qiCondensation',
  effects: [
    {
      kind: 'buffSelf',
      buff: fatesEcho,
      amount: { value: 3, stat: undefined },
    },
  ],
};

// 2. Accelerate Fate - Gain bonus omens on next prophecy triggers
export const accelerateFate: Technique = {
  name: 'Accelerate Fate',
  icon: swiftFateIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'qiCondensation',
  effects: [
    {
      kind: 'buffSelf',
      buff: swiftFate,
      amount: { value: 5, stat: undefined },
    },
  ],
};

// 3. Manifest Doom - Gain Doom Manifest buff
export const manifestDoom: Technique = {
  name: 'Manifest Doom',
  icon: doomManifestIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'qiCondensation',
  effects: [
    {
      kind: 'buffSelf',
      buff: doomManifest,
      amount: { value: 1, stat: undefined },
    },
  ],
};

// 4. Curse of Frailty - Apply Doomed Frailty to enemy
export const curseOfFrailty: Technique = {
  name: 'Curse of Frailty',
  icon: doomedFrailtyIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'qiCondensation',
  effects: [
    {
      kind: 'buffTarget',
      buff: doomedFrailty,
      amount: { value: 1, stat: undefined },
    },
  ],
};

// 5. Unleash Omens - Direct damage scaling with accumulated omens
export const unleashOmens: Technique = {
  name: 'Unleash Omens',
  icon: unleashOmensIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'qiCondensation',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.2,
        stat: 'power',
        scaling: fulfilledOmen.name,
      },
    },
  ],
};

// === LIFEFORM ===

export const destinedHarbinger: LifeForm = {
  role: 'Destined Harbinger',
  species: 'Zhaobode',
  image,
  hitImage: { image: hitImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'qiCondensation',
  buffs: [harbingersSight],
  techniques: [echoOfFate, accelerateFate, manifestDoom, curseOfFrailty, unleashOmens],
  parentSpecies: fatewoven.species,
  unlockCost: [
    {
      essence: pulseEssence.name,
      amount: 18,
    },
    {
      essence: growthEssence.name,
      amount: 9,
    },
  ],
};
