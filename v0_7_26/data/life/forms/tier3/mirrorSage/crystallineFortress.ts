import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';
import { flag } from '../../../../../util/flag';

import image from '../../../../../assets/life/crystallineFortress.png';
import portrait from '../../../../../assets/life/crystallineFortressPortrait.png';
import maleImage from '../../../../../assets/life/crystallineFortress-t4-male.png';
import malePortrait from '../../../../../assets/life/crystallineFortress-t4-malePortrait.png';
import maleHitImage from '../../../../../assets/life/crystallineFortress-t4-male-hit.png';
import maleOffensiveImage from '../../../../../assets/life/crystallineFortress-t4-male-offensive.png';
import maleSupportImage from '../../../../../assets/life/crystallineFortress-t4-male-support.png';
import femaleImage from '../../../../../assets/life/crystallineFortress-t4-female.png';
import femalePortrait from '../../../../../assets/life/crystallineFortress-t4-femalePortrait.png';
import femaleHitImage from '../../../../../assets/life/crystallineFortress-t4-female-hit.png';
import femaleOffensiveImage from '../../../../../assets/life/crystallineFortress-t4-female-offensive.png';
import femaleSupportImage from '../../../../../assets/life/crystallineFortress-t4-female-support.png';
import hitImage from '../../../../../assets/life/crystallineFortress-hit.png';
import offensiveImage from '../../../../../assets/life/crystallineFortress-offensive.png';
import defensiveImage from '../../../../../assets/life/crystallineFortress-defensive.png';
import utilityImage from '../../../../../assets/life/crystallineFortress-utility.png';
import aggressiveImage from '../../../../../assets/life/crystallineFortress-aggressive.png';
import supportImage from '../../../../../assets/life/crystallineFortress-support.png';

// Import base buffs from earlier tiersblindfold
import { dreamLayer, mirrored, mirroredConsumedTrigger } from '../../tier1/illusionist';
import { crystallizedWisdom, mirrorSage } from '../../tier2/illusionist/mirrorSage';

// Placeholder icons
import crystallineLayeringIcon from '../../../../../assets/techniques/illusion/CrystallineLayering.png';
import shimmeringShellIcon from '../../../../../assets/techniques/illusion/ShimmeringShell.png';

import blindingDistortionIcon from '../../../../../assets/techniques/illusion/BlindingDistortion.png';

import reflectiveBarrierIcon from '../../../../../assets/techniques/illusion/ReflectiveBarrier.png';

import crystallineRebirthIcon from '../../../../../assets/techniques/illusion/CrystallineRebirth.png';
import { breathEssence } from '../../../essence/breathEssence';
import { marrowEssence } from '../../../essence/marrowEssence';

// ============================================================================
// CRYSTALLINE FORTRESS - DEFENSIVE JUGGERNAUT SPECIALIST
// Wisdom provides defensive scaling. Dream Layers become more effective,
// taking hits generates resources, and the sage becomes unkillable while
// still dealing solid damage through reflected pain.
// ============================================================================

// Crystalline Armor - Core defensive buff combining
export const crystallineArmor: Buff = {
  name: 'Crystalline Armor',
  icon: image,
  canStack: false,
  stacks: 1,
  stats: {
    protection: {
      value: 2,
      stat: undefined,
      scaling: crystallizedWisdom.name,
      max: {
        value: 200,
        stat: undefined,
      },
    },
  },
  triggeredBuffEffects: [],
};

// === TECHNIQUES ===

// 1. Crystalline Layering - Dream Layers scale with Wisdom
export const crystallineLayering: Technique = {
  name: 'Crystalline Layering',
  icon: crystallineLayeringIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  tooltip: `Gain <num>1</num> <name>Dream Layer</name> for each <num>5</num> <name>Crystallized Wisdom</name>.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: dreamLayer,
      amount: {
        value: 1,
        stat: undefined,
        eqn: `floor(${flag(crystallizedWisdom.name)} / 5)`,
      },
    },
  ],
};

export const blindingDistortion: Technique = {
  name: 'Blinding Distortion',
  icon: blindingDistortionIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Blinding Distortion',
        icon: blindingDistortionIcon,
        canStack: true,
        stats: undefined,
        tooltip:
          'When you take damage, consume a stack of <name>Mirrored</name> to reduce the damage by <num>50%</num>.',
        damageInterceptorEffects: [
          {
            damageModifier: {
              kind: 'reduce',
              percent: 50,
            },
            effects: [
              {
                kind: 'consumeSelf',
                buff: mirrored,
                amount: {
                  value: 1,
                  stat: undefined,
                },
              },
              {
                kind: 'trigger',
                triggerKey: mirroredConsumedTrigger,
                amount: {
                  value: 1,
                  stat: undefined,
                },
              },
            ],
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

export const shimmeringShell: Technique = {
  name: 'Shimmering Shell',
  icon: shimmeringShellIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Shimmering Shell',
        icon: shimmeringShellIcon,
        canStack: true,
        stats: {
          barrierMitigation: {
            value: 0.5,
            stat: undefined,
            scaling: crystallizedWisdom.name,
            max: {
              value: 50,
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
        stacks: 1,
      },
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 4. Reflective Barrier - Wisdom-scaling barrier
export const reflectiveBarrier: Technique = {
  name: 'Reflective Barrier',
  icon: reflectiveBarrierIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  tooltip: `Gain {barrier.amount} barrier, increased by <num>5%</num> per <name>Crystallized Wisdom</name>.`,
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1,
        stat: 'power',
        eqn: `1 + 0.05 * ${flag(crystallizedWisdom.name)}`,
      },
    },
  ],
};

// Crystalline Rebirth Buff - Emergency heal when taking damage at low HP
export const crystallineRebirthBuff: Buff = {
  name: 'Crystalline Rebirth',
  icon: crystallineRebirthIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When you take damage while below <num>30%</num> HP, consume a stack to gain {heal.amount} health.',
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'add',
          condition: {
            kind: 'hp',
            percentage: 30,
            mode: 'less',
          },
          amount: { value: -1, stat: undefined },
        },
        {
          kind: 'heal',
          condition: {
            kind: 'hp',
            percentage: 30,
            mode: 'less',
          },
          amount: {
            value: 3.0,
            stat: 'power',
          },
        },
      ],
    },
  ],
};

export const crystallineRebirth: Technique = {
  name: 'Crystalline Rebirth',
  icon: crystallineRebirthIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'coreFormation',
  costs: [],
  effects: [
    {
      kind: 'buffSelf',
      buff: crystallineRebirthBuff,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

// === LIFEFORM ===

export const crystallineFortress: LifeForm = {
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
  role: 'Crystalline Fortress',
  species: 'Jingwal',
  image,

  portrait,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'coreFormation',
  buffs: [crystallineArmor],
  techniques: [
    crystallineLayering,
    blindingDistortion,
    shimmeringShell,
    reflectiveBarrier,
    crystallineRebirth,
  ],
  parentSpecies: mirrorSage.species,
  unlockCost: [
    {
      essence: breathEssence.name,
      amount: 30,
    },
    {
      essence: marrowEssence.name,
      amount: 18,
    },
  ],
};
