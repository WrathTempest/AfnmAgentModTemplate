import { refractionVfx } from '../../../../vfx/signatures/refraction';
import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';

import image from '../../../../../assets/life/infiniteReflections.png';
import portrait from '../../../../../assets/life/infiniteReflectionsPortrait.png';
import maleImage from '../../../../../assets/life/infiniteReflections-t4-male.png';
import malePortrait from '../../../../../assets/life/infiniteReflections-t4-malePortrait.png';
import maleHitImage from '../../../../../assets/life/infiniteReflections-t4-male-hit.png';
import maleOffensiveImage from '../../../../../assets/life/infiniteReflections-t4-male-offensive.png';
import maleSupportImage from '../../../../../assets/life/infiniteReflections-t4-male-support.png';
import femaleImage from '../../../../../assets/life/infiniteReflections-t4-female.png';
import femalePortrait from '../../../../../assets/life/infiniteReflections-t4-femalePortrait.png';
import femaleHitImage from '../../../../../assets/life/infiniteReflections-t4-female-hit.png';
import femaleOffensiveImage from '../../../../../assets/life/infiniteReflections-t4-female-offensive.png';
import femaleSupportImage from '../../../../../assets/life/infiniteReflections-t4-female-support.png';
import hitImage from '../../../../../assets/life/infiniteReflections-hit.png';
import offensiveImage from '../../../../../assets/life/infiniteReflections-offensive.png';
import defensiveImage from '../../../../../assets/life/infiniteReflections-defensive.png';
import utilityImage from '../../../../../assets/life/infiniteReflections-utility.png';
import aggressiveImage from '../../../../../assets/life/infiniteReflections-aggressive.png';
import supportImage from '../../../../../assets/life/infiniteReflections-support.png';

// Import base buffs from earlier tiers
import { mirrored, mirroredConsumedTrigger } from '../../tier1/illusionist';
import { crystallizedWisdom, mirrorSage } from '../../tier2/illusionist/mirrorSage';

// Placeholder icons
import prismaticAmplificationIcon from '../../../../../assets/techniques/illusion/PrismaticAmplification.png';
import focusedRefractionIcon from '../../../../../assets/techniques/illusion/FocusedRefraction.png';
import refractedBrillianceIcon from '../../../../../assets/techniques/illusion/RefractedBrilliance.png';
import echoingCascadeIcon from '../../../../../assets/techniques/illusion/EchoingCascade.png';
import infiniteReflectionIcon from '../../../../../assets/techniques/illusion/InfiniteReflection.png';
import { flag } from '../../../../../util/flag';
import { breathEssence } from '../../../essence/breathEssence';
import { prideEssence } from '../../../essence/prideEssence';

// ============================================================================
// INFINITE REFLECTIONS - RESOURCE ENGINE SPECIALIST
// High Wisdom passively generates Mirrored each round, creating a feedback
// loop: Wisdom -> Mirrored -> consume -> more Wisdom -> more Mirrored.
// Resonance stacks reward consuming Mirrored at high Wisdom.
// ============================================================================

// Refracted Light - Gained when consuming Mirrored
export const refractedLight: Buff = {
  name: 'Refracted Light',
  icon: image,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip: 'Consumed by Infinite Reflection techniques for bonus effects.',
};

// Trigger for Refracted Light generation
export const refractedLightGainedTrigger = 'refractedLightGained';

// Prismatic Amplification - Bonus Refracted Light on Mirrored consumption
export const prismaticAmplification: Buff = {
  name: 'Prismatic Amplification',
  icon: prismaticAmplificationIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When you consume <name>Mirrored</name>, lose a stack to gain <num>1</num> additional <name>Refracted Light</name>.',
  triggeredBuffEffects: [
    {
      trigger: mirroredConsumedTrigger,
      effects: [
        {
          kind: 'buffSelf',
          buff: refractedLight,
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

// Fractal Vision - Passive that generates Mirrored at round start based on Wisdom
export const fractalVision: Buff = {
  name: 'Fractal Vision',
  icon: image,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip:
    'At the start of the round, gain <num>1</num> stack of <name>Mirrored</name> per <num>5</num> <name>Crystallized Wisdom</name>.<br/><br/>When you consume <name>Mirrored</name>, gain <num>1</num> stack of <name>Refracted Light</name>.',
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: mirrored,
      amount: {
        value: 1,
        stat: undefined,
        eqn: `floor(${flag(crystallizedWisdom.name)} / 5)`,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: mirroredConsumedTrigger,
      effects: [
        {
          kind: 'buffSelf',
          buff: refractedLight,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
};

// === TECHNIQUES ===

// 1. Prismatic Gathering - Grants Prismatic Amplification for bonus Refracted Light
export const prismaticGathering: Technique = {
  name: 'Prismatic Gathering',
  icon: prismaticAmplificationIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: prismaticAmplification,
      amount: {
        value: 9,
        stat: undefined,
      },
    },
  ],
};

// 2. Focused Refraction - Damage that consumes Refracted Light for bonus
export const focusedRefraction: Technique = {
  vfx: [refractionVfx],
  name: 'Focused Refraction',
  icon: focusedRefractionIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  tooltip: `Deal {damage.amount} damage.
  <p />
  Consume all <name>Refracted Light</name> for <num>+15%</num> damage per stack.`,
  effects: [
    {
      // Base: 1.1 power, +15% per Refracted Light
      // At 6 Refracted Light: 1.1 * 1.9 = 2.09 power
      kind: 'damage',
      amount: {
        value: 1.1,
        stat: 'power',
        eqn: `1 + 0.15 * ${flag(refractedLight.name)}`,
      },
    },
    {
      kind: 'consumeSelf',
      buff: refractedLight,
      amount: {
        value: 1,
        stat: undefined,
        scaling: refractedLight.name,
      },
    },
  ],
};

// Refracted Brilliance Buff - Time-limited double Mirrored activation
const refractedBrillianceBuff: Buff = {
  name: 'Refracted Brilliance',
  icon: refractedBrillianceIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'Your <name>Mirrored</name> triggers an additional time per effect. At the end of each round lose a stack.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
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

// 3. Refracted Brilliance - Temporary double Mirrored activation
export const refractedBrilliance: Technique = {
  name: 'Refracted Brilliance',
  icon: refractedBrillianceIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: refractedBrillianceBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 4. Echoing Cascade - Convert Refracted Light to Mirrored
export const echoingCascade: Technique = {
  name: 'Echoing Cascade',
  icon: echoingCascadeIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  tooltip: `Convert all <name>Refracted Light</name> into <name>Mirrored</name>, gaining <num>1</num> <name>Mirrored</name> per <num>3</num> <name>Refracted Light</name>.`,
  effects: [
    {
      kind: 'convertSelf',
      source: refractedLight,
      target: mirrored,
      amount: {
        value: 1 / 3,
        stat: undefined,
        scaling: refractedLight.name,
      },
    },
  ],
};

// Infinite Reflection Buff - Passive barrier generation while you have Mirrored
const infiniteReflectionBuff: Buff = {
  name: 'Infinite Reflection',
  icon: infiniteReflectionIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'After each technique, if you have <name>Mirrored</name>, deal {damage.amount} damage and gain {barrier.amount} barrier. At the end of each round lose a stack.',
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
        value: 0.6,
        stat: 'power',
      },
    },
    {
      kind: 'barrier',
      condition: {
        kind: 'buff',
        buff: mirrored,
        count: 1,
        mode: 'more',
      },
      amount: {
        value: 0.6,
        stat: 'power',
      },
    },
  ],
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
};

// 5. Infinite Reflection - Opener that passively generates barrier while you have Mirrored
export const infiniteReflection: Technique = {
  name: 'Infinite Reflection',
  icon: infiniteReflectionIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: infiniteReflectionBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// === LIFEFORM ===

export const infiniteReflections: LifeForm = {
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
  role: 'Infinite Reflections',
  species: 'Jinfinit',
  image,

  portrait,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'coreFormation',
  buffs: [fractalVision],
  techniques: [
    prismaticGathering,
    focusedRefraction,
    refractedBrilliance,
    echoingCascade,
    infiniteReflection,
  ],
  parentSpecies: mirrorSage.species,
  unlockCost: [
    {
      essence: breathEssence.name,
      amount: 30,
    },
    {
      essence: prideEssence.name,
      amount: 18,
    },
  ],
};
