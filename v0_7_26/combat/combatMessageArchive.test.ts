import { describe, expect, it } from 'vitest';
import { cloneDeep } from 'lodash';
import type { CombatLogEntry } from '../types/combat';
import type { TranslatableString } from '../types/translatable';
import { tr, trPlural } from '../util/translation';
import { CombatMessageArchive, recordedMessageKey } from './combatMessageArchive';

function entry(message: TranslatableString): CombatLogEntry {
  return {
    path: 'combat.hit',
    entity: 'Player',
    partyId: undefined,
    message,
    effects: undefined,
    meta: undefined,
    state: undefined,
  };
}

describe('recorded combat messages', () => {
  it('round trips nested values across pages without retaining mutable source arguments', () => {
    const archive = new CombatMessageArchive();
    const numbers = [
      -536870913,
      -536870912,
      -1,
      -0,
      0,
      536870911,
      536870912,
      2 ** 42,
      0.03125,
      Infinity,
      -Infinity,
      NaN,
    ];
    const samples: { row: CombatLogEntry; expected: CombatLogEntry }[] = [];
    for (let i = 0; i < 18000; i++) {
      const variables = {
        name: (i % 317 === 0 ? '\uD800\u0000\u4E2D' : 'name') + i,
        n: numbers[i % numbers.length],
      };
      const message = tr('Parent {part}', { part: tr('{name} {n}', variables) });
      const source = entry(message);
      const row = archive.pack(source, message);
      expect(row).toBeDefined();
      if (row && (i < numbers.length || i % 317 === 0 || i > 17950))
        samples.push({ row, expected: structuredClone(source) });
      variables.name = 'modified';
    }
    for (const { row, expected } of [...samples, ...samples.slice().reverse()]) {
      expect(recordedMessageKey(row)).toBe('Parent {part}');
      expect(structuredClone(row)).toStrictEqual(expected);
      expect({ ...row }).toStrictEqual(expected);
      expect(JSON.stringify(row)).toBe(JSON.stringify(expected));
      expect(cloneDeep(row).message).toStrictEqual(expected.message);
    }
  });

  it('keeps adjacent entries intact when a message needs the normal copy path', () => {
    const archive = new CombatMessageArchive();
    const message = tr('Parent', { label: 'A', detail: tr('Detail', { amount: 4 }) });
    const row = archive.pack(entry(message), message);
    const cycle = tr('Cycle', {});
    if (cycle.variables) cycle.variables.self = cycle;
    for (const other of [
      tr('Parent', { label: 'B', detail: trPlural('count', 'hit', 'hits', { count: 2 }) }),
      tr('Parent', { label: 'B', extra: 'extra' }),
      tr('Parent', { label: 'B', detail: 'detail' }, 'custom'),
      cycle,
    ])
      expect(archive.pack(entry(other), other)).toBeUndefined();
    const later = archive.pack(entry(message), message);
    expect(row?.message).toStrictEqual(message);
    expect(later?.message).toStrictEqual(message);
  });
});
