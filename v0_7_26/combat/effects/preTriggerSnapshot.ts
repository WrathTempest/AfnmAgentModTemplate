import { CombatEntity } from '../../types';
import { flag } from '../../util/flag';
import { NO_SYMBOL, internSymbol, makeBuffSymbols } from '../../util/symbolTable';
import type { LazyScope, VariableScope } from '../../util/variableScope';
import type { Buff } from '../../types/buff';

/**
 * Buff counts as they stood before triggers fired, exposed to triggered effects as
 * the `original.*` namespace.
 *
 * Rebuilt whenever the entity mutates (invalidateEntityHash clears the cache
 * alongside _cachedHash and _buffIndexes), which on a heavy build is hundreds of
 * times a round. It therefore walks by interned symbol id rather than by name: the
 * ids come from the same per-buff cache the aggregations use, so the walk does no
 * string hashing and allocates one small integer-keyed object.
 *
 * Deliberately NOT shared with the buff aggregations, despite covering the same four
 * keys. Aggregations additionally carry the unique_/instances_/max_/min_
 * derivatives, and folding those in here would make `original.unique_X` resolve
 * where it previously read as absent.
 */
const symbolsByBuff = new WeakMap<Buff, { name: number; flagName: number; flag: number; buffType: number }>();

const symbolsFor = (buff: Buff) => {
  let symbols = symbolsByBuff.get(buff);
  if (symbols === undefined) {
    symbols = makeBuffSymbols(
      buff.name,
      flag(buff.name),
      buff.flag === undefined ? undefined : flag(buff.flag),
      buff.buffType === undefined || buff.buffType === buff.flag
        ? undefined
        : flag(buff.buffType),
      false,
    );
    symbolsByBuff.set(buff, symbols);
  }
  return symbols;
};

/**
 * Reads the id-keyed counts by name, so `original.X` resolves as it always did.
 *
 * Constructed per call rather than cached on the entity: only the plain counts are
 * stored there. A CombatEntity is walked by React and by Redux's serializable
 * check, and a class instance in that graph is exactly what those reject.
 */
class PreTriggerScope implements LazyScope {
  private readonly counts: Record<number, number>;

  constructor(counts: Record<number, number>) {
    this.counts = counts;
  }

  get(name: string): number | undefined {
    return this.counts[internSymbol(name)];
  }

  getById(id: number): number | undefined {
    return this.counts[id];
  }

  getObject(): VariableScope | undefined {
    return undefined;
  }
}

export const createPreTriggerSnapshot = (source: CombatEntity): PreTriggerScope => {
  const cached = source._preTriggerSnapshot;
  if (cached !== undefined) return new PreTriggerScope(cached);

  const counts: Record<number, number> = {};

  for (const buff of source.buffs) {
    const stacks = buff.stacks;
    if (stacks <= 0) continue;

    const symbols = symbolsFor(buff);
    counts[symbols.name] = (counts[symbols.name] ?? 0) + stacks;
    if (symbols.flagName !== symbols.name) {
      counts[symbols.flagName] = (counts[symbols.flagName] ?? 0) + stacks;
    }
    if (symbols.flag !== NO_SYMBOL) {
      counts[symbols.flag] = (counts[symbols.flag] ?? 0) + stacks;
    }
    if (symbols.buffType !== NO_SYMBOL) {
      counts[symbols.buffType] = (counts[symbols.buffType] ?? 0) + stacks;
    }
  }

  source._preTriggerSnapshot = counts;
  return new PreTriggerScope(counts);
};
