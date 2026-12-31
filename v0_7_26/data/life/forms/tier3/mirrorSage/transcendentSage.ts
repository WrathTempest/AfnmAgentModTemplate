import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';

import image from '../../../../../assets/life/transcendentSage.png';
import portrait from '../../../../../assets/life/transcendentSagePortrait.png';
import maleImage from '../../../../../assets/life/transcendentSage-t4-male.png';
import malePortrait from '../../../../../assets/life/transcendentSage-t4-malePortrait.png';
import maleHitImage from '../../../../../assets/life/transcendentSage-t4-male-hit.png';
import maleOffensiveImage from '../../../../../assets/life/transcendentSage-t4-male-offensive.png';
import maleSupportImage from '../../../../../assets/life/transcendentSage-t4-male-support.png';
import femaleImage from '../../../../../assets/life/transcendentSage-t4-female.png';
import femalePortrait from '../../../../../assets/life/transcendentSage-t4-femalePortrait.png';
import femaleHitImage from '../../../../../assets/life/transcendentSage-t4-female-hit.png';
import femaleOffensiveImage from '../../../../../assets/life/transcendentSage-t4-female-offensive.png';
import femaleSupportImage from '../../../../../assets/life/transcendentSage-t4-female-support.png';
import hitImage from '../../../../../assets/life/transcendentSage-hit.png';
import offensiveImage from '../../../../../assets/life/transcendentSage-offensive.png';
import defensiveImage from '../../../../../assets/life/transcendentSage-defensive.png';
import utilityImage from '../../../../../assets/life/transcendentSage-utility.png';
import aggressiveImage from '../../../../../assets/life/transcendentSage-aggressive.png';
import supportImage from '../../../../../assets/life/transcendentSage-support.png';

// Import base buffs from earlier tiers
import { mirrored } from '../../tier1/illusionist';
import { crystallizedWisdom, mirrorSage } from '../../tier2/illusionist/mirrorSage';

// Placeholder icons
import crystalSightIcon from '../../../../../assets/techniques/illusion/CrystalSight.png'; // TODO: replace with custom CrystalSight icon

import reflectedTranscendenceIcon from '../../../../../assets/techniques/illusion/ReflectedTranscendence.png'; // TODO: replace with custom ReflectedTranscendence icon

import wisdomOfAgesIcon from '../../../../../assets/techniques/illusion/WisdomofAges.png'; // TODO: replace with custom WisdomOfAges icon

import searingTruthIcon from '../../../../../assets/techniques/illusion/SearingTruth.png'; // TODO: replace with custom SearingTruth icon

import sagesLongevityIcon from '../../../../../assets/techniques/illusion/SagesLongevity.png'; // TODO: replace with custom SagesLongevity icon
import { breathEssence } from '../../../essence/breathEssence';

// ============================================================================
// TRANSCENDENT SAGE - THRESHOLD STATE SPECIALIST
// At 20+ Crystallized Wisdom, the sage enters Transcendence - a powerful state
// with passive bonuses.
// ============================================================================

// Transcendence - Active at 20+ Wisdom with powerful bonuses
export const transcendence: Buff = {
  name: 'Transcendence',
  icon: image,
  canStack: false,
  stacks: 1,
  stats: {
    power: {
      value: 0.02,
      stat: 'power',
      scaling: crystallizedWisdom.name,
      max: {
        value: 2,
        stat: 'power',
      },
    },
  },
  onRoundStartEffects: [],
};

// Transcendent Potential - Applier that grants Transcendence at 20+ Wisdom.
// Listens for the createBuff trigger that fires whenever Crystallized Wisdom
// is created or stacked on the source. The effect checks the 20-stack
// threshold after the gain lands, so the source receives Transcendence the
// instant the threshold is met regardless of which path delivered the Wisdom
// (techniques, pills, items, item triggers, buff amplifiers, the Wisdom of
// Ages before-technique effect, etc.). Transcendence's canStack: false makes
// the re-fires a cheap no-op once it is present, so back-to-back gains
// across a single round are safe.
export const transcendentPotential: Buff = {
  name: 'Transcendent Potential',
  icon: image,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip:
    'If you have at least <num>20</num> <name>Crystallized Wisdom</name>, gain <name>Transcendence</name>.',
  triggeredBuffEffects: [
    {
      trigger: 'createBuff.' + crystallizedWisdom.name,
      effects: [
        {
          kind: 'buffSelf',
          condition: {
            kind: 'buff',
            buff: crystallizedWisdom,
            count: 20,
            mode: 'more',
          },
          buff: transcendence,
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
export const crystalSight: Technique = {
  name: 'Crystal Sight',
  icon: crystalSightIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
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
      buff: crystallizedWisdom,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const reflectedTranscendence: Technique = {
  name: 'Reflected Transcendence',
  icon: reflectedTranscendenceIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  requirements: [
    {
      buff: transcendence,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: mirrored,
      amount: {
        value: 6,
        stat: undefined,
      },
    },
  ],
};

export const wisdomOfAges: Technique = {
  name: 'Wisdom of Ages',
  icon: wisdomOfAgesIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Wisdom of Ages',
        icon: wisdomOfAgesIcon,
        canStack: true,
        stats: undefined,
        beforeTechniqueEffects: [
          {
            kind: 'buffSelf',
            buff: crystallizedWisdom,
            amount: {
              value: 1,
              stat: undefined,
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
        stacks: 1,
      },
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

export const searingTruth: Technique = {
  name: 'Searing Truth',
  icon: searingTruthIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  requirements: [
    {
      buff: transcendence,
      amount: 1,
    },
  ],
  tooltip: 'Deal {damage.amount} damage. If you have <name>Mirrored</name>, double it.',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 3.5,
        stat: 'power',
        eqn: `${mirrored.name} >= 1 ? 2 : 1`,
      },
    },
  ],
};

export const sagesLongevity: Technique = {
  name: "Sage's Longevity",
  icon: sagesLongevityIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  requirements: [
    {
      buff: transcendence,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 4,
        stat: 'power',
      },
    },
  ],
};

// === LIFEFORM ===

export const transcendentSage: LifeForm = {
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
  role: 'Transcendent Sage',
  species: 'Sagchao',
  image,

  portrait,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'coreFormation',
  buffs: [transcendentPotential],
  techniques: [crystalSight, reflectedTranscendence, wisdomOfAges, searingTruth, sagesLongevity],
  parentSpecies: mirrorSage.species,
  unlockCost: [
    {
      essence: breathEssence.name,
      amount: 40,
    },
  ],
};
