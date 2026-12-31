import { enlightenmentVfx } from '../../../../vfx/techniques/enlightenment';
import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';
import { flag } from '../../../../../util/flag';

import image from '../../../../../assets/life/spectralApex.png';
import portrait from '../../../../../assets/life/spectralApexPortrait.png';
import maleImage from '../../../../../assets/life/spectralApex-t4-male.png';
import malePortrait from '../../../../../assets/life/spectralApex-t4-malePortrait.png';
import maleHitImage from '../../../../../assets/life/spectralApex-t4-male-hit.png';
import maleOffensiveImage from '../../../../../assets/life/spectralApex-t4-male-offensive.png';
import maleSupportImage from '../../../../../assets/life/spectralApex-t4-male-support.png';
import femaleImage from '../../../../../assets/life/spectralApex-t4-female.png';
import femalePortrait from '../../../../../assets/life/spectralApex-t4-femalePortrait.png';
import femaleHitImage from '../../../../../assets/life/spectralApex-t4-female-hit.png';
import femaleOffensiveImage from '../../../../../assets/life/spectralApex-t4-female-offensive.png';
import femaleSupportImage from '../../../../../assets/life/spectralApex-t4-female-support.png';
import hitImage from '../../../../../assets/life/spectralApex-hit.png';
import offensiveImage from '../../../../../assets/life/spectralApex-offensive.png';
import defensiveImage from '../../../../../assets/life/spectralApex-defensive.png';
import utilityImage from '../../../../../assets/life/spectralApex-utility.png';
import aggressiveImage from '../../../../../assets/life/spectralApex-aggressive.png';
import supportImage from '../../../../../assets/life/spectralApex-support.png';

// Import from tier 2
import {
  spectralStrike,
  spectralWard,
  spectralType,
  phantomScribe,
} from '../../tier2/enlightened/phantomScribe';

// Icons
import convergenceMarkIcon from '../../../../../assets/techniques/none/ApplyConvergenceMark.png';
import echoIntensityIcon from '../../../../../assets/techniques/scholar/EchoIntensity.png';
import convergenceWardIcon from '../../../../../assets/techniques/scholar/ConvergenceWard.png';
import apexFocusIcon from '../../../../../assets/techniques/scholar/ApexFocus.png';
import spectralAmplificationIcon from '../../../../../assets/techniques/scholar/SpectralAmplification.png';
import { growthEssence } from '../../../essence/growthEssence';
import { prideEssence } from '../../../essence/prideEssence';
import { devotionEssence } from '../../../essence/devotionEssence';

// ============================================================================
// SPECTRAL APEX - QUADRATIC SPECTRAL SPECIALIST
// The more Spectrals you invoke, the more devastating the effect becomes.
// Core passive deals damage that scales with Spectrals squared.
// Build up massive Spectral counts for one explosive invoke.
// ============================================================================

// Spectral Convergence - Core passive with quadratic damage on invoke
export const spectralConvergence: Buff = {
  vfx: [enlightenmentVfx],
  name: 'Spectral Convergence',
  icon: image,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When you invoke <name>Spectral Inscriptions</name>, deal {damage.amount} damage per <name>Spectral</name>. This effect triggers once per <name>Spectral</name> invoked.',
  triggeredBuffEffects: [
    {
      trigger: 'invokeInscriptions',
      effects: [
        {
          kind: 'damage',
          amount: {
            value: 0.05,
            stat: 'power',
            eqn: `original.${flag(spectralType)} * original.${flag(spectralType)}`,
          },
        },
      ],
    },
  ],
};

// Echo Intensity - Buff that increases Spectral spawn rate
export const echoIntensity: Buff = {
  name: 'Echo Intensity',
  icon: echoIntensityIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When you gain <name>Spectral Inscriptions</name>, gain <num>30%</num> more. At the end of each round lose a stack.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  buffAmplifierEffects: [
    {
      target: spectralStrike.name,
      modifier: { kind: 'multiply', value: 1.3 },
    },
    {
      target: spectralWard.name,
      modifier: { kind: 'multiply', value: 1.3 },
    },
  ],
};

// Apex Focus - Damage boost buff, only active when you have 5+ Spectrals
export const apexFocus: Buff = {
  name: 'Apex Focus',
  icon: apexFocusIcon,
  canStack: true,
  stacks: 1,
  stats: {
    damageBoost: {
      value: 30,
      stat: undefined,
      eqn: `${flag(spectralType)} >= 5`,
      // The custom tooltip already describes this stat and its threshold.
      tooltipCondition: '0',
    },
  },
  tooltip:
    'Deal <num>30%</num> more damage while you have at least <num>5</num> <name>Spectral Inscriptions</name>. At the end of each round lose a stack.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
};

// Convergence Ward - Barrier on invoke
export const convergenceWard: Buff = {
  name: 'Convergence Ward',
  icon: convergenceWardIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip: 'When you invoke, gain {barrier.amount} barrier. At the end of each round lose a stack.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'invokeInscriptions',
      effects: [
        {
          kind: 'barrier',
          amount: {
            value: 1.5,
            stat: 'power',
          },
        },
      ],
    },
  ],
};

// Convergence Mark - Enemy debuff
export const convergenceMark: Buff = {
  name: 'Convergence Mark',
  icon: convergenceMarkIcon,
  canStack: true,
  stacks: 1,
  stats: {
    weakness: {
      value: 15,
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
};

// === TECHNIQUES ===

// 1. Activate Apex Focus - Requires 5+ Spectrals, grants damage boost
export const activateApexFocus: Technique = {
  name: 'Activate Apex Focus',
  icon: apexFocusIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  requirements: [
    {
      buff: spectralStrike,
      amount: 5,
      mode: 'more',
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: apexFocus,
      amount: { value: 3, stat: undefined },
    },
  ],
};

// 2. Echo Intensification - Apply Echo Intensity buff
export const echoIntensification: Technique = {
  name: 'Echo Intensification',
  icon: echoIntensityIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: echoIntensity,
      amount: { value: 3, stat: undefined },
    },
  ],
};

// 3. Activate Convergence Ward - Grants barrier on invoke buff
export const activateConvergenceWard: Technique = {
  name: 'Activate Convergence Ward',
  icon: convergenceWardIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: convergenceWard,
      amount: { value: 3, stat: undefined },
    },
  ],
};

// 4. Spectral Amplification - Gain 30% more Spectrals
export const spectralAmplification: Technique = {
  name: 'Spectral Amplification',
  icon: spectralAmplificationIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  maxInstances: 1,
  requirements: [
    {
      buff: spectralStrike,
      amount: 3,
      mode: 'more',
    },
  ],
  tooltip: `Gain <name>Spectral Strike Inscriptions</name> equal to <num>30%</num> of your current <name>Spectral Inscriptions</name>.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: spectralStrike,
      amount: {
        value: 0.3,
        stat: undefined,
        eqn: flag(spectralType),
      },
    },
  ],
};

// 5. Apply Convergence Mark - Debuff enemy, requires 5+ Spectrals
export const applyConvergenceMark: Technique = {
  name: 'Apply Convergence Mark',
  icon: convergenceMarkIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  requirements: [
    {
      buff: spectralStrike,
      amount: 5,
      mode: 'more',
    },
  ],
  effects: [
    {
      kind: 'buffTarget',
      buff: convergenceMark,
      amount: { value: 3, stat: undefined },
    },
  ],
};

// === LIFEFORM ===

export const spectralApex: LifeForm = {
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
  role: 'Spectral Apex',
  species: 'Peakling',
  image,

  portrait,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'coreFormation',
  buffs: [spectralConvergence],
  techniques: [
    activateApexFocus,
    echoIntensification,
    activateConvergenceWard,
    spectralAmplification,
    applyConvergenceMark,
  ],
  parentSpecies: phantomScribe.species,
  unlockCost: [
    {
      essence: growthEssence.name,
      amount: 25,
    },
    {
      essence: prideEssence.name,
      amount: 20,
    },
    {
      essence: devotionEssence.name,
      amount: 18,
    },
  ],
};
