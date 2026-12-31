import { enlightenmentVfx } from '../../../../vfx/techniques/enlightenment';
import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';

import image from '../../../../../assets/life/wardingArraymaster.png';
import portrait from '../../../../../assets/life/wardingArraymasterPortrait.png';
import maleImage from '../../../../../assets/life/wardingArraymaster-t4-male.png';
import malePortrait from '../../../../../assets/life/wardingArraymaster-t4-malePortrait.png';
import maleHitImage from '../../../../../assets/life/wardingArraymaster-t4-male-hit.png';
import maleOffensiveImage from '../../../../../assets/life/wardingArraymaster-t4-male-offensive.png';
import maleSupportImage from '../../../../../assets/life/wardingArraymaster-t4-male-support.png';
import femaleImage from '../../../../../assets/life/wardingArraymaster-t4-female.png';
import femalePortrait from '../../../../../assets/life/wardingArraymaster-t4-femalePortrait.png';
import femaleHitImage from '../../../../../assets/life/wardingArraymaster-t4-female-hit.png';
import femaleOffensiveImage from '../../../../../assets/life/wardingArraymaster-t4-female-offensive.png';
import femaleSupportImage from '../../../../../assets/life/wardingArraymaster-t4-female-support.png';
import hitImage from '../../../../../assets/life/wardingArraymaster-hit.png';
import offensiveImage from '../../../../../assets/life/wardingArraymaster-offensive.png';
import defensiveImage from '../../../../../assets/life/wardingArraymaster-defensive.png';
import utilityImage from '../../../../../assets/life/wardingArraymaster-utility.png';
import aggressiveImage from '../../../../../assets/life/wardingArraymaster-aggressive.png';
import supportImage from '../../../../../assets/life/wardingArraymaster-support.png';

// Import from tier 1 and tier 2
import { strikeInscription, wardInscription } from '../../tier1/enlightened';
import { arrayArchitect, jadeArray } from '../../tier2/enlightened/arrayArchitect';

// Placeholder icons
import resonantWardingIcon from '../../../../../assets/techniques/scholar/ResonantWarding.png';
import wardingResonanceIcon from '../../../../../assets/techniques/scholar/WardingResonance.png'; // TODO: replace with custom WardingResonance icon
import mendInscriptionIcon from '../../../../../assets/techniques/scholar/InscribeMend.png';
import fortifyInscriptionIcon from '../../../../../assets/techniques/scholar/FortifyInscription.png';
import arrayFortificationIcon from '../../../../../assets/techniques/scholar/ArrayFortification.png'; // TODO: replace with custom ArrayFortification icon
import barrierAmplificationIcon from '../../../../../assets/techniques/scholar/BarrierAmplification.png'; // TODO: replace with custom FortifyingArray/BarrierAmplification icon
import defensiveConversionIcon from '../../../../../assets/techniques/scholar/DefensiveConversion.png';
import { growthEssence } from '../../../essence/growthEssence';
import { marrowEssence } from '../../../essence/marrowEssence';

// ============================================================================
// WARDING ARRAYMASTER - DEFENSIVE ARRAY SPECIALIST
// Focuses on Ward inscriptions and wide inscription variety.
// Ward Inscriptions deal damage equal to barrier when invoked.
// Invoking grants stacking DR via Warding Resonance.
// ============================================================================

// === BUFFS ===

// Warding Resonance - Stacking DR from invoking
export const wardingResonance: Buff = {
  name: 'Warding Resonance',
  icon: wardingResonanceIcon,
  canStack: true,
  stacks: 1,
  stats: {
    dr: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 30,
        stat: undefined,
      },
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
};

// Fortified - Buff granted by Fortify Inscription
export const fortified: Buff = {
  name: 'Array Fortification',
  icon: arrayFortificationIcon,
  canStack: true,
  stacks: 1,
  stats: {
    maxhp: {
      value: 0.05,
      stat: 'maxhp',
      scaling: 'stacks',
    },
    maxbarrier: {
      value: 0.05,
      stat: 'maxbarrier',
      scaling: 'stacks',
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
};

// Barrier Boost buff from Fortifying Array technique
export const barrierAmplification: Buff = {
  name: 'Barrier Amplification',
  icon: barrierAmplificationIcon,
  canStack: true,
  stacks: 1,
  stats: {
    barrierBoost: {
      value: 30,
      stat: undefined,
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
};

// === INSCRIPTIONS ===

// Mend Inscription - Heals on invoke
export const mendInscription: Buff = {
  vfx: [enlightenmentVfx],
  name: 'Mend Inscription',
  icon: mendInscriptionIcon,
  canStack: true,
  buffType: 'Inscription',
  stacks: 1,
  stats: undefined,
  tooltip: 'When invoked, removed to heal for {heal.amount} per stack.',
  triggeredBuffEffects: [
    {
      trigger: 'invokeInscriptions',
      effects: [
        {
          kind: 'heal',
          amount: {
            value: 1.5,
            stat: 'power',
            scaling: 'stacks',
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
    image: mendInscriptionIcon,
  },
};

// Fortify Inscription - Grants Fortified buff on invoke
export const fortifyInscription: Buff = {
  vfx: [enlightenmentVfx],
  name: 'Fortify Inscription',
  icon: fortifyInscriptionIcon,
  canStack: true,
  buffType: 'Inscription',
  stacks: 1,
  stats: undefined,
  tooltip:
    'When invoked, removed to gain <num>1</num> stack of <name>Array Fortification</name> per stack.',
  triggeredBuffEffects: [
    {
      trigger: 'invokeInscriptions',
      effects: [
        {
          kind: 'buffSelf',
          buff: fortified,
          amount: {
            value: 1,
            stat: undefined,
            scaling: 'stacks',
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
    image: fortifyInscriptionIcon,
  },
};

// === PASSIVES ===

// Warding Mastery - Deal damage based on Ward Inscriptions when invoking
export const wardingMastery: Buff = {
  vfx: [enlightenmentVfx],
  name: 'Warding Mastery',
  icon: image,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip: 'When you invoke, deal {damage.amount} damage per <name>Ward Inscription</name>.',
  triggeredBuffEffects: [
    {
      trigger: 'invokeInscriptions',
      effects: [
        // Deal damage equal to ward inscription barrier (1.5 * power * ward stacks)
        {
          kind: 'damage',
          amount: {
            value: 1.5,
            stat: 'power',
            scaling: wardInscription.name,
          },
        },
      ],
    },
  ],
};

// Resonant Warding - Gain Warding Resonance stacks on invoke
export const resonantWarding: Buff = {
  name: 'Resonant Warding',
  icon: resonantWardingIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When you invoke, gain <num>3</num> stacks of <name>Warding Resonance</name>. At the end of each round lose a stack.',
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
      trigger: 'invokeInscriptions',
      effects: [
        {
          kind: 'buffSelf',
          buff: wardingResonance,
          amount: {
            value: 3,
            stat: undefined,
          },
        },
      ],
    },
  ],
};

// === TECHNIQUES ===

// 1. Inscribe Mend - Create Mend Inscription
export const inscribeMend: Technique = {
  name: 'Inscribe Mend',
  icon: mendInscriptionIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  tooltip: `Heal for {heal.amount} and create <num>1</num> <name>Mend Inscription</name>.`,
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.5,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: mendInscription,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// 2. Inscribe Fortify - Create Fortify Inscription
export const inscribeFortify: Technique = {
  name: 'Inscribe Fortify',
  icon: fortifyInscriptionIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  tooltip: `Gain {barrier.amount} barrier and create <num>1</num> <name>Fortify Inscription</name>.`,
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.5,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: fortifyInscription,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// 3. Defensive Conversion - Convert Strike to defensive inscriptions
export const defensiveConversion: Technique = {
  name: 'Defensive Conversion',
  icon: defensiveConversionIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  costs: [
    {
      buff: strikeInscription,
      amount: 2,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: wardInscription,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: mendInscription,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: fortifyInscription,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// 4. Fortifying Array - Gain Barrier Boost buff
export const fortifyingArray: Technique = {
  name: 'Fortifying Array',
  icon: barrierAmplificationIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  requirements: [
    {
      buff: jadeArray,
      amount: 1,
      mode: 'more',
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: barrierAmplification,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 5. Activate Resonant Warding - Gain Resonant Warding buff
//   Note: the name must stay unique within the global technique map. The
//   Tangled Fate (tier3/fatespinner) defines its own Omen technique called
//   'Activate Resonance', and the map's reduce-by-name would otherwise let
//   whichever spreads last in `data/techniques/techniques.ts` clobber the
//   other. Renaming this Scholar technique to match its buff name keeps the
//   Warding Arraymaster's stance rendering the correct icon and type.
export const activateResonantWarding: Technique = {
  name: 'Activate Resonant Warding',
  icon: resonantWardingIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  requirements: [
    {
      buff: jadeArray,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: resonantWarding,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

// === LIFEFORM ===

export const wardingArraymaster: LifeForm = {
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
  role: 'Warding Arraymaster',
  species: 'Zhenward',
  image,

  portrait,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'coreFormation',
  buffs: [wardingMastery],
  techniques: [
    inscribeMend,
    inscribeFortify,
    defensiveConversion,
    fortifyingArray,
    activateResonantWarding,
  ],
  parentSpecies: arrayArchitect.species,
  unlockCost: [
    {
      essence: growthEssence.name,
      amount: 30,
    },
    {
      essence: marrowEssence.name,
      amount: 18,
    },
  ],
};
