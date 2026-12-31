import devotionIcon from '../../../assets/techniques/devotion/Devotion.png';

import selflessOfferingIcon from '../../../assets/techniques/devotion/SelflessOffering.png';

import martyrsEmbraceIcon from '../../../assets/techniques/devotion/MartyrsEmbrace.png';

import protectiveLoveIcon from '../../../assets/techniques/devotion/ProtectiveLove.png';

import devotedShieldIcon from '../../../assets/techniques/devotion/DevotedShield.png';

import sacredPowerIcon from '../../../assets/techniques/devotion/SacredPower.png';

import icon from '../../../assets/item/life_essence/DevotionEssence.png';

import { Buff } from '../../../types/buff';
import { LifeEssenceItem } from '../../../types/item';
import { Technique } from '../../../types/technique';
import { tr } from '../../../util/translation';

// Core resource - each act of sacrifice adds a stack, amplifying future healing and barrier
export const devotion: Buff = {
  name: 'Devotion',
  displayName: tr('Devotion', {}, 'buff'),
  icon: devotionIcon,
  canStack: true,
  stacks: 1,
  stats: {
    healingBoost: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
    },
    barrierBoost: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
    },
  },
};

// === TIER 1 TECHNIQUES ===

// Sacrifice health to heal allies
export const selflessOffering: Technique = {
  name: 'Selfless Offering',
  icon: selflessOfferingIcon,
  type: 'none',
  noneType: 'Devotion',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'damageSelf',
      amount: { value: 0.1, stat: 'maxhp' },
      damageType: 'true',
    },
    {
      kind: 'heal',
      amount: { value: 1.5, stat: 'power' },
      targeting: 'party',
    },
    {
      kind: 'buffSelf',
      buff: devotion,
      amount: { value: 1, stat: undefined },
    },
  ],
};

// Sacrifice health to barrier allies
export const protectiveLove: Buff = {
  name: 'Protective Love',
  icon: protectiveLoveIcon,
  type: 'none',
  noneType: 'Devotion',
  canStack: false,
  stacks: 1,
  stats: {},
  tooltip: 'Each time you take damage to your health, give your allies {barrier.amount} barrier.',
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'barrier',
          amount: {
            value: 0.3,
            stat: 'power',
          },
          targeting: 'party',
        },
      ],
    },
  ],
};

// === TIER 2 TECHNIQUES ===

// Barrier that scales with devotion
export const devotedShield: Technique = {
  name: 'Devoted Shield',
  icon: devotedShieldIcon,
  type: 'none',
  noneType: 'Devotion',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'damageSelf',
      amount: { value: 0.1, stat: 'maxhp' },
      damageType: 'true',
    },
    {
      kind: 'barrier',
      amount: {
        value: 1,
        stat: 'power',
        customScaling: {
          multiplier: 0.3,
          scaling: devotion.name,
        },
      },
      targeting: 'all',
    },
    {
      kind: 'buffSelf',
      buff: devotion,
      amount: { value: 1, stat: undefined },
    },
  ],
};

// === TIER 3 BUFFS ===

// Mastery passive - power scales with Devotion (love turned outward becomes strength)
export const sacredPower: Buff = {
  name: 'Sacred Power',
  icon: sacredPowerIcon,
  canStack: false,
  stacks: 1,
  stats: {
    power: {
      value: 0.05,
      stat: 'power',
      scaling: devotion.name,
    },
  },
};

// === TIER 4 BUFFS ===

// Apex passive - devotion overflows as a constant trickle of healing for allies
export const martyrsEmbrace: Buff = {
  name: "Martyr's Embrace",
  icon: martyrsEmbraceIcon,
  canStack: false,
  stacks: 1,
  stats: undefined,
  afterTechniqueEffects: [
    {
      kind: 'heal',
      amount: {
        value: 0.05,
        stat: 'power',
        customScaling: {
          multiplier: 0.2,
          scaling: devotion.name,
        },
      },
      targeting: 'party',
    },
  ],
};

// Devotion Essence Item Definition
export const devotionEssence: LifeEssenceItem = {
  kind: 'life_essence',
  name: 'Devotion Essence',
  description: 'The love that consumes everything.',
  icon: icon,
  color: '#ff83ee',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  thresholds: [
    {
      level: 1,
      buffs: [protectiveLove],
      techniques: [selflessOffering],
    },
    {
      level: 2,
      buffs: [],
      techniques: [devotedShield],
    },
    {
      level: 3,
      buffs: [sacredPower],
      techniques: [],
    },
    {
      level: 4,
      buffs: [martyrsEmbrace],
      techniques: [],
    },
  ],
};
