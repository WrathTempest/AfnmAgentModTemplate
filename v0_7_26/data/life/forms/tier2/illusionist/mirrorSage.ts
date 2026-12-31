import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';
import { flag } from '../../../../../util/flag';

import image from '../../../../../assets/life/mirrorSage.png';
import hitImage from '../../../../../assets/life/mirrorSage-hit.png';
import aggressiveImage from '../../../../../assets/life/mirrorSage-aggressive.png';
import supportImage from '../../../../../assets/life/mirrorSage-support.png';

// Import base Illusionist buffs
import {
  dreamLayer,
  illusionist,
  mirrored,
  mirroredConsumedTrigger,
} from '../../tier1/illusionist';

// Placeholder icons
import crystalFormIcon from '../../../../../assets/techniques/illusion/CrystalForm.png';
import mirrorMasteryIcon from '../../../../../assets/techniques/illusion/MirrorMastery.png';
import phantasmalEchoIcon from '../../../../../assets/techniques/illusion/PhantasmalEcho.png';
import mirroredDepthsIcon from '../../../../../assets/techniques/illusion/MirroredDepths.png';
import consumingRadianceIcon from '../../../../../assets/techniques/illusion/ConsumingRadiance.png';
import { breathEssence } from '../../../essence/breathEssence';

// ============================================================================
// MIRROR SAGE - MIRRORED SPECIALIST
// Crystallized Wisdom is a permanent power buff gained when Mirrored is consumed.
// Techniques revolve around generating, amplifying, and consuming Mirrored in
// interesting ways, creating multiple viable playstyles.
// ============================================================================

// Crystallized Wisdom - Permanent power scaling from Mirrored consumption
export const crystallizedWisdom: Buff = {
  name: 'Crystallized Wisdom',
  icon: image,
  canStack: true,
  stacks: 1,
  stats: {
    power: {
      value: 0.02,
      stat: 'power',
      scaling: 'stacks',
      max: {
        value: 2,
        stat: 'power',
      },
    },
  },
};

// Sage Insight - Passive that grants Crystallized Wisdom when Mirrored is consumed
export const sageInsight: Buff = {
  name: 'Sage Insight',
  icon: image,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When <name>Mirrored</name> is consumed, gain <num>1</num> <name>Crystallized Wisdom</name>.',
  triggeredBuffEffects: [
    {
      trigger: mirroredConsumedTrigger,
      effects: [
        {
          kind: 'buffSelf',
          buff: crystallizedWisdom,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
};

// Mirror Mastery Buff - Enhances Mirrored amplification
const mirrorMasteryBuff: Buff = {
  name: 'Mirror Mastery',
  icon: mirrorMasteryIcon,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip: 'Your <name>Mirrored</name> triggers an additional time per effect.',
  techniqueAmplifierEffects: [
    {
      trigger: {
        kind: 'buff',
        buff: mirrored,
        count: 1,
        mode: 'more',
      },
      amplifier: {
        stat: undefined,
        value: 1.5,
      },
      appliesTo: ['damage', 'barrier', 'heal'],
      effects: [
        {
          kind: 'consumeSelf',
          buff: mirrored,
          amount: {
            value: 1,
            stat: undefined,
          },
          triggerKey: mirroredConsumedTrigger,
        },
      ],
    },
  ],
};

// Phantasmal Echo Buff - Converts Mirrored consumption to Dream Layers (lasts 3 rounds)
const phantasmalEchoBuff: Buff = {
  name: 'Phantasmal Echo',
  icon: phantasmalEchoIcon,
  canStack: true,
  stacks: 3,
  stats: undefined,
  tooltip:
    'Each time <name>Mirrored</name> is consumed, consume a stack of <name>Phantasmal Echo</name> to gain <num>1</num> <name>Dream Layer</name>.',
  triggeredBuffEffects: [
    {
      trigger: mirroredConsumedTrigger,
      effects: [
        {
          kind: 'add',
          amount: {
            value: -1,
            stat: undefined,
          },
        },
        {
          kind: 'buffSelf',
          buff: dreamLayer,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
};

// Consuming Radiance Buff - Passive Mirrored consumption for damage
const consumingRadianceBuff: Buff = {
  name: 'Consuming Radiance',
  icon: consumingRadianceIcon,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip:
    'After each technique, if you have <name>Mirrored</name>, deal {damage.amount} damage. Removed at end of round.',
  afterTechniqueEffects: [
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: mirrored,
        count: 1,
        mode: 'more',
      },
      amount: {
        value: 0.8,
        stat: 'power',
      },
    },
  ],
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
};

// === TECHNIQUES ===

// 1. Crystal Form - Mirrored generator with defensive component
export const crystalForm: Technique = {
  name: 'Crystal Form',
  icon: crystalFormIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'qiCondensation',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.8,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: mirrored,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

// 2. Mirror Mastery - Toggle that enhances Mirrored at cost
export const mirrorMastery: Technique = {
  name: 'Mirror Mastery',
  icon: mirrorMasteryIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'qiCondensation',
  tooltip: `Gain <name>Mirror Mastery</name>. Use this technique again to remove.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: mirrorMasteryBuff,
      condition: {
        kind: 'condition',
        condition: `original_${flag(mirrorMasteryBuff.name)} == 0`,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'consumeSelf',
      buff: mirrorMasteryBuff,
      condition: {
        kind: 'condition',
        condition: `original_${flag(mirrorMasteryBuff.name)} == 1`,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// 3. Phantasmal Echo - Multi-turn buff that converts Mirrored consumption to Dream Layers
export const phantasmalEcho: Technique = {
  name: 'Phantasmal Echo',
  icon: phantasmalEchoIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'qiCondensation',
  effects: [
    {
      kind: 'buffSelf',
      buff: phantasmalEchoBuff,
      amount: {
        value: 6,
        stat: undefined,
      },
    },
  ],
};

// 4. Mirrored Depths - Double your Mirrored stacks (max +9)
export const mirroredDepths: Technique = {
  name: 'Mirrored Depths',
  icon: mirroredDepthsIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'qiCondensation',
  tooltip: `Double your <name>Mirrored</name> stacks. Maximum gain of <num>9</num>.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: mirrored,
      amount: {
        value: 1,
        stat: undefined,
        scaling: mirrored.name,
        max: {
          value: 9,
          stat: undefined,
        },
      },
    },
  ],
};

// 5. Consuming Radiance - Opener that passively consumes Mirrored for damage
export const consumingRadiance: Technique = {
  name: 'Consuming Radiance',
  icon: consumingRadianceIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'qiCondensation',
  stanceRestriction: 'opener',
  effects: [
    {
      kind: 'buffSelf',
      buff: consumingRadianceBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// === LIFEFORM ===

export const mirrorSage: LifeForm = {
  role: 'Mirror Sage',
  species: 'Jingwis',
  image,
  hitImage: { image: hitImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'qiCondensation',
  buffs: [sageInsight],
  techniques: [crystalForm, mirrorMastery, phantasmalEcho, mirroredDepths, consumingRadiance],
  parentSpecies: illusionist.species,
  unlockCost: [
    {
      essence: breathEssence.name,
      amount: 22,
    },
  ],
};
