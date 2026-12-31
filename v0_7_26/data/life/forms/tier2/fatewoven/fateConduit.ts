import { fateVfx } from '../../../../vfx/techniques/fate';
import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';

import { fatewoven, prophecyTrigger, prophecyType } from '../../tier1/fatewoven';

import image from '../../../../../assets/life/fateConduit.png';
import hitImage from '../../../../../assets/life/fateConduit-hit.png';
import aggressiveImage from '../../../../../assets/life/fateConduit-aggressive.png';
import supportImage from '../../../../../assets/life/fateConduit-support.png';

// Icons
import markOfFleetingIcon from '../../../../../assets/techniques/omen/MarkofFleeting.png';
import doomFloodIcon from '../../../../../assets/techniques/omen/DoomFlood.png';
import resonatingFlowIcon from '../../../../../assets/techniques/omen/ResonatingFlow.png';
import doomSurgeIcon from '../../../../../assets/techniques/omen/DoomSurge.png'; // TODO: replace with custom DoomSurge icon
import doomSiphonIcon from '../../../../../assets/techniques/omen/DoomSiphon.png';
import conduitGuardIcon from '../../../../../assets/techniques/omen/ConduitGuard.png';
import { pulseEssence } from '../../../essence/pulseEssence';

// ============================================================================
// FATE CONDUIT - CORE MECHANIC: PROPHECY FLOODING
// Apply MANY short-lived prophecies with easier trigger conditions.
// Mark of Fleeting: 1 round duration, 8% HP threshold (vs 15% for Mark of Pain).
// Lower damage per mark, but flood the target with quantity.
// Skill expression: Deal enough damage to pop multiple marks at once.
// ============================================================================

// Mark of Fleeting - Easier to trigger prophecy meant to be stacked
// Lower threshold than Mark of Pain (8% vs 15%), lower damage (1.0 vs 2.5), shorter duration (1 vs 2)
export const markOfFleeting: Buff = {
  vfx: [fateVfx],
  name: 'Mark of Fleeting',
  icon: markOfFleetingIcon,
  canStack: true,
  buffType: prophecyType,
  stacks: 1, // Only lasts 1 round
  allowMultipleInstances: true,
  initialState: {
    damageAccumulated: '0',
    // Originally 8% max health, ~half of Mark of Pain's 15%, so half its 3x multiplier: 1.5x this 1.5 payoff.
    damageThreshold: 'power * 1.5 * 1.5',
  },
  stateTooltip: '<num>{damageAccumulated}</num> / <num>{damageThreshold}</num> damage accumulated',
  stats: undefined,
  tooltip:
    'Tracks the damage you take before any reductions. When that total reaches <num>{damageThreshold}</num>, this triggers and you take {damageSelf.amount} damage. Removed when triggered or at the end of the round.',
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'setState',
          key: 'damageAccumulated',
          value: {
            value: 0,
            stat: undefined,
            additiveEqn: 'incomingDamage',
          },
          mode: 'add',
          condition: {
            kind: 'condition',
            condition: 'damageAccumulated < damageThreshold',
          },
        },
        {
          kind: 'damageSelf',
          amount: {
            value: 1.5,
            stat: 'power',
          },
          condition: {
            kind: 'condition',
            condition: 'damageAccumulated >= damageThreshold',
          },
          triggerKey: prophecyTrigger,
        },
        {
          kind: 'negate',
          condition: {
            kind: 'condition',
            condition: 'damageAccumulated >= damageThreshold',
          },
        },
      ],
    },
  ],
  combatImage: {
    position: 'formation',
    showSingleInstance: true,
    image: markOfFleetingIcon,
  },
};

// Conduit's Flow - Passive that grants barrier when prophecies trigger
export const conduitsFlow: Buff = {
  name: "Conduit's Flow",
  icon: image,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip: 'When a <name>Prophecy</name> triggers, gain {barrier.amount} barrier.',
  triggeredBuffEffects: [
    {
      trigger: prophecyTrigger,
      listenToOpponent: true,
      effects: [
        {
          kind: 'barrier',
          amount: { value: 0.4, stat: 'power' },
        },
      ],
    },
  ],
};

// Resonating Flow - Buff that amplifies Conduit's Flow barrier
export const resonatingFlow: Buff = {
  name: 'Resonating Flow',
  icon: resonatingFlowIcon,
  canStack: true,
  stacks: 3,
  stats: undefined,
  tooltip:
    'When a <name>Prophecy</name> triggers, gain an additional {barrier.amount} barrier. At the end of each round lose a stack.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: prophecyTrigger,
      listenToOpponent: true,
      effects: [
        {
          kind: 'barrier',
          amount: { value: 0.5, stat: 'power' },
        },
      ],
    },
  ],
};

// === TECHNIQUES ===

// 1. Doom Flood - Apply THREE Mark of Fleeting instances (core flooding technique)
export const doomFlood: Technique = {
  name: 'Doom Flood',
  icon: doomFloodIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'qiCondensation',
  tooltip: 'Inflict <num>3</num> <name>Mark of Fleeting</name>.',
  effects: [
    {
      kind: 'buffTarget',
      buff: markOfFleeting,
      amount: { value: markOfFleeting.stacks, stat: undefined },
    },
    {
      kind: 'buffTarget',
      buff: markOfFleeting,
      amount: { value: markOfFleeting.stacks, stat: undefined },
    },
    {
      kind: 'buffTarget',
      buff: markOfFleeting,
      amount: { value: markOfFleeting.stacks, stat: undefined },
    },
  ],
};

// 2. Doom Surge - Damage + apply Mark of Fleeting, damage scales with existing prophecies
export const doomSurge: Technique = {
  name: 'Doom Surge',
  icon: doomSurgeIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'qiCondensation',
  tooltip: `Deal {damage.amount} damage for each active <name>${prophecyType}</name> mark on the target and inflict <name>Mark of Fleeting</name>.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
        eqn: 'target.instances_Prophecy',
      },
    },
    {
      kind: 'buffTarget',
      buff: markOfFleeting,
      amount: { value: markOfFleeting.stacks, stat: undefined },
    },
  ],
};

// 3. Doom Siphon - HEAL based on prophecy count (sustain, not damage)
export const doomSiphon: Technique = {
  name: 'Doom Siphon',
  icon: doomSiphonIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'qiCondensation',
  tooltip: `Heal for {heal.amount} plus an additional <num>30%</num> health for each <name>${prophecyType}</name> mark on the target.`,
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.3,
        stat: 'power',
        eqn: '1 + target.instances_Prophecy * 0.3',
      },
    },
  ],
};

// 4. Doom Resonance - Apply self-buff that amplifies barrier gain from prophecy triggers
export const doomResonance: Technique = {
  name: 'Doom Resonance',
  icon: resonatingFlowIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'qiCondensation',
  effects: [
    {
      kind: 'buffSelf',
      buff: resonatingFlow,
      amount: { value: resonatingFlow.stacks, stat: undefined },
    },
  ],
};

// 5. Conduit Guard - Defensive + apply Mark of Fleeting
export const conduitGuard: Technique = {
  name: 'Conduit Guard',
  icon: conduitGuardIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'qiCondensation',
  tooltip: 'Gain {barrier.amount} barrier and inflict <num>2</num> <name>Mark of Fleeting</name>.',
  effects: [
    {
      kind: 'barrier',
      amount: { value: 1, stat: 'power' },
    },
    {
      kind: 'buffTarget',
      buff: markOfFleeting,
      amount: { value: markOfFleeting.stacks, stat: undefined },
    },
    {
      kind: 'buffTarget',
      buff: markOfFleeting,
      amount: { value: markOfFleeting.stacks, stat: undefined },
    },
  ],
};

// === LIFEFORM ===

export const fateConduit: LifeForm = {
  role: 'Fate Conduit',
  species: 'Mingduit',
  image,
  hitImage: { image: hitImage },
  aggressiveImage: { image: aggressiveImage },
  supportImage: { image: supportImage },
  realm: 'qiCondensation',
  buffs: [conduitsFlow],
  techniques: [doomFlood, doomSurge, doomSiphon, doomResonance, conduitGuard],
  parentSpecies: fatewoven.species,
  unlockCost: [
    {
      essence: pulseEssence.name,
      amount: 22,
    },
  ],
};
