import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';
import { flag } from '../../../../../util/flag';

import image from '../../../../../assets/life/astralCalligrapher.png';
import portrait from '../../../../../assets/life/astralCalligrapherPortrait.png';
import maleImage from '../../../../../assets/life/astralCalligrapher-t4-male.png';
import malePortrait from '../../../../../assets/life/astralCalligrapher-t4-malePortrait.png';
import maleHitImage from '../../../../../assets/life/astralCalligrapher-t4-male-hit.png';
import maleOffensiveImage from '../../../../../assets/life/astralCalligrapher-t4-male-offensive.png';
import maleSupportImage from '../../../../../assets/life/astralCalligrapher-t4-male-support.png';
import femaleImage from '../../../../../assets/life/astralCalligrapher-t4-female.png';
import femalePortrait from '../../../../../assets/life/astralCalligrapher-t4-femalePortrait.png';
import femaleHitImage from '../../../../../assets/life/astralCalligrapher-t4-female-hit.png';
import femaleOffensiveImage from '../../../../../assets/life/astralCalligrapher-t4-female-offensive.png';
import femaleSupportImage from '../../../../../assets/life/astralCalligrapher-t4-female-support.png';
import hitImage from '../../../../../assets/life/astralCalligrapher-hit.png';
import offensiveImage from '../../../../../assets/life/astralCalligrapher-offensive.png';
import defensiveImage from '../../../../../assets/life/astralCalligrapher-defensive.png';
import utilityImage from '../../../../../assets/life/astralCalligrapher-utility.png';
import aggressiveImage from '../../../../../assets/life/astralCalligrapher-aggressive.png';
import supportImage from '../../../../../assets/life/astralCalligrapher-support.png';

// Import from tier 1 and tier 2
import { strikeInscription, wardInscription } from '../../tier1/enlightened';
import { phantomScribe, spectralType } from '../../tier2/enlightened/phantomScribe';

// Icons
import celestialStrikeIcon from '../../../../../assets/techniques/scholar/CelestialStrike.png';
import celestialWardIcon from '../../../../../assets/techniques/scholar/CelestialWard.png';
import astralInscriptionIcon from '../../../../../assets/techniques/scholar/AstralInscription.png';
import inscribedPowerIcon from '../../../../../assets/techniques/scholar/InscribedPower.png';
import celestialEmpowermentIcon from '../../../../../assets/techniques/scholar/CelestialEmpowerment.png';
import { growthEssence } from '../../../essence/growthEssence';
import { prideEssence } from '../../../essence/prideEssence';

// ============================================================================
// ASTRAL CALLIGRAPHER - CELESTIAL ACCUMULATION SPECIALIST
// Converts Spectral consumption into Celestial Charge - a permanent resource.
// Spend charges for powerful burst effects. The more Spectrals you burn through,
// the more cosmic power you accumulate.
// ============================================================================

// Celestial Charge - Accumulated from invoking Spectrals
export const celestialCharge: Buff = {
  name: 'Celestial Charge',
  icon: image,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip: 'Accumulated cosmic energy from invoked <name>Spectral Inscriptions</name>.',
};

// Celestial Accumulation - Passive that gains charges on invoke
export const celestialAccumulation: Buff = {
  name: 'Celestial Accumulation',
  icon: image,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When you invoke, gain <name>Celestial Charge</name> equal to <name>Spectral Inscriptions</name> invoked.',
  triggeredBuffEffects: [
    {
      trigger: 'invokeInscriptions',
      effects: [
        {
          kind: 'buffSelf',
          buff: celestialCharge,
          amount: {
            value: 1,
            stat: undefined,
            eqn: `original.${flag(spectralType)}`,
          },
        },
      ],
    },
  ],
};

// === TECHNIQUES ===

// 1. Celestial Strike - Spend charges for damage
export const celestialStrike: Technique = {
  vfxPriority: 'featured',
  name: 'Celestial Strike',
  icon: celestialStrikeIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  costs: [
    {
      buff: celestialCharge,
      amount: 3,
    },
  ],
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 4.0,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: strikeInscription,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// 2. Celestial Ward - Spend charges for barrier
export const celestialWard: Technique = {
  vfxPriority: 'featured',
  name: 'Celestial Ward',
  icon: celestialWardIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  costs: [
    {
      buff: celestialCharge,
      amount: 3,
    },
  ],
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 3.5,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: wardInscription,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// 3. Astral Inscription - Spend charges to fuel more echoes
export const astralInscription: Technique = {
  name: 'Astral Inscription',
  icon: astralInscriptionIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  costs: [
    {
      buff: celestialCharge,
      amount: 2,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: strikeInscription,
      amount: { value: 2, stat: undefined },
    },
  ],
};

// Inscribed Power - Amplifies Strike Inscription creation
export const inscribedPower: Buff = {
  name: 'Inscribed Power',
  icon: inscribedPowerIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When you create <name>Strike Inscriptions</name>, create <num>1</num> extra. At the end of each round lose a stack.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  buffAmplifierEffects: [
    {
      target: strikeInscription.name,
      modifier: { kind: 'add', value: 1 },
    },
  ],
};

// 4. Activate Inscribed Power
export const activateInscribedPower: Technique = {
  vfxPriority: 'featured',
  name: 'Activate Inscribed Power',
  icon: inscribedPowerIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  costs: [
    {
      buff: celestialCharge,
      amount: 5,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: inscribedPower,
      amount: { value: 3, stat: undefined },
    },
  ],
};

// Celestial Empowerment - Amplifies damage
export const celestialEmpowerment: Buff = {
  name: 'Celestial Empowerment',
  icon: celestialEmpowermentIcon,
  canStack: true,
  stacks: 1,
  stats: {
    damageBoost: {
      value: 30,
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

// 5. Activate Celestial Empowerment
export const activateCelestialEmpowerment: Technique = {
  vfxPriority: 'featured',
  name: 'Activate Celestial Empowerment',
  icon: celestialEmpowermentIcon,
  type: 'none',
  noneType: 'Scholar',
  realm: 'coreFormation',
  costs: [
    {
      buff: celestialCharge,
      amount: 4,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: celestialEmpowerment,
      amount: { value: 3, stat: undefined },
    },
  ],
};

// === LIFEFORM ===

export const astralCalligrapher: LifeForm = {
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
  role: 'Astral Calligrapher',
  species: 'Starwen',
  image,

  portrait,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'coreFormation',
  buffs: [celestialAccumulation],
  techniques: [
    celestialStrike,
    celestialWard,
    astralInscription,
    activateInscribedPower,
    activateCelestialEmpowerment,
  ],
  parentSpecies: phantomScribe.species,
  unlockCost: [
    {
      essence: growthEssence.name,
      amount: 30,
    },
    {
      essence: prideEssence.name,
      amount: 25,
    },
  ],
};
