import { shuffle, cloneDeep } from 'lodash';
import { Buff, EnemyEntity } from '../types';
import { LocalMapModifier } from '../types/item';
import { randomInt } from 'mathjs';
import bulwarkIcon from '../assets/item/map/bulwarkMapBuff.png';
import frenziedIcon from '../assets/item/map/frenziedMapBuff.png';
import ancientIcon from '../assets/item/map/ancientMapBuff.png';
import herbIcon from '../assets/guilds/celadonFlameBrewersIcon.png';
import { tr } from './translation';
import { twistedBuffs } from './twisted';
import { realmbreakerBuffs } from './realmbreaker';
import { realmbreakerCoreMap } from '../data/items/material/realmbreakerCore';

// ─── BULWARK BUFF POOL ─────────────────────────────────────────────────────────
// Fortified beasts. Heavy defense, barrier generation, physical endurance.

const bulwarkBuff1: Buff = {
  name: 'Bulwark Aegis',
  icon: bulwarkIcon,
  canStack: false,
  stats: undefined,
  onRoundStartEffects: [
    {
      kind: 'barrier',
      amount: { value: 2.0, stat: 'power' },
    },
  ],
  stacks: 1,
};

const bulwarkBuff2: Buff = {
  name: 'Iron Constitution',
  icon: bulwarkIcon,
  canStack: false,
  stats: {
    dr: { value: 12, stat: undefined },
  },
  stacks: 1,
};

const bulwarkBuff3: Buff = {
  name: 'Stone Skin',
  icon: bulwarkIcon,
  canStack: false,
  stats: {
    weaponResistance: { value: 15, stat: undefined },
    fistResistance: { value: 15, stat: undefined },
  },
  stacks: 1,
};

const bulwarkBuff4: Buff = {
  name: 'Celestial Guard',
  icon: bulwarkIcon,
  canStack: false,
  stats: {
    celestialResistance: { value: 15, stat: undefined },
    blossomResistance: { value: 15, stat: undefined },
    cloudResistance: { value: 15, stat: undefined },
  },
  stacks: 1,
};

const bulwarkBuff5: Buff = {
  name: 'Undying Will',
  icon: bulwarkIcon,
  canStack: false,
  stats: undefined,
  onRoundStartEffects: [
    {
      kind: 'heal',
      amount: { value: 0.8, stat: 'power' },
    },
  ],
  stacks: 1,
};

const bulwarkBuff6: Buff = {
  name: 'Last Bastion',
  icon: bulwarkIcon,
  canStack: false,
  tooltip:
    'Endures a fatal round, restoring HP to <num>35%</num> and gaining <num>100%</num> damage resistance until the end of the round.',
  stats: undefined,
  endurePercent: 0.35,
  stacks: 1,
};

const bulwarkBuffs = [
  bulwarkBuff1,
  bulwarkBuff2,
  bulwarkBuff3,
  bulwarkBuff4,
  bulwarkBuff5,
  bulwarkBuff6,
];

// ─── FRENZIED BUFF POOL ────────────────────────────────────────────────────────
// Savage beasts driven to a killing frenzy. High offense, escalating pressure.

const frenziedBuff1: Buff = {
  name: 'Blood Hunger',
  icon: frenziedIcon,
  canStack: true,
  stats: {
    power: { value: 0.1, stat: 'power', scaling: 'stacks' },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  stacks: 10,
};

const frenziedBuff2: Buff = {
  name: "Predator's Edge",
  icon: frenziedIcon,
  canStack: false,
  stats: {
    damageBoost: { value: 25, stat: undefined },
  },
  stacks: 1,
};

const frenziedBuff3: Buff = {
  name: 'Killing Sight',
  icon: frenziedIcon,
  canStack: false,
  stats: {
    critchance: { value: 25, stat: undefined },
  },
  stacks: 1,
};

const frenziedBuff4: Buff = {
  name: 'Rending Force',
  icon: frenziedIcon,
  canStack: false,
  stats: {
    critmultiplier: { value: 20, stat: undefined },
  },
  stacks: 1,
};

const frenziedBuff5: Buff = {
  name: 'Vital Drain',
  icon: frenziedIcon,
  canStack: false,
  stats: {
    lifesteal: { value: 15, stat: undefined },
  },
  stacks: 1,
};

const frenziedBuff6: Buff = {
  name: 'Berserk Vitality',
  icon: frenziedIcon,
  canStack: false,
  stats: undefined,
  onRoundStartEffects: [
    {
      kind: 'heal',
      amount: { value: 0.8, stat: 'power' },
    },
  ],
  stacks: 1,
};

const frenziedBuffs = [
  frenziedBuff1,
  frenziedBuff2,
  frenziedBuff3,
  frenziedBuff4,
  frenziedBuff5,
  frenziedBuff6,
];

// ─── ANCIENT BUFF POOL ─────────────────────────────────────────────────────────
// Primal beasts that have survived long enough to become something else.
// Hard in every direction.

const ancientBuff1: Buff = {
  name: 'Primordial Vitality',
  icon: ancientIcon,
  canStack: false,
  stats: undefined,
  onRoundStartEffects: [
    {
      kind: 'heal',
      amount: { value: 1.2, stat: 'power' },
    },
  ],
  stacks: 1,
};

const ancientBuff2: Buff = {
  name: 'Ancient Carapace',
  icon: ancientIcon,
  canStack: false,
  stats: {
    dr: { value: 15, stat: undefined },
  },
  stacks: 1,
};

const ancientBuff3: Buff = {
  name: 'Timeless Endurance',
  icon: ancientIcon,
  canStack: false,
  tooltip:
    'Endures a fatal round, restoring HP to <num>40%</num> and gaining <num>100%</num> damage resistance until the end of the round.',
  stats: undefined,
  endurePercent: 0.4,
  stacks: 1,
};

const ancientBuff4: Buff = {
  name: 'Primal Ward',
  icon: ancientIcon,
  canStack: false,
  stats: {
    weaponResistance: { value: 12, stat: undefined },
    fistResistance: { value: 12, stat: undefined },
    celestialResistance: { value: 12, stat: undefined },
    blossomResistance: { value: 12, stat: undefined },
    cloudResistance: { value: 12, stat: undefined },
    bloodResistance: { value: 12, stat: undefined },
  },
  stacks: 1,
};

const ancientBuff5: Buff = {
  name: 'Ageless Fury',
  icon: ancientIcon,
  canStack: true,
  stats: {
    power: { value: 0.08, stat: 'power', scaling: 'stacks' },
  },
  stacks: 8,
};

const ancientBuff6: Buff = {
  name: 'Unbreakable',
  icon: ancientIcon,
  canStack: false,
  stats: undefined,
  onRoundStartEffects: [
    {
      kind: 'barrier',
      amount: { value: 1.5, stat: 'power' },
    },
  ],
  stacks: 1,
};

const ancientBuffs = [
  ancientBuff1,
  ancientBuff2,
  ancientBuff3,
  ancientBuff4,
  ancientBuff5,
  ancientBuff6,
];

// ─── HERB BUFF POOL ───────────────────────────────────────────────────────────
// Beasts drawn to dense clusters of qi-rich herbs. Tough, resilient, and rooted
// in place. They regrow what is taken from them as surely as the herbs do.

const herbBuff1: Buff = {
  name: 'Verdant Regeneration',
  icon: herbIcon,
  canStack: false,
  stats: undefined,
  afterTechniqueEffects: [
    {
      kind: 'heal',
      amount: { value: 0.6, stat: 'power' },
    },
  ],
  stacks: 1,
};

const herbBuff2: Buff = {
  name: 'Rooted Stance',
  icon: herbIcon,
  canStack: false,
  stats: {
    dr: { value: 30, stat: undefined },
  },
  stacks: 1,
};

const herbBuff3: Buff = {
  name: 'Petal Barrier',
  icon: herbIcon,
  canStack: false,
  stats: undefined,
  afterTechniqueEffects: [
    {
      kind: 'barrier',
      amount: { value: 1.2, stat: 'power' },
    },
  ],
  stacks: 1,
};

const herbBuff4: Buff = {
  name: 'Verdant Fury',
  icon: herbIcon,
  canStack: true,
  stats: {
    power: { value: 0.3, stat: 'power' },
  },
  stacks: 1,
};

const herbBuff5: Buff = {
  name: 'Pollen Cloak',
  icon: herbIcon,
  canStack: false,
  stats: {
    protection: { value: 50, stat: undefined },
  },
  stacks: 1,
};

const herbBuff6: Buff = {
  name: 'Lasting Bloom',
  icon: herbIcon,
  canStack: false,
  tooltip:
    'Endures a fatal round, restoring HP to <num>30%</num> and gaining <num>100%</num> damage resistance until the end of the round.',
  stats: undefined,
  endurePercent: 0.3,
  stacks: 1,
};

const herbBuffs = [herbBuff1, herbBuff2, herbBuff3, herbBuff4, herbBuff5, herbBuff6];

// ─── MODIFIER OBJECTS ─────────────────────────────────────────────────────────

export const bulwarkModifier: LocalMapModifier = {
  name: 'Bulwark',
  displayName: tr('Bulwark', undefined, 'mapModifier'),
  yieldMult: 2,
  hpBonus: 1,
  powerBonus: 0.1,
  buffPool: bulwarkBuffs,
  minBuffs: 2,
  maxBuffs: 4,
};

export const frenziedModifier: LocalMapModifier = {
  name: 'Frenzied',
  displayName: tr('Frenzied', undefined, 'mapModifier'),
  yieldMult: 2,
  hpBonus: 0.15,
  powerBonus: 0.8,
  buffPool: frenziedBuffs,
  minBuffs: 2,
  maxBuffs: 4,
};

export const ancientModifier: LocalMapModifier = {
  name: 'Ancient',
  displayName: tr('Ancient', undefined, 'mapModifier'),
  yieldMult: 3,
  hpBonus: 1.5,
  powerBonus: 1.5,
  buffPool: ancientBuffs,
  minBuffs: 3,
  maxBuffs: 5,
};

export const herbModifier: LocalMapModifier = {
  name: 'Verdant',
  displayName: tr('Verdant', undefined, 'mapModifier'),
  yieldMult: 2,
  hpBonus: 0.8,
  powerBonus: 0.2,
  buffPool: herbBuffs,
  minBuffs: 2,
  maxBuffs: 4,
};

export const twistedModifier: LocalMapModifier = {
  name: 'Twisted',
  displayName: tr('Twisted', undefined, 'mapModifier'),
  yieldMult: 2,
  hpBonus: 1,
  powerBonus: 1,
  buffPool: twistedBuffs,
  minBuffs: 2,
  maxBuffs: 4,
};

export const realmbreakerModifier: LocalMapModifier = {
  name: 'Realmbreaker',
  displayName: tr('Realmbreaker', undefined, 'mapModifier'),
  yieldMult: 2,
  hpBonus: 4,
  powerBonus: 4,
  buffPool: realmbreakerBuffs,
  minBuffs: 3,
  maxBuffs: 5,
};

// ─── APPLY FUNCTION ───────────────────────────────────────────────────────────

export const applyLocalMapModifier = (
  enemy: EnemyEntity,
  modifier: LocalMapModifier,
): EnemyEntity => {
  const { hpBonus, powerBonus, yieldMult, buffPool, minBuffs, maxBuffs } = modifier;
  const newEnemy = cloneDeep(enemy);

  if (modifier.name) {
    newEnemy.name = `${modifier.name} ${enemy.name}`;
    // Both slots are Translatable variables, so the composite key has no
    // English literals. Each part routes through its own translation;
    // modifier.displayName already carries the mapModifier context.
    newEnemy.displayName = tr('{modifierName} {enemyName}', {
      modifierName: modifier.displayName ?? modifier.name,
      enemyName: enemy.displayName ?? enemy.name,
    });
  }

  newEnemy.statMultipliers = {
    hp: (newEnemy.statMultipliers?.hp ?? 1) + hpBonus,
    power: (newEnemy.statMultipliers?.power ?? 1) + powerBonus,
  };

  newEnemy.imageScale *= 1.15;

  newEnemy.drops = newEnemy.drops.map((e) => ({
    ...e,
    amount:
      e.item.name.includes('Spirit Core') || e.item.kind === 'trophy'
        ? e.amount
        : e.amount * yieldMult,
  }));

  if (modifier.name === realmbreakerModifier.name) {
    newEnemy.drops.push({
      item: realmbreakerCoreMap[newEnemy.realm],
      chance: 1,
      amount: 1,
    });
  }

  newEnemy.shardMult = (newEnemy.shardMult ?? 1) * yieldMult;

  const shuffled = shuffle(buffPool);
  const count = randomInt(minBuffs, maxBuffs + 1);
  const selected = shuffled.slice(0, count);

  if (!newEnemy.spawnCondition) {
    newEnemy.spawnCondition = { hpMult: 1, buffs: [] };
  }
  newEnemy.spawnCondition.buffs.push(...selected);

  if (newEnemy.phases) {
    newEnemy.phases = newEnemy.phases.map((phase) => {
      const newPhase = cloneDeep(phase);
      newPhase.statMultipliers = {
        hp: (newPhase.statMultipliers?.hp ?? 1) + hpBonus,
        power: (newPhase.statMultipliers?.power ?? 1) + powerBonus,
      };
      if (!newPhase.spawnCondition) {
        newPhase.spawnCondition = { hpMult: 1, buffs: [] };
      }
      newPhase.spawnCondition.buffs.push(...selected);
      return newPhase;
    });
  }

  return newEnemy;
};
