// Memory Essence: the art of the ancients, recovered from the ruined ninth-realm
// working beneath the Yanshi Yun islands. A perfect, total recall. Every action you
// take is remembered, and the memory of it sharpens the next.
//
// Engine: before each technique you gain an unformed Memory. The first time a
// technique deals damage, heals, or raises a barrier, one Memory is shaped (via
// convertSelf) into the matching lasting memory, which grants the relevant boost
// stat. At higher recall, buffing yourself or weakening a foe shapes memories too.
// All memories halve at the end of each round (a quarter, once Engraved Memory is
// reached).
//
// Implementation note: the shaping listens on `technique.use.*`, NOT `use.*`, so
// only the player's own technique effects shape memories. The engine granting a
// Memory is a buff-internal `buffSelf` (fires `use.buffSelf` / `buff.use.buffSelf`,
// never `technique.use.buffSelf`), so it cannot shape itself into a Memory of
// Warding. See executeTechnique.ts (fires `technique.use.*`) vs executeBuff.ts.
//
// NOTE: placeholder art throughout, reusing existing essence/technique icons until
// bespoke Memory art exists.
import essenceIcon from '../../../assets/item/life_essence/MemoryEssence.png';
import recollectionIcon from '../../../assets/techniques/scar/Recollection.png';
import deeperRecollectionIcon from '../../../assets/techniques/sorrow/DeeperRecollection.png';
import engravedMemoryIcon from '../../../assets/techniques/marrow/EngravedMemory.png';
import memoryIcon from '../../../assets/techniques/sorrow/Memory.png';
import painIcon from '../../../assets/techniques/scar/MemoryofPain.png';
import mendingIcon from '../../../assets/techniques/sorrow/MemoryofMending.png';
import shelterIcon from '../../../assets/techniques/sorrow/MemoryofShelter.png';
import wardingIcon from '../../../assets/techniques/marrow/MemoryofWarding.png';
import cunningIcon from '../../../assets/techniques/elation/MemoryofCunning.png';
import totalRecallIcon from '../../../assets/techniques/pride/IronComposure.png';

import { Buff, BuffEffect } from '../../../types/buff';
import { LifeEssenceItem } from '../../../types/item';
import { Technique } from '../../../types/technique';
import { flag } from '../../../util/flag';
import { tr } from '../../../util/translation';

// === Core: the shared memory engine ===

const engravedMemoryName = 'Engraved Memory';

// Memories halve at the end of each round; once Engraved Memory is reached they
// lose only 30% instead. Mirrors the Pulse essence's Crimson Tide gating.
const memoryDecay = (): BuffEffect[] => [
  {
    kind: 'multiply',
    condition: { kind: 'condition', condition: `${flag(engravedMemoryName)} < 1` },
    amount: { value: -0.5, stat: undefined },
  },
  {
    kind: 'multiply',
    condition: { kind: 'condition', condition: `${flag(engravedMemoryName)} >= 1` },
    amount: { value: -0.3, stat: undefined },
  },
];

const decayTooltip = 'At the end of each round, lose half the stacks.';

// === Tier 1 ===

const memoryOfPain: Buff = {
  name: 'Memory of Pain',
  icon: painIcon,
  canStack: true,
  stacks: 1,
  stats: {
    damageBoost: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  tooltip: decayTooltip,
  onRoundEffects: memoryDecay(),
};

const memoryOfMending: Buff = {
  name: 'Memory of Mending',
  icon: mendingIcon,
  canStack: true,
  stacks: 1,
  stats: {
    healingBoost: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  tooltip: decayTooltip,
  onRoundEffects: memoryDecay(),
};

const memoryOfShelter: Buff = {
  name: 'Memory of Shelter',
  icon: shelterIcon,
  canStack: true,
  stacks: 1,
  stats: {
    barrierBoost: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  tooltip: decayTooltip,
  onRoundEffects: memoryDecay(),
};

// Unformed memory. Built before each technique by Recollection, spent by the
// shaping triggers.
const memory: Buff = {
  name: 'Memory',
  displayName: tr('Memory', {}, 'Essence'),
  icon: memoryIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip: `When you use techniques of specific kinds, convert a stack into an aspected variant:
    <ul>
    <li><name>Damage</name>: <name>Memory of Pain</name></li>
    <li><name>Healing</name>: <name>Memory of Mending</name></li>
    <li><name>Barrier</name>: <name>Memory of Shelter</name></li>
    </ul>`,
  triggeredBuffEffects: [
    {
      trigger: 'technique.use.damage',
      effects: [
        {
          kind: 'add',
          amount: {
            value: -1,
            stat: undefined,
          },
        },
        {
          kind: 'buffSelf',
          buff: memoryOfPain,
          amount: { value: 1, stat: undefined },
        },
      ],
    },
    {
      trigger: 'technique.use.heal',
      effects: [
        {
          kind: 'add',
          amount: {
            value: -1,
            stat: undefined,
          },
        },
        {
          kind: 'buffSelf',
          buff: memoryOfMending,
          amount: { value: 1, stat: undefined },
        },
      ],
    },
    {
      trigger: 'technique.use.barrier',
      effects: [
        {
          kind: 'add',
          amount: {
            value: -1,
            stat: undefined,
          },
        },
        {
          kind: 'buffSelf',
          buff: memoryOfShelter,
          amount: { value: 1, stat: undefined },
        },
      ],
    },
  ],
};

// Core engine. Builds a Memory before each technique and shapes it on the three
// basic actions.
const recollection: Buff = {
  name: 'Recollection',
  icon: recollectionIcon,
  canStack: false,
  stacks: 1,
  stats: {},
  beforeTechniqueEffects: [
    {
      kind: 'buffSelf',
      buff: memory,
      amount: { value: 1, stat: undefined },
    },
  ],
};

// === Tier 2 ===

const memoryOfWarding: Buff = {
  name: 'Memory of Warding',
  icon: wardingIcon,
  canStack: true,
  stacks: 1,
  stats: {
    dr: {
      value: 2,
      stat: undefined,
      scaling: 'stacks',
    },
    barrierMitigation: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  tooltip: decayTooltip,
  onRoundEffects: memoryDecay(),
};

const memoryOfCunning: Buff = {
  name: 'Memory of Cunning',
  icon: cunningIcon,
  canStack: true,
  stacks: 1,
  stats: {
    critchance: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  tooltip: decayTooltip,
  onRoundEffects: memoryDecay(),
};

// Expansion passive. Extends shaping to the buffs you raise and the debuffs you
// inflict, so a varied stance feeds the defensive and offensive memories.
const deeperRecollection: Buff = {
  name: 'Deeper Recollection',
  icon: deeperRecollectionIcon,
  canStack: false,
  stacks: 1,
  stats: {},
  tooltip: `Your memories can aspect into new kinds:
    <ul>
    <li><name>Gain a Buff</name>: <name>Memory of Warding</name></li>
    <li><name>Inflict a Debuff</name>: <name>Memory of Cunning</name></li>
    </ul>`,
  triggeredBuffEffects: [
    {
      trigger: 'technique.use.buffSelf',
      effects: [
        {
          kind: 'convertSelf',
          source: memory,
          target: memoryOfWarding,
          amount: { value: 1, stat: undefined },
        },
      ],
    },
    {
      trigger: 'technique.use.buffTarget',
      effects: [
        {
          kind: 'convertSelf',
          source: memory,
          target: memoryOfCunning,
          amount: { value: 1, stat: undefined },
        },
      ],
    },
  ],
};

// === Tier 3 ===

// Tier 3 buff. For three rounds, every action echoes through your memories: after
// each technique the matching memory pours its recorded strength back into the same
// kind of effect, scaled to how deep that memory runs.
const totalRecallBuff: Buff = {
  name: 'Total Recall',
  icon: totalRecallIcon,
  canStack: true,
  stacks: 1,
  stats: {},
  tooltip: `After each technique, gain effects based on the memories you have:
    <ul>
    <li>Deal {damage.amount} damage per <name>Memory of Pain</name></li>
    <li>Heal {heal.amount} health per <name>Memory of Mending</name></li>
    <li>Gain {barrier.amount} barrier per <name>Memory of Shelter</name></li>
    <li>Gain {buffSelf.amount} of {buffSelf.buff} per <name>Memory of Warding</name></li>
    <li>Inflict {buffTarget.amount} of {buffTarget.buff} per <name>Memory of Cunning</name></li>
    </ul>
    At the end of each round, lose a stack.`,
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  afterTechniqueEffects: [
    {
      kind: 'damage',
      amount: { value: 0.3, stat: 'power', scaling: memoryOfPain.name },
    },
    {
      kind: 'heal',
      amount: { value: 0.3, stat: 'power', scaling: memoryOfMending.name },
    },
    {
      kind: 'barrier',
      amount: { value: 0.3, stat: 'power', scaling: memoryOfShelter.name },
    },
    {
      kind: 'buffSelf',
      buff: {
        name: 'Recalled Wards',
        icon: totalRecallIcon,
        canStack: true,
        stats: {
          power: {
            value: 0.05,
            stat: 'power',
            scaling: 'stacks',
          },
        },
        stacks: 1,
        onRoundEffects: [
          {
            kind: 'negate',
          },
        ],
      },
      amount: { value: 1, stat: undefined, scaling: memoryOfWarding.name },
    },
    {
      kind: 'buffTarget',
      buff: {
        name: 'Recollection of Agony',
        icon: totalRecallIcon,
        canStack: true,
        stats: {
          vulnerability: {
            value: 5,
            stat: undefined,
            scaling: 'stacks',
          },
        },
        stacks: 1,
        onRoundEffects: [
          {
            kind: 'negate',
          },
        ],
      },
      amount: { value: 1, stat: undefined, scaling: memoryOfCunning.name },
    },
  ],
};

// Tier 3 technique. Applies Total Recall for three rounds.
const totalRecall: Technique = {
  name: 'Total Recall',
  icon: totalRecallIcon,
  type: 'none',
  noneType: 'Memory',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'buffSelf',
      buff: totalRecallBuff,
      amount: { value: 3, stat: undefined },
    },
  ],
};

// === Tier 4 ===

// Apex passive. Memories endure, losing only 30% of their stacks each round.
const engravedMemory: Buff = {
  name: engravedMemoryName,
  icon: engravedMemoryIcon,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip:
    'At the end of each round, your memories lose only <num>30%</num> of their stacks instead of half.',
};

// === Essence definition ===

export const memoryEssence: LifeEssenceItem = {
  kind: 'life_essence',
  name: 'Memory Essence',
  description: 'The memory of what once was, now lost.',
  icon: essenceIcon,
  color: '#aac7ce',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  thresholds: [
    {
      level: 1,
      buffs: [recollection],
      techniques: [],
    },
    {
      level: 2,
      buffs: [deeperRecollection],
      techniques: [],
    },
    {
      level: 3,
      buffs: [],
      techniques: [totalRecall],
    },
    {
      level: 4,
      buffs: [engravedMemory],
      techniques: [],
    },
  ],
};
