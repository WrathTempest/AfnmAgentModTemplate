import { describe, expect, test } from 'vitest';
import { combatStatCount, combatStatistics } from '../types/stat';
import {
  NO_SYMBOL,
  instancesWithStacksId,
  internSymbol,
  isStatId,
  makeBuffSymbols,
  symbolCount,
  symbolName,
} from './symbolTable';

/**
 * The id space everything else indexes by. It had no tests at all, which is a
 * problem beyond this module: `getActualStat` treats an id below
 * `combatStatCount` as a stat-vector INDEX, and `getBuffAggregationsById` decides
 * whether to double count a buff by comparing its name id against its flagged
 * name id. Both read a contract nothing was pinning.
 *
 * Ids are assigned in interning order, so nothing here asserts a literal id past
 * the stat block. What is asserted is the structure: which ids are stats, what is
 * stable, and which pairs must differ.
 *
 * Case numbers match `self_test` in `rust/combat-sim/src/util/symbol_table.rs`.
 */
describe('symbolTable - the stat block', () => {
  test('the first ids ARE the stats, in combatStatistics order (case 1)', () => {
    combatStatistics.forEach((stat, index) => {
      expect(internSymbol(stat)).toBe(index);
    });
  });

  test('isStatId is exactly the stat block (case 2)', () => {
    expect(isStatId(0)).toBe(true);
    expect(isStatId(combatStatCount - 1)).toBe(true);
    expect(isStatId(combatStatCount)).toBe(false);
    // A freshly interned name is past the block, so it is never a stat index.
    expect(isStatId(internSymbol('symbolTable.test not a stat'))).toBe(false);
  });

  test('a stat id round-trips through symbolName (case 3)', () => {
    expect(symbolName(0)).toBe(combatStatistics[0]);
    expect(symbolName(combatStatCount - 1)).toBe(combatStatistics[combatStatCount - 1]);
  });
});

describe('symbolTable - interning', () => {
  test('interning is idempotent and stable (case 4)', () => {
    const first = internSymbol('symbolTable.test idempotent');
    expect(internSymbol('symbolTable.test idempotent')).toBe(first);
    expect(symbolName(first)).toBe('symbolTable.test idempotent');
  });

  test('distinct names get distinct ids, and the table only grows (case 5)', () => {
    const before = symbolCount();
    const a = internSymbol('symbolTable.test grow a');
    const b = internSymbol('symbolTable.test grow b');
    expect(a).not.toBe(b);
    expect(symbolCount()).toBe(before + 2);
    // Re-interning does not grow it.
    internSymbol('symbolTable.test grow a');
    expect(symbolCount()).toBe(before + 2);
  });

  test('a name with a SPACE interns like any other (case 6)', () => {
    // Buff names contain spaces, and the flagged spelling is a separate name.
    // Both are interned, and they are not the same symbol.
    const raw = internSymbol('Golden Aura');
    const flagged = internSymbol('Golden_Aura');
    expect(raw).not.toBe(flagged);
    expect(symbolName(raw)).toBe('Golden Aura');
    expect(symbolName(flagged)).toBe('Golden_Aura');
  });
});

describe('symbolTable - makeBuffSymbols', () => {
  test('flagName EQUALS name when flagging is a no-op (case 7)', () => {
    // This equality is the signal getBuffAggregationsById uses to skip the second
    // add. Breaking it double counts every buff whose name needs no flagging.
    const symbols = makeBuffSymbols('Rot', 'Rot', undefined, undefined, false);
    expect(symbols.flagName).toBe(symbols.name);
  });

  test('flagName DIFFERS from name when the name contains a space (case 8)', () => {
    const symbols = makeBuffSymbols('Golden Aura', 'Golden_Aura', undefined, undefined, false);
    expect(symbols.flagName).not.toBe(symbols.name);
  });

  test('an absent flag or buffType is NO_SYMBOL, not 0 (case 9)', () => {
    // 0 is a real id: it is maxhp. Defaulting to it would credit every unflagged
    // buff's stacks to maxhp.
    const symbols = makeBuffSymbols('Rot', 'Rot', undefined, undefined, false);
    expect(symbols.flag).toBe(NO_SYMBOL);
    expect(symbols.buffType).toBe(NO_SYMBOL);
    expect(NO_SYMBOL).toBe(-1);
  });

  test('derived is present only for allowMultipleInstances (case 10)', () => {
    expect(makeBuffSymbols('Rot', 'Rot', undefined, undefined, false).derived).toBeUndefined();
    expect(makeBuffSymbols('Rot', 'Rot', undefined, undefined, true).derived).toBeDefined();
  });

  test('a derived group has three DISTINCT ids (case 11)', () => {
    const symbols = makeBuffSymbols('Scar', 'Scar', undefined, undefined, true);
    const group = symbols.derived!.name;
    expect(new Set([group.max, group.min, group.instances]).size).toBe(3);
    expect(symbolName(group.max)).toBe('max_Scar');
    expect(symbolName(group.min)).toBe('min_Scar');
    expect(symbolName(group.instances)).toBe('instances_Scar');
  });

  test('the flag and buffType groups are only built when those exist (case 12)', () => {
    const bare = makeBuffSymbols('Scar', 'Scar', undefined, undefined, true).derived!;
    expect(bare.flag).toBeUndefined();
    expect(bare.buffType).toBeUndefined();
    const full = makeBuffSymbols('Scar', 'Scar', 'Wound', 'Blade', true).derived!;
    expect(full.flag).toBeDefined();
    expect(full.buffType).toBeDefined();
    // Different groups, so different ids.
    expect(full.name.max).not.toBe(full.flag!.max);
    expect(full.flag!.max).not.toBe(full.buffType!.max);
  });
});

describe('symbolTable - instancesWithStacksId', () => {
  test('the same group and stack count give the same id (case 13)', () => {
    expect(instancesWithStacksId('Scar', 3)).toBe(instancesWithStacksId('Scar', 3));
  });

  test('a different stack count is a DIFFERENT id (case 14)', () => {
    // The whole point of the key: it counts how many instances sit at each size.
    expect(instancesWithStacksId('Scar', 3)).not.toBe(instancesWithStacksId('Scar', 4));
    expect(symbolName(instancesWithStacksId('Scar', 3))).toBe('instances_Scar_3');
  });

  test('it is a different symbol from the plain instances_ key (case 15)', () => {
    const group = makeBuffSymbols('Scar', 'Scar', undefined, undefined, true).derived!.name;
    expect(instancesWithStacksId('Scar', 3)).not.toBe(group.instances);
  });

  test('a fractional stack count keeps its spelling (case 16)', () => {
    // Stacks are numbers, not integers, and the key is built by concatenation.
    expect(symbolName(instancesWithStacksId('Scar', 2.5))).toBe('instances_Scar_2.5');
    expect(instancesWithStacksId('Scar', 2.5)).not.toBe(instancesWithStacksId('Scar', 25));
  });
});
