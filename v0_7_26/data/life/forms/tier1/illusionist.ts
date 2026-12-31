import { illusionVfx } from '../../../vfx/techniques/illusion';
import { LifeForm } from '../../../../types/life';
import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';

import image from '../../../../assets/life/illusionist.png';
import hitImage from '../../../../assets/life/illusionist-hit.png';
import offensiveImage from '../../../../assets/life/illusionist-offensive.png';
import supportImage from '../../../../assets/life/illusionist-support.png';

import dreamLayerIcon from '../../../../assets/techniques/illusion/DreamLayer.png';
import mirroredIcon from '../../../../assets/techniques/illusion/Mirrored.png';
import weaveDreamsIcon from '../../../../assets/techniques/illusion/WeaveDreams.png';
import dreambindIcon from '../../../../assets/techniques/illusion/Dreambind.png';
import lucidStrikeIcon from '../../../../assets/techniques/illusion/LucidStrike.png';
import conjureReflectionIcon from '../../../../assets/techniques/illusion/ConjureReflection.png';
import shatteredDreamsIcon from '../../../../assets/techniques/illusion/ShatteredDreams.png';
import { breathEssence } from '../../essence/breathEssence';

// Trigger key for Mirrored consumption
export const mirroredConsumedTrigger = 'mirroredConsumed';

// Trigger key for Dream Layer consumption by damage interception
export const dreamLayerConsumedTrigger = 'dreamLayerConsumed';

// Dream Layer - Core defensive buff with damage interception
export const dreamLayer: Buff = {
  vfx: [illusionVfx],
  name: 'Dream Layer',
  icon: dreamLayerIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip: 'When you take damage, consume a stack to reduce the damage by <num>30%</num>.',
  damageInterceptorEffects: [
    {
      damageModifier: {
        kind: 'reduce',
        percent: 30,
      },
      effects: [
        {
          kind: 'add',
          amount: {
            value: -1,
            stat: undefined,
          },
        },
        {
          kind: 'trigger',
          triggerKey: dreamLayerConsumedTrigger,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  combatImage: {
    position: 'shield',
    image: dreamLayerIcon,
  },
};

// Mirrored - Resource buff that enhances all damage/barrier/heal
export const mirrored: Buff = {
  vfxModifier: { kind: 'echo' },
  vfx: [illusionVfx],
  name: 'Mirrored',
  icon: mirroredIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When you deal <name>damage</name>, gain <name>barrier</name>, or <name>heal</name>, consume a stack to increase it by <num>50%</num>.',
  techniqueAmplifierEffects: [
    {
      amplifier: {
        stat: undefined,
        value: 1.5,
      },
      appliesTo: ['damage', 'barrier', 'heal'],
      effects: [
        {
          kind: 'add',
          amount: {
            value: -1,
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
  combatImage: {
    position: 'arc',
    image: mirroredIcon,
  },
};

// Dreambind - Debuff applied to enemy that generates Dream Layers when damaged
// Each stack is consumed to give opponent a dream layer when you take damage
export const dreambind: Buff = {
  name: 'Dreambind',
  icon: dreambindIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When you take health damage, consume a stack to inflict <num>1</num> <name>Dream Layer</name>.',
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'add',
          amount: {
            value: -1,
            stat: undefined,
          },
        },
        {
          kind: 'buffTarget',
          buff: dreamLayer,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
};

// 1. Weave Dreams - Defensive builder
export const weaveDreams: Technique = {
  name: 'Weave Dreams',
  icon: weaveDreamsIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'meridianOpening',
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
      buff: dreamLayer,
      amount: {
        value: 5,
        stat: undefined,
      },
    },
  ],
};

// 2. Lucid Strike - Damage + Mirrored if enemy has Dreambind
export const lucidStrike: Technique = {
  name: 'Lucid Strike',
  icon: lucidStrikeIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'meridianOpening',
  tooltip: `Deal {damage.amount} damage. If the enemy has <name>Dreambind</name>, gain <num>1</num> <name>Mirrored</name>.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: mirrored,
      amount: {
        value: 1,
        stat: undefined,
      },
      condition: {
        kind: 'condition',
        condition: `target.${dreambind.name} >= 1`,
      },
    },
  ],
};

// 3. Conjure Reflection - Pure Mirrored builder
export const conjureReflection: Technique = {
  name: 'Conjure Reflection',
  icon: conjureReflectionIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'meridianOpening',
  tooltip: `Gain <num>3</num> <name>Mirrored</name>.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: mirrored,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 4. Bind Dreams - Apply debuff that generates Dream Layers when you damage them
export const bindDreams: Technique = {
  name: 'Bind Dreams',
  icon: dreambindIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'meridianOpening',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.8,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: dreambind,
      amount: {
        value: 5,
        stat: undefined,
      },
    },
  ],
};

// 5. Shattered Dreams - High damage attack
export const shatteredDreams: Technique = {
  name: 'Shattered Dreams',
  icon: shatteredDreamsIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'meridianOpening',
  tooltip: 'Deal {damage.amount} damage, doubled if you have <name>Mirrored</name>.',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2,
        stat: 'power',
        eqn: `${mirrored.name} >= 1 ? 2 : 1`,
      },
    },
  ],
};

export const illusionist: LifeForm = {
  worldAffinity: { aspectId: 'illusion', school: 'illusion' },
  role: 'Illusionist',
  species: 'Dreamhuan',
  image,
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  supportImage: { image: supportImage },
  realm: 'meridianOpening',
  buffs: [],
  techniques: [weaveDreams, lucidStrike, conjureReflection, bindDreams, shatteredDreams],
  unlockCost: [
    {
      essence: breathEssence.name,
      amount: 9,
    },
  ],
};
