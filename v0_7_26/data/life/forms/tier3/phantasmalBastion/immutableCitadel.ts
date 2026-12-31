import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';

import image from '../../../../../assets/life/immutableCitadel.png';
import portrait from '../../../../../assets/life/immutableCitadelPortrait.png';
import maleImage from '../../../../../assets/life/immutableCitadel-t4-male.png';
import malePortrait from '../../../../../assets/life/immutableCitadel-t4-malePortrait.png';
import maleHitImage from '../../../../../assets/life/immutableCitadel-t4-male-hit.png';
import maleOffensiveImage from '../../../../../assets/life/immutableCitadel-t4-male-offensive.png';
import maleSupportImage from '../../../../../assets/life/immutableCitadel-t4-male-support.png';
import femaleImage from '../../../../../assets/life/immutableCitadel-t4-female.png';
import femalePortrait from '../../../../../assets/life/immutableCitadel-t4-femalePortrait.png';
import femaleHitImage from '../../../../../assets/life/immutableCitadel-t4-female-hit.png';
import femaleOffensiveImage from '../../../../../assets/life/immutableCitadel-t4-female-offensive.png';
import femaleSupportImage from '../../../../../assets/life/immutableCitadel-t4-female-support.png';
import hitImage from '../../../../../assets/life/immutableCitadel-hit.png';
import offensiveImage from '../../../../../assets/life/immutableCitadel-offensive.png';
import defensiveImage from '../../../../../assets/life/immutableCitadel-defensive.png';
import utilityImage from '../../../../../assets/life/immutableCitadel-utility.png';
import aggressiveImage from '../../../../../assets/life/immutableCitadel-aggressive.png';
import supportImage from '../../../../../assets/life/immutableCitadel-support.png';

// Import base buffs from earlier tiers
import {
  fortified,
  fortifiedGainedTrigger,
  phantasmalBastion,
} from '../../tier2/illusionist/phantasmalBastion';

// Placeholder icons
import fortifyingStanceIcon from '../../../../../assets/techniques/illusion/FortifyingStance.png';
import citadelStrikeIcon from '../../../../../assets/techniques/illusion/CitadelStrike.png';
import citadelsShieldIcon from '../../../../../assets/techniques/illusion/CitadelsShield.png';
import bastionLayerIcon from '../../../../../assets/techniques/illusion/BastionLayer.png';
import immutableDefenseIcon from '../../../../../assets/techniques/illusion/ImmutableDefense.png';
import { breathEssence } from '../../../essence/breathEssence';
import { scarEssence } from '../../../essence/scarEssence';

// ============================================================================
// IMMUTABLE CITADEL - MOMENTUM DEFENSE SPECIALIST
// At round start, if you have barrier, gain Citadel stacks. Each stack grants
// barrier mitigation and max barrier bonuses. Rewards maintaining barrier
// across rounds - the longer you stay defended, the harder you are to kill.
// ============================================================================

// Citadel - Stacking buff that grants defensive stats
export const citadel: Buff = {
  name: 'Citadel',
  icon: image,
  canStack: true,
  stacks: 1,
  stats: {
    barrierMitigation: {
      value: 2,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 50,
        stat: undefined,
      },
    },
    maxbarrier: {
      value: 0.02,
      stat: 'maxbarrier',
      scaling: 'stacks',
      max: {
        value: 0.5,
        stat: 'maxbarrier',
      },
    },
  },
};

// Momentum Aura - Passive that grants Citadel when you gain Fortified
export const momentumAura: Buff = {
  name: 'Momentum Aura',
  icon: image,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip: 'When you gain <name>Fortified</name>, also gain <num>1</num> <name>Citadel</name>.',
  triggeredBuffEffects: [
    {
      trigger: fortifiedGainedTrigger,
      effects: [
        {
          kind: 'buffSelf',
          buff: citadel,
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

// 1. Fortifying Stance - Barrier + Fortified
export const fortifyingStance: Technique = {
  name: 'Fortifying Stance',
  icon: fortifyingStanceIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1.0,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: fortified,
      amount: {
        value: 1,
        stat: undefined,
      },
      triggerKey: fortifiedGainedTrigger,
    },
  ],
};

// 2. Citadel Strike - Damage with conditional Fortified at threshold
export const citadelStrike: Technique = {
  name: 'Citadel Strike',
  icon: citadelStrikeIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  tooltip: `Deal {damage.amount} damage. If you have <num>5</num> or more <name>Citadel</name>, gain <num>1</num> <name>Fortified</name>.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.2,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: fortified,
      amount: {
        value: 1,
        stat: undefined,
      },
      triggerKey: fortifiedGainedTrigger,
      condition: {
        kind: 'buff',
        buff: citadel,
        count: 5,
        mode: 'more',
      },
    },
  ],
};

// Citadel's Shield Buff - Grants barrier based on Citadel stacks at round start
const citadelsShieldBuff: Buff = {
  name: "Citadel's Shield",
  icon: citadelsShieldIcon,
  canStack: true,
  stacks: 1,
  stats: {
    barrierBoost: {
      value: 1,
      stat: undefined,
      scaling: citadel.name,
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
  onRoundStartEffects: [],
};

// 3. Citadel's Shield - Technique that grants barrier scaling with Citadel
export const citadelsShield: Technique = {
  name: "Citadel's Shield",
  icon: citadelsShieldIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: citadelsShieldBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// Bastion Layer - Defensive layer that reduces damage by 25%
export const bastionLayer: Buff = {
  name: 'Bastion Layer',
  icon: bastionLayerIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip: 'When you take damage, consume a stack to reduce the damage by <num>25%</num>.',
  damageInterceptorEffects: [
    {
      damageModifier: {
        kind: 'reduce',
        percent: 25,
      },
      effects: [
        {
          kind: 'add',
          amount: {
            value: -1,
            stat: undefined,
          },
        },
      ],
    },
  ],
};

// 4. Raise Bastion - Build Bastion Layers
export const raiseBastion: Technique = {
  name: 'Raise Bastion',
  icon: bastionLayerIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: bastionLayer,
      amount: {
        value: 5,
        stat: undefined,
      },
    },
  ],
};

// Immutable Defense - Powerful defensive stance
export const immutableDefense: Buff = {
  name: 'Immutable Defense',
  icon: immutableDefenseIcon,
  canStack: true,
  stacks: 1,
  stats: {
    maxbarrier: {
      value: 0.5,
      stat: 'maxbarrier',
    },
    barrierMitigation: {
      value: 15,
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

// 5. Eternal Fortress - Finisher granting immutable defensive state
export const eternalFortress: Technique = {
  name: 'Eternal Fortress',
  icon: immutableDefenseIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  requirements: [
    {
      buff: citadel,
      amount: 5,
      mode: 'more',
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: immutableDefense,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// === LIFEFORM ===

export const immutableCitadel: LifeForm = {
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
  role: 'Immutable Citadel',
  species: 'Steadcheng',
  image,

  portrait,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'coreFormation',
  buffs: [momentumAura],
  techniques: [fortifyingStance, citadelStrike, citadelsShield, raiseBastion, eternalFortress],
  parentSpecies: phantasmalBastion.species,
  unlockCost: [
    {
      essence: breathEssence.name,
      amount: 30,
    },
    {
      essence: scarEssence.name,
      amount: 25,
    },
  ],
};
