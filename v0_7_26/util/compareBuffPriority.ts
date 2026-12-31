import type { Buff } from '../types/buff';

/**
 * Orders buffs for execution. A HIGHER priority runs FIRST; a lower (or
 * negative) priority runs last. Buffs default to priority 0.
 *
 * Used wherever buffs need a deterministic execution order: round-start /
 * round-end effects, before/after technique effects, trigger blockers and
 * listeners, and interceptors.
 */
export function compareBuffPriority(a: Buff, b: Buff): number {
  return (b.priority ?? 0) - (a.priority ?? 0);
}
