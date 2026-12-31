import { illusionVfx } from '../../../../vfx/techniques/illusion';
import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';

import image from '../../../../../assets/life/nightmareWeaver.png';
import hitImage from '../../../../../assets/life/nightmareWeaver-hit.png';
import aggressiveImage from '../../../../../assets/life/nightmareWeaver-aggressive.png';
import supportImage from '../../../../../assets/life/nightmareWeaver-support.png';

// Placeholder icons
import nightmareLayerIcon from '../../../../../assets/techniques/illusion/NightmareLayer.png';
import terrorIcon from '../../../../../assets/techniques/illusion/Terror.png';
import weaveNightmareIcon from '../../../../../assets/techniques/illusion/WeaveNightmare.png';
import escalatingNightmareIcon from '../../../../../assets/techniques/illusion/EscalatingNightmare.png';
import spreadingDreadIcon from '../../../../../assets/techniques/illusion/SpreadingDread.png';
import nightmareResilienceIcon from '../../../../../assets/techniques/illusion/NightmareResilience.png';
import horrorIcon from '../../../../../assets/techniques/illusion/Horror.png';
import { illusionist, mirrored } from '../../tier1/illusionist';
import { flag } from '../../../../../util/flag';
import { breathEssence } from '../../../essence/breathEssence';
import { sorrowEssence } from '../../../essence/sorrowEssence';

// ============================================================================
// NIGHTMARE WEAVER - OFFENSIVE LAYER SPECIALIST
// Nightmare Layers are offensive mirrors to Dream Layers - instead of reducing
// damage, they deal damage back to the attacker when consumed.
// The Terror debuff amplifies damage taken, stacking as nightmares accumulate.
// Gameplay loop: Build layers → spread Terror → harvest layers for burst →
// capitalize on Terror stacks with Waking Nightmare.
// ============================================================================

// Trigger key for Nightmare Layer gains
export const nightmareLayerGainedTrigger = 'nightmareLayerGained';
// Trigger key for when Nightmare Layers trigger (intercept damage)
export const nightmareLayerTriggeredTrigger = 'nightmareLayerTriggered';
export const nightmareBuffType = 'Nightmare';

// Nightmare Layer - Offensive interceptor that damages attackers
export const nightmareLayer: Buff = {
  vfx: [illusionVfx],
  name: 'Nightmare Layer',
  icon: nightmareLayerIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When you take damage, deal {damage.amount} damage to the attacker and consume a stack. The first stack of <name>Mirrored</name> consumed by this is restored.',
  damageInterceptorEffects: [
    {
      // No damage reduction - purely offensive
      damageModifier: {
        kind: 'reduce',
        percent: 0,
      },
      effects: [
        {
          kind: 'buffSelf',
          condition: {
            kind: 'buff',
            buff: mirrored,
            mode: 'more',
            count: 1,
          },
          buff: mirrored,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
        {
          kind: 'damage',
          triggerKey: nightmareLayerTriggeredTrigger,
          amount: {
            value: 0.7,
            stat: 'power',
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
    },
  ],
  combatImage: {
    position: 'guardian',
    image: nightmareLayerIcon,
  },
};

// Terror - Debuff that increases damage taken per stack
export const terror: Buff = {
  name: 'Terror',
  icon: terrorIcon,
  canStack: true,
  buffType: nightmareBuffType,
  stacks: 1,
  stats: {
    vulnerability: {
      value: 2,
      stat: undefined,
      scaling: 'stacks',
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
};

// Horror - Debuff that applies additional weakness scaling on Terror
export const horror: Buff = {
  name: 'Horror',
  icon: horrorIcon,
  canStack: true,
  buffType: nightmareBuffType,
  stacks: 1,
  stats: {
    weakness: {
      value: 2,
      stat: undefined,
      scaling: terror.name,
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
};

// Nightmare Aura - Passive that applies Terror when gaining Nightmare Layers
export const nightmareAura: Buff = {
  name: 'Nightmare Aura',
  icon: image,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When you gain <name>Nightmare Layers</name>, inflict <num>1</num> <name>Terror</name> to the enemy.',
  triggeredBuffEffects: [
    {
      trigger: nightmareLayerGainedTrigger,
      effects: [
        {
          kind: 'buffTarget',
          buff: terror,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
};

// === BUFFS FOR TECHNIQUES ===

// Escalating Nightmare - Permanent scaling buff that requires layer maintenance
const escalatingNightmareBuff: Buff = {
  name: 'Escalating Nightmare',
  icon: escalatingNightmareIcon,
  canStack: true,
  stacks: 1,
  maxStacks: 5,
  stats: {
    power: {
      value: 0.05,
      stat: 'power',
      scaling: 'stacks',
      max: {
        value: 0.25,
        stat: 'power',
      },
    },
  },
  tooltip:
    'At the end of each round, gain a stack if you have <name>Nightmare Layers</name>. Removed if you have no layers.',
  onRoundEffects: [
    // Gain a stack if you have nightmare layers
    {
      kind: 'add',
      condition: {
        kind: 'condition',
        condition: `${flag(nightmareLayer.name)} >= 1`,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    // Lose all stacks if no nightmare layers
    {
      kind: 'negate',
      condition: {
        kind: 'condition',
        condition: `${flag(nightmareLayer.name)} < 1`,
      },
    },
  ],
};

// === TECHNIQUES ===

// 1. Weave Nightmare - THE layer builder (triggers Nightmare Aura for Terror)
export const weaveNightmare: Technique = {
  name: 'Weave Nightmare',
  icon: weaveNightmareIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'qiCondensation',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1.2,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: nightmareLayer,
      amount: {
        value: 3,
        stat: undefined,
      },
      triggerKey: nightmareLayerGainedTrigger,
    },
  ],
};

// 2. Escalating Nightmare - Opener that rewards maintaining layers over time
export const escalatingNightmare: Technique = {
  name: 'Escalating Nightmare',
  icon: escalatingNightmareIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'qiCondensation',
  effects: [
    {
      kind: 'buffSelf',
      buff: escalatingNightmareBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// 3. Spreading Dread - Damage + Terror application
export const spreadingDread: Technique = {
  name: 'Spreading Dread',
  icon: spreadingDreadIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'qiCondensation',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: terror,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// Nightmare Resilience Buff - Heals when you take damage
const nightmareResilienceBuff: Buff = {
  name: 'Nightmare Resilience',
  icon: nightmareResilienceIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When you take damage, if you have <name>Nightmare Layers</name> heal for {heal.amount}. The first stack of <name>Mirrored</name> consumed by this is restored.<br/><br/>At the end of the round lose a stack. ',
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
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'buffSelf',
          condition: {
            kind: 'condition',
            condition: `${flag(nightmareLayer.name)} >= 1 && ${flag(mirrored.name)} >= 1`,
          },
          buff: mirrored,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
        {
          kind: 'heal',
          condition: {
            kind: 'condition',
            condition: `${flag(nightmareLayer.name)} >= 1`,
          },
          amount: {
            value: 0.3,
            stat: 'power',
          },
        },
      ],
    },
  ],
};

// 4. Nightmare Resilience - Sustain through getting hit
export const nightmareResilience: Technique = {
  name: 'Nightmare Resilience',
  icon: nightmareResilienceIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'qiCondensation',
  effects: [
    {
      kind: 'buffSelf',
      buff: nightmareResilienceBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// 5. Terror payoff: scaling damage + Horror debuff
export const unveilHorror: Technique = {
  name: 'Unveil Horror',
  icon: horrorIcon,
  type: 'none',
  noneType: 'Illusion',
  realm: 'qiCondensation',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: horror,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// === LIFEFORM ===

export const nightmareWeaver: LifeForm = {
  role: 'Nightmare Weaver',
  species: 'Weavyan',
  image,
  hitImage: { image: hitImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'qiCondensation',
  buffs: [nightmareAura],
  techniques: [
    weaveNightmare,
    escalatingNightmare,
    spreadingDread,
    nightmareResilience,
    unveilHorror,
  ],
  parentSpecies: illusionist.species,
  unlockCost: [
    {
      essence: breathEssence.name,
      amount: 18,
    },
    {
      essence: sorrowEssence.name,
      amount: 9,
    },
  ],
};
