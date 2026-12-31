import type { CombatEntity } from '../types/entity';
import { getBuffAggregationsById } from './buffAggregations';
import { internSymbol } from './symbolTable';
import { readVar, type LazyScope, type VariableScope } from './variableScope';

/**
 * The `original_*` namespace: the acting entity as it stood BEFORE a technique's own
 * effects ran. executeTechnique layers one of these under every effect's scope, so
 * an effect can read a buff its earlier siblings have already consumed (Dart Spray
 * scales its hits off the shards it just spent) or a stat they have already drained
 * (Heartblood Blast off the health before its own damageSelf).
 *
 * Stats must be listed here; buff counts need no registration.
 */
export const ORIGINAL_SNAPSHOT_VARS: readonly string[] = ['hp', 'barrier', 'temphp'];

const PREFIX = 'original_';
const PREFIX_LENGTH = PREFIX.length;
/** One char code rejects every name outside the namespace before the compare. */
const O_CHAR = 111;

/** Returns undefined outside the namespace, so the layer holding it falls through
 *  to its parent scope. */
export class OriginalSnapshot {
  readonly objectScope: LazyScope;

  constructor(
    private readonly stats: Record<string, number>,
    private readonly aggs: Record<number, number>,
  ) {
    this.objectScope = {
      get: (name) => this.getValue(name),
      getObject: () => undefined,
    };
  }

  get(name: string): number | undefined {
    if (name.charCodeAt(0) !== O_CHAR || !name.startsWith(PREFIX)) return undefined;
    return this.getValue(name.slice(PREFIX_LENGTH));
  }

  private getValue(key: string): number | undefined {
    const stat = this.stats[key];
    if (stat !== undefined) return stat;
    return this.aggs[internSymbol(key)];
  }
}

/**
 * Stats are read eagerly from `scope`: resources come off entity.stats live, so a
 * lazy read after a damageSelf would return the new value. Capturing all of them
 * instead of the listed few costs ~14% of combat runtime (the whole stat block, plus
 * the opponent's through the `target` getter, per technique).
 *
 * Buff counts are the aggregation dict held by reference. It is replaced rather than
 * mutated when buffs change, so the reference IS the freeze, for no work at all.
 */
export const createOriginalSnapshot = (
  source: CombatEntity,
  scope: VariableScope,
): OriginalSnapshot => {
  const stats: Record<string, number> = {};
  for (const name of ORIGINAL_SNAPSHOT_VARS) {
    stats[name] = readVar(scope, name) ?? 0;
  }
  return new OriginalSnapshot(stats, getBuffAggregationsById(source));
};
