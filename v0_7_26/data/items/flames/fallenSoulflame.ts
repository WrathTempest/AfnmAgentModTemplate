import {
  CraftingBuff,
  CraftingBuffEffect,
  CraftingTechniqueCondition,
  FlameItem,
} from '../../../types';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import { flag } from '../../../util/flag';

import icon from '../../../assets/item/flame/fallenSoulflame.png';
import soulFragmentIcon from '../../../assets/monster/techniques/soulflame.png';
import soulFusionIcon from '../../../assets/item/flame/soulFusion.png';
import soulRefinementIcon from '../../../assets/item/flame/soulRefinement.png';
import soulQiIcon from '../../../assets/item/flame/soulQi.png';
import soulStabilityIcon from '../../../assets/item/flame/soulStability.png';

// ── Soul Buffs (summoned at 9 fragments) ────────────────────────────────────────

const soulOfFusion: CraftingBuff = {
  name: 'Soul of Fusion',
  icon: soulFusionIcon,
  canStack: true,
  stats: undefined,
  effects: [{ kind: 'completion', amount: { value: 0.2, stat: 'intensity', scaling: 'stacks' } }],
  stacks: 1,
  displayLocation: 'avatar',
  animations: ['completion'],
};

const soulOfRefinement: CraftingBuff = {
  name: 'Soul of Refinement',
  icon: soulRefinementIcon,
  canStack: true,
  stats: undefined,
  effects: [{ kind: 'perfection', amount: { value: 0.2, stat: 'control', scaling: 'stacks' } }],
  stacks: 1,
  displayLocation: 'avatar',
  animations: ['perfection'],
};

const soulOfQi: CraftingBuff = {
  name: 'Soul of Qi',
  icon: soulQiIcon,
  canStack: true,
  maxStacks: 3,
  stats: undefined,
  effects: [{ kind: 'pool', amount: { value: 2, stat: undefined, scaling: 'stacks' } }],
  stacks: 1,
  displayLocation: 'avatar',
  animations: ['pool'],
};

const soulOfStability: CraftingBuff = {
  name: 'Soul of Stability',
  icon: soulStabilityIcon,
  canStack: true,
  maxStacks: 3,
  stats: undefined,
  effects: [{ kind: 'stability', amount: { value: 1, stat: undefined, scaling: 'stacks' } }],
  stacks: 1,
  displayLocation: 'avatar',
  animations: ['stabilityup'],
};

// ── Soul Fragment ────────────────────────────────────────────────────────────────

// Only summon a soul if we actually have room for one. The fragment cap soul
// types (Soul of Qi at V, Soul of Stability at VI) are bounded by maxStacks, so
// when the target is already at the cap, createBuff would silently no-op and we
// would burn 9 fragments and 5 stability for no gain. Match the pre-PC rank
// behaviour (the rank IV Fusion/Refine souls have no cap, so the condition is a
// no-op for them).
function summonCondition(soul: CraftingBuff): CraftingTechniqueCondition {
  if (soul.maxStacks === undefined) {
    return { kind: 'condition', condition: 'stacks >= 9' };
  }
  return {
    kind: 'condition',
    condition: `stacks >= 9 and ${flag(soul.name)} < ${soul.maxStacks}`,
  };
}

function summonEffects(soul: CraftingBuff): CraftingBuffEffect[] {
  const condition = summonCondition(soul);
  return [
    { kind: 'stability', amount: { value: -5, stat: undefined }, condition },
    { kind: 'createBuff', buff: soul, stacks: { value: 1, stat: undefined }, condition },
    { kind: 'addStack', stacks: { value: -9, stat: undefined }, condition },
  ];
}

const soulFragmentIV: CraftingBuff = {
  name: 'Soul Fragment (IV)',
  icon: soulFragmentIcon,
  canStack: true,
  stats: undefined,
  tooltip:
    'At <num>9</num> stacks, the next fusion or refine action consumes <num>9</num> fragments and <num>5</num> stability to summon a soul based on the action type.<br/>' +
    '<fusion>Fusion</fusion>: <name>Soul of Fusion</name>.<br/>' +
    '<refine>Refine</refine>: <name>Soul of Refinement</name>.',
  effects: [],
  onFusion: summonEffects(soulOfFusion),
  onRefine: summonEffects(soulOfRefinement),
  stacks: 1,
  displayLocation: 'avatar',
};

const soulFragmentV: CraftingBuff = {
  name: 'Soul Fragment (V)',
  icon: soulFragmentIcon,
  canStack: true,
  stats: undefined,
  tooltip:
    'At <num>9</num> stacks, the next action consumes <num>9</num> fragments and <num>5</num> stability to summon a soul based on the action type.<br/>' +
    '<fusion>Fusion</fusion>: <name>Soul of Fusion</name>.<br/>' +
    '<refine>Refine</refine>: <name>Soul of Refinement</name>.<br/>' +
    '<support>Support</support>: <name>Soul of Qi</name>.',
  effects: [],
  onFusion: summonEffects(soulOfFusion),
  onRefine: summonEffects(soulOfRefinement),
  onSupport: summonEffects(soulOfQi),
  stacks: 1,
  displayLocation: 'avatar',
};

const soulFragmentVI: CraftingBuff = {
  name: 'Soul Fragment (VI)',
  icon: soulFragmentIcon,
  canStack: true,
  stats: undefined,
  tooltip:
    'At <num>9</num> stacks, the next action consumes <num>9</num> fragments and <num>5</num> stability to summon a soul based on the action type.<br/>' +
    '<fusion>Fusion</fusion>: <name>Soul of Fusion</name>.<br/>' +
    '<refine>Refine</refine>: <name>Soul of Refinement</name>.<br/>' +
    '<support>Support</support>: <name>Soul of Qi</name>.<br/>' +
    '<stabilize>Stabilize</stabilize>: <name>Soul of Stability</name>.',
  effects: [],
  onFusion: summonEffects(soulOfFusion),
  onRefine: summonEffects(soulOfRefinement),
  onSupport: summonEffects(soulOfQi),
  onStabilize: summonEffects(soulOfStability),
  stacks: 1,
  displayLocation: 'avatar',
};

// ── Fallen Soulflame Parent Buffs ────────────────────────────────────────────────

const fallenSoulflameBuffIV: CraftingBuff = {
  name: 'Fallen Soulflame (IV)',
  icon: icon,
  canStack: false,
  stats: undefined,
  tooltip: 'Every action generates a <name>Soul Fragment</name>.',
  effects: [{ kind: 'createBuff', buff: soulFragmentIV, stacks: { value: 1, stat: undefined } }],
  stacks: 1,
  displayLocation: 'none',
};

const fallenSoulflameBuffV: CraftingBuff = {
  name: 'Fallen Soulflame (V)',
  icon: icon,
  canStack: false,
  stats: undefined,
  tooltip: 'Every action generates a <name>Soul Fragment</name>.',
  effects: [{ kind: 'createBuff', buff: soulFragmentV, stacks: { value: 1, stat: undefined } }],
  stacks: 1,
  displayLocation: 'none',
};

const fallenSoulflameBuffVI: CraftingBuff = {
  name: 'Fallen Soulflame (VI)',
  icon: icon,
  canStack: false,
  stats: undefined,
  tooltip: 'Every action generates a <name>Soul Fragment</name>.',
  effects: [{ kind: 'createBuff', buff: soulFragmentVI, stacks: { value: 1, stat: undefined } }],
  stacks: 1,
  displayLocation: 'none',
};

// ── Tier III (Qi Condensation) ── Base, no buff ──────────────────────────────────

export const fallenSoulflame: FlameItem = {
  kind: 'flame',
  stats: getCraftingEquipmentStats(
    'qiCondensation',
    'Middle',
    { pool: 2, control: 0.18, intensity: 0.18 },
    'flame',
  ),
  name: 'Fallen Soulflame',
  description:
    'An ancient crafting-flame that has lain dormant in the depths of the Bone Pile for untold eons. Over that span of time it has absorbed fragments of the fractured souls tossed within, transmuting it into something far more powerful than it ever was before.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
  valueTier: 0,
};

// ── Tier IV (Core Formation) ── Fusion + Refinement souls ────────────────────────

export const fallenSoulflameIV: FlameItem = {
  kind: 'flame',
  buffs: [{ buff: fallenSoulflameBuffIV, buffStacks: { value: 1, stat: undefined } }],
  stats: getCraftingEquipmentStats(
    'coreFormation',
    'Middle',
    { pool: 1.5, control: 0.18, intensity: 0.18 },
    'flame',
  ),
  name: 'Fallen Soulflame (IV)',
  description:
    "An ancient crafting-flame that has lain dormant in the depths of the Bone Pile for untold eons. Over that span of time it has absorbed fragments of the fractured souls tossed within, transmuting it into something far more powerful than it ever was before. The souls within stir during prolonged crafting, shedding fragments that can be shaped into echoes of the crafter's work.",
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradedFrom: fallenSoulflame,
};

// ── Tier V (Pillar Creation) ── + Qi soul ────────────────────────────────────────

export const fallenSoulflameV: FlameItem = {
  kind: 'flame',
  buffs: [{ buff: fallenSoulflameBuffV, buffStacks: { value: 1, stat: undefined } }],
  stats: getCraftingEquipmentStats(
    'pillarCreation',
    'Middle',
    { pool: 1.5, control: 0.18, intensity: 0.18 },
    'flame',
  ),
  name: 'Fallen Soulflame (V)',
  description:
    'An ancient crafting-flame that has lain dormant in the depths of the Bone Pile for untold eons. Over that span of time it has absorbed fragments of the fractured souls tossed within, transmuting it into something far more powerful than it ever was before. The soul fragments carry traces of the qi those cultivators once commanded, and can be shaped to restore it during crafting.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradedFrom: fallenSoulflameIV,
};

// ── Tier VI (Life Flourishing) ── + Stability soul ───────────────────────────────

export const fallenSoulflameVI: FlameItem = {
  kind: 'flame',
  buffs: [{ buff: fallenSoulflameBuffVI, buffStacks: { value: 1, stat: undefined } }],
  stats: getCraftingEquipmentStats(
    'lifeFlourishing',
    'Middle',
    { pool: 1.5, control: 0.18, intensity: 0.18 },
    'flame',
  ),
  name: 'Fallen Soulflame (VI)',
  description:
    'An ancient crafting-flame that has lain dormant in the depths of the Bone Pile for untold eons. Over that span of time it has absorbed fragments of the fractured souls tossed within, transmuting it into something far more powerful than it ever was before. Every absorbed soul is awake, and each one responds to any aspect of the crafting process.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradedFrom: fallenSoulflameV,
};

// ── Export ────────────────────────────────────────────────────────────────────────

export const fallenSoulflames = [
  fallenSoulflame,
  fallenSoulflameIV,
  fallenSoulflameV,
  fallenSoulflameVI,
];
