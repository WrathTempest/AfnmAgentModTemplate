import { illusionVfx } from '../../../../vfx/techniques/illusion';
import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';

import image from '../../../../../assets/life/shatteringDreams.png';
import portrait from '../../../../../assets/life/shatteringDreamsPortrait.png';
import maleImage from '../../../../../assets/life/shatteringDreams-t4-male.png';
import malePortrait from '../../../../../assets/life/shatteringDreams-t4-malePortrait.png';
import maleHitImage from '../../../../../assets/life/shatteringDreams-t4-male-hit.png';
import maleOffensiveImage from '../../../../../assets/life/shatteringDreams-t4-male-offensive.png';
import maleSupportImage from '../../../../../assets/life/shatteringDreams-t4-male-support.png';
import femaleImage from '../../../../../assets/life/shatteringDreams-t4-female.png';
import femalePortrait from '../../../../../assets/life/shatteringDreams-t4-femalePortrait.png';
import femaleHitImage from '../../../../../assets/life/shatteringDreams-t4-female-hit.png';
import femaleOffensiveImage from '../../../../../assets/life/shatteringDreams-t4-female-offensive.png';
import femaleSupportImage from '../../../../../assets/life/shatteringDreams-t4-female-support.png';
import hitImage from '../../../../../assets/life/shatteringDreams-hit.png';
import offensiveImage from '../../../../../assets/life/shatteringDreams-offensive.png';
import defensiveImage from '../../../../../assets/life/shatteringDreams-defensive.png';
import utilityImage from '../../../../../assets/life/shatteringDreams-utility.png';
import aggressiveImage from '../../../../../assets/life/shatteringDreams-aggressive.png';
import supportImage from '../../../../../assets/life/shatteringDreams-support.png';

// Import base buffs from earlier tiers
import { dreamLayer, dreamLayerConsumedTrigger, dreambind } from '../../tier1/illusionist';

// Placeholder icons
import phantasmalAccumulationIcon from '../../../../../assets/techniques/illusion/PhantasmalAccumulation.png';
import echoingDreamsIcon from '../../../../../assets/techniques/illusion/EchoingDreams.png';
import dreamRebirthIcon from '../../../../../assets/techniques/illusion/DreamRebirth.png';
import bindingStrikeIcon from '../../../../../assets/techniques/illusion/BindingStrike.png';
import shatterTheBoundIcon from '../../../../../assets/techniques/illusion/ShattertheBound.png';
import { elationEssence } from '../../../essence/elationEssence';
import { phantasmalBastion } from '../../tier2/illusionist/phantasmalBastion';
import { breathEssence } from '../../../essence/breathEssence';
import { scarEssence } from '../../../essence/scarEssence';

// ============================================================================
// SHATTERING DREAMS - OFFENSIVE DREAM SPECIALIST
// When your dreams shatter, they explode. Dream layers no longer just defend -
// they retaliate. Each consumed layer deals damage back to the attacker,
// turning defense into offense.
// ============================================================================

// === BUFFS ===

// Dream Detonation - Passive that deals damage when dream layers are consumed
export const dreamDetonation: Buff = {
  vfx: [illusionVfx],
  name: 'Dream Detonation',
  icon: image,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When your <name>Dream Layers</name> are consumed, deal {damage.amount} damage to the attacker.',
  triggeredBuffEffects: [
    {
      trigger: dreamLayerConsumedTrigger,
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

// Echoing Dreams Buff - Makes dream layers trigger twice per damage
const echoingDreamsBuff: Buff = {
  name: 'Echoing Dreams',
  icon: echoingDreamsIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When your <name>Dream Layers</name> are consumed, deal an additional {damage.amount} damage and consume an extra layer. At the end of each round lose a stack.',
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
      trigger: dreamLayerConsumedTrigger,
      effects: [
        {
          kind: 'damage',
          amount: {
            value: 0.4,
            stat: 'power',
          },
        },
        {
          kind: 'consumeSelf',
          buff: dreamLayer,
          amount: {
            value: 1,
            stat: undefined,
          },
          triggerKey: dreamLayerConsumedTrigger,
        },
      ],
    },
  ],
};

// Dream Rebirth Buff - 50% chance to regain a dream layer when consumed
const dreamRebirthBuff: Buff = {
  name: 'Dream Rebirth',
  icon: dreamRebirthIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When your <name>Dream Layers</name> are consumed, <num>50%</num> chance to gain <num>1</num> back. At the end of each round lose a stack.',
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
      trigger: dreamLayerConsumedTrigger,
      effects: [
        {
          kind: 'buffSelf',
          buff: dreamLayer,
          amount: {
            value: 1,
            stat: undefined,
          },
          condition: {
            kind: 'chance',
            percentage: 50,
          },
        },
      ],
    },
  ],
};

// Phantasmal Accumulation Buff - Passively builds dream layers each round
const phantasmalAccumulationBuff: Buff = {
  name: 'Phantasmal Accumulation',
  icon: phantasmalAccumulationIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  onRoundEffects: [
    {
      kind: 'buffSelf',
      buff: dreamLayer,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  triggeredBuffEffects: [],
};

// === TECHNIQUES ===

// 1. Phantasmal Accumulation - Passively build dream layers over time
export const phantasmalAccumulation: Technique = {
  name: 'Phantasmal Accumulation',
  icon: phantasmalAccumulationIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: phantasmalAccumulationBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 2. Dream Rebirth - 50% chance to regain layers when consumed
export const dreamRebirth: Technique = {
  name: 'Dream Rebirth',
  icon: dreamRebirthIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: dreamRebirthBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 3. Echoing Dreams - Dream layers trigger twice
export const echoingDreams: Technique = {
  name: 'Echoing Dreams',
  icon: echoingDreamsIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: echoingDreamsBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 4. Binding Strike - Damage and apply Dreambind
export const bindingStrike: Technique = {
  name: 'Binding Strike',
  icon: bindingStrikeIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.3,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: dreambind,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 5. Shatter the Bound - Hits twice against Dreambound enemies so each hit
// triggers Dreambind, generating extra Dream Layers for the player.
export const shatterTheBound: Technique = {
  name: 'Shatter the Bound',
  icon: shatterTheBoundIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  tooltip: `Deal {[0].amount} damage. If the enemy has <name>Dreambind</name>, deal an additional hit of {[1].amount} damage.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.75,
        stat: 'power',
      },
      condition: {
        kind: 'condition',
        condition: `target.${dreambind.name} >= 1`,
      },
    },
  ],
};

// === LIFEFORM ===

export const shatteringDreams: LifeForm = {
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
  role: 'Shattering Dreams',
  species: 'Mengbrek',
  image,

  portrait,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'coreFormation',
  buffs: [dreamDetonation],
  techniques: [phantasmalAccumulation, dreamRebirth, echoingDreams, bindingStrike, shatterTheBound],
  parentSpecies: phantasmalBastion.species,
  unlockCost: [
    {
      essence: breathEssence.name,
      amount: 25,
    },
    {
      essence: scarEssence.name,
      amount: 20,
    },
    {
      essence: elationEssence.name,
      amount: 18,
    },
  ],
};
