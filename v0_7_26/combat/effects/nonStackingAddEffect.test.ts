import { describe, expect, test } from 'vitest';
import { dataModules } from '../../test/dataModules';
import type { Buff, BuffEffect } from '../../types/buff';

/**
 * A `canStack: false` buff should never run an `add` effect on itself.
 *
 * The `add` effect mutates the buff's own stack count (e.g. `{ kind: 'add', amount: -1 }`
 * is the standard "tick a stack off each round" pattern). On a non-stacking buff that is
 * a bug: the buff was authored to sit at a single stack and grant its stats while active,
 * but the add effect quietly decrements it to zero and removes it, or fights the
 * single-stack invariant. If a buff is meant to count down, it must be `canStack: true`.
 *
 * This test statically scans every buff defined in the codebase and flags any
 * `canStack: false` buff that contains an `add` effect in any of its effect arrays.
 */

// The fields on a Buff that hold BuffEffect[] arrays (directly or nested).
const DIRECT_EFFECT_FIELDS: (keyof Buff)[] = [
  'beforeTechniqueEffects',
  'afterTechniqueEffects',
  'onStackGainEffects',
  'onRoundEffects',
  'onRoundStartEffects',
  'onCombatStartEffects',
];

const isBuff = (value: unknown): value is Buff => {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.name === 'string' &&
    typeof candidate.canStack === 'boolean' &&
    typeof candidate.stacks === 'number'
  );
};

// Collect every BuffEffect on a buff, from both direct and nested effect arrays.
const collectEffects = (buff: Buff): BuffEffect[] => {
  const effects: BuffEffect[] = [];

  for (const field of DIRECT_EFFECT_FIELDS) {
    const arr = buff[field];
    if (Array.isArray(arr)) effects.push(...(arr as BuffEffect[]));
  }

  for (const entry of buff.interceptBuffEffects ?? []) effects.push(...entry.effects);
  for (const entry of buff.triggeredBuffEffects ?? []) effects.push(...entry.effects);
  for (const entry of buff.blockTriggerEffects ?? []) effects.push(...entry.effects);
  for (const entry of buff.damageInterceptorEffects ?? []) effects.push(...(entry.effects ?? []));
  for (const entry of buff.techniqueAmplifierEffects ?? []) effects.push(...(entry.effects ?? []));
  for (const entry of buff.buffAmplifierEffects ?? []) effects.push(...(entry.effects ?? []));
  if (buff.guardianIntercept?.onDestroyed) effects.push(...buff.guardianIntercept.onDestroyed);

  return effects;
};

// Gather all unique buffs exported (directly, or nested as a `buff` on another buff's effects).
const collectBuffs = (): Buff[] => {
  const seen = new Set<Buff>();

  const visit = (value: unknown) => {
    if (!isBuff(value) || seen.has(value)) return;
    seen.add(value);
    // Recurse into nested buffs referenced by buffSelf/buffTarget effects etc.
    for (const effect of collectEffects(value)) {
      if ('buff' in effect && effect.buff && typeof effect.buff !== 'string') visit(effect.buff);
    }
  };

  for (const mod of dataModules) {
    for (const exported of Object.values(mod)) {
      visit(exported);
      // Some modules export arrays/objects of buffs.
      if (Array.isArray(exported)) exported.forEach(visit);
    }
  }

  return [...seen];
};

describe('non-stacking buffs must not have add effects', () => {
  const buffs = collectBuffs();

  test('found buffs to scan', () => {
    expect(buffs.length).toBeGreaterThan(0);
  });

  test('no canStack:false buff contains an add effect', () => {
    const offenders: string[] = [];

    for (const buff of buffs) {
      if (buff.canStack) continue;
      // A `{ kind: 'add', amount: 0 }` is an intentional no-op used to force the
      // buff to re-evaluate without mutating its stacks. Only non-zero adds are bugs.
      const hasAdd = collectEffects(buff).some(
        (effect) => effect.kind === 'add' && effect.amount.value !== 0,
      );
      if (hasAdd) offenders.push(buff.name);
    }

    expect(offenders, `canStack:false buffs with an 'add' effect: ${offenders.join(', ')}`).toEqual(
      [],
    );
  });
});
