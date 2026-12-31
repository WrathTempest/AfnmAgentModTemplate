import { illusionVfx } from '../../../../vfx/techniques/illusion';
import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';
import { flag } from '../../../../../util/flag';

import image from '../../../../../assets/life/wrathbornAvenger.png';
import portrait from '../../../../../assets/life/wrathbornAvengerPortrait.png';
import maleImage from '../../../../../assets/life/wrathbornAvenger-t4-male.png';
import malePortrait from '../../../../../assets/life/wrathbornAvenger-t4-malePortrait.png';
import maleHitImage from '../../../../../assets/life/wrathbornAvenger-t4-male-hit.png';
import maleOffensiveImage from '../../../../../assets/life/wrathbornAvenger-t4-male-offensive.png';
import maleSupportImage from '../../../../../assets/life/wrathbornAvenger-t4-male-support.png';
import femaleImage from '../../../../../assets/life/wrathbornAvenger-t4-female.png';
import femalePortrait from '../../../../../assets/life/wrathbornAvenger-t4-femalePortrait.png';
import femaleHitImage from '../../../../../assets/life/wrathbornAvenger-t4-female-hit.png';
import femaleOffensiveImage from '../../../../../assets/life/wrathbornAvenger-t4-female-offensive.png';
import femaleSupportImage from '../../../../../assets/life/wrathbornAvenger-t4-female-support.png';
import hitImage from '../../../../../assets/life/wrathbornAvenger-hit.png';
import offensiveImage from '../../../../../assets/life/wrathbornAvenger-offensive.png';
import defensiveImage from '../../../../../assets/life/wrathbornAvenger-defensive.png';
import utilityImage from '../../../../../assets/life/wrathbornAvenger-utility.png';
import aggressiveImage from '../../../../../assets/life/wrathbornAvenger-aggressive.png';
import supportImage from '../../../../../assets/life/wrathbornAvenger-support.png';

// Import base buffs from earlier tiers
import {
  nightmareLayer,
  nightmareLayerGainedTrigger,
  nightmareLayerTriggeredTrigger,
  nightmareWeaver,
} from '../../tier2/illusionist/nightmareWeaver';

// Placeholder icons
import wrathBuilderIcon from '../../../../../assets/techniques/illusion/WrathBuilder.png';
import nightmareProliferationIcon from '../../../../../assets/techniques/illusion/NightmareProliferation.png';
import vengeSurgeIcon from '../../../../../assets/techniques/illusion/EchoingNightmare.png';
import wrathIcon from '../../../../../assets/techniques/illusion/Wrath.png'; // TODO: replace with custom Wrath icon
import vengefulResilienceIcon from '../../../../../assets/techniques/illusion/VengefulResilience.png'; // TODO: replace with custom VengefulResilience icon
import wrathfulStrikeIcon from '../../../../../assets/techniques/illusion/WrathfulStrike.png'; // TODO: replace with custom WrathfulStrike icon
import { prideEssence } from '../../../essence/prideEssence';
import { sorrowEssence } from '../../../essence/sorrowEssence';
import { breathEssence } from '../../../essence/breathEssence';

// ============================================================================
// WRATHBORN AVENGER - COUNTER-FUELED BURST SPECIALIST
// Capitalizes on nightmare layer triggers to deal bonus retribution damage.
// The more layers consumed, the more devastating the counter-attacks become.
// Gameplay: Build layers → take hits → trigger retribution → burst with accumulated wrath
// ============================================================================

// === BUFFS ===

// Retribution Aura - Passive that deals bonus damage when nightmare layers trigger
export const retributionAura: Buff = {
  vfx: [illusionVfx],
  name: 'Retribution Aura',
  icon: image,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When your <name>Nightmare Layers</name> trigger, deal an additional {damage.amount} damage to the attacker.',
  triggeredBuffEffects: [
    {
      trigger: nightmareLayerTriggeredTrigger,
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

// Wrath Stack - Accumulated fury that increases damage
const wrathStack: Buff = {
  name: 'Wrath',
  icon: wrathIcon,
  canStack: true,
  stacks: 1,
  stats: {
    power: {
      value: 0.05,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'multiply',
      amount: {
        value: -0.5,
        stat: undefined,
      },
    },
  ],
};

// Wrath Builder Aura - Passive that gains wrath when nightmare layers trigger
const wrathBuilderAura: Buff = {
  name: 'Wrath Builder',
  icon: wrathBuilderIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When your <name>Nightmare Layers</name> trigger, gain <num>1</num> <name>Wrath</name>. At the end of each round lose a stack.',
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
      trigger: nightmareLayerTriggeredTrigger,
      effects: [
        {
          kind: 'buffSelf',
          buff: wrathStack,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
};

// Echoing Nightmare - Makes nightmare layers trigger twice
const echoingNightmareBuff: Buff = {
  name: 'Echoing Nightmare',
  icon: vengeSurgeIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'Your <name>Nightmare Layers</name> trigger twice per damage. At the end of each round lose a stack.',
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
      trigger: nightmareLayerTriggeredTrigger,
      effects: [
        {
          kind: 'damage',
          triggerKey: nightmareLayerTriggeredTrigger,
          amount: {
            value: 0.7,
            stat: 'power',
          },
        },
      ],
    },
  ],
};

// === TECHNIQUES ===

// 1. Nightmare Proliferation - Doubles nightmare layers up to 9
export const nightmareProliferation: Technique = {
  name: 'Nightmare Proliferation',
  icon: nightmareProliferationIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  tooltip: `Double your <name>Nightmare Layers</name>. Maximum gain of <num>9</num>.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: nightmareLayer,
      amount: {
        value: 1,
        stat: undefined,
        scaling: nightmareLayer.name,
        max: {
          value: 9,
          stat: undefined,
        },
      },
      triggerKey: nightmareLayerGainedTrigger,
    },
  ],
};

// 2. Fuel the Wrath - Grants Wrath Builder for 3 rounds
export const fuelTheWrath: Technique = {
  name: 'Fuel the Wrath',
  icon: wrathBuilderIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: wrathBuilderAura,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 3. Echoing Nightmare - Makes nightmare layers trigger twice for 3 rounds
export const echoingNightmare: Technique = {
  name: 'Echoing Nightmare',
  icon: vengeSurgeIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: echoingNightmareBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 4. Vengeful Resilience - Barrier scaling with HP lost
export const vengefulResilience: Technique = {
  name: 'Vengeful Resilience',
  icon: vengefulResilienceIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  tooltip: `Gain {barrier.amount} barrier and {buffSelf.amount} of {buffSelf.buff} for each <num>10%</num> health missing.`,
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.8,
        stat: 'power',
        eqn: `floor((1 - hp / maxhp) * 10)`,
      },
    },
    {
      kind: 'buffSelf',
      buff: nightmareLayer,
      amount: {
        value: 1,
        stat: undefined,
        eqn: `floor((1 - hp / maxhp) * 10)`,
      },
    },
  ],
};

// 5. Wrathful Strike - Damage scaling with Wrath
export const wrathfulStrike: Technique = {
  name: 'Wrathful Strike',
  icon: wrathfulStrikeIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  tooltip: `Deal {damage.amount} damage, increased by <num>25%</num> per <name>Wrath</name>.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
        eqn: `1 + ${flag(wrathStack.name)} * 0.25`,
      },
    },
  ],
};

// === LIFEFORM ===

export const wrathbornAvenger: LifeForm = {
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
  role: 'Wrathborn Avenger',
  species: 'Nurath',
  image,

  portrait,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'coreFormation',
  buffs: [retributionAura],
  techniques: [
    nightmareProliferation,
    fuelTheWrath,
    echoingNightmare,
    vengefulResilience,
    wrathfulStrike,
  ],
  parentSpecies: nightmareWeaver.species,
  unlockCost: [
    {
      essence: breathEssence.name,
      amount: 25,
    },
    {
      essence: sorrowEssence.name,
      amount: 20,
    },
    {
      essence: prideEssence.name,
      amount: 18,
    },
  ],
};
