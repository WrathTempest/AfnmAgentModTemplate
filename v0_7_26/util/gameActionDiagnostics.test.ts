import { describe, expect, it } from 'vitest';
import { createActionDiagnosticFilter, diagnosticParameters } from './gameActionDiagnostics';

describe('action history filtering', () => {
  it('counts thousands of internal updates without adding history entries', () => {
    const filter = createActionDiagnosticFilter();
    expect(filter.shouldRecord('crafting/initCrafting', 0)).toBe(true);
    for (let index = 0; index < 10000; index++) {
      expect(filter.shouldRecord('crafting/setCraftingProgress', index)).toBe(false);
      expect(filter.shouldRecord('batch/commitState', index)).toBe(false);
    }
    expect(filter.shouldRecord('screen/navigate', 10000)).toBe(true);
    expect(filter.takeSuppressed()).toEqual({
      'crafting/setCraftingProgress': 10000,
      'batch/commitState': 10000,
    });
    expect(filter.takeSuppressed()).toEqual({});
  });

  it('rate limits automatic repetitions without hiding a different meaningful action', () => {
    const filter = createActionDiagnosticFilter();
    expect(filter.shouldRecord('crafting/executeTechnique', 0)).toBe(true);
    for (let index = 1; index < 1000; index++) {
      expect(filter.shouldRecord('crafting/executeTechnique', index)).toBe(false);
    }
    expect(filter.shouldRecord('crafting/finishCrafting', 999)).toBe(true);
    expect(filter.shouldRecord('crafting/executeTechnique', 1000)).toBe(true);
    expect(filter.takeSuppressed()).toEqual({ 'crafting/executeTechnique': 999 });
  });
});

describe('action diagnostic parameters', () => {
  it('keeps useful action parameters without following cyclic entity graphs or invoking getters', () => {
    const payload: Record<string, unknown> = { item: 'spiritStone', amount: 3 };
    payload.self = payload;
    Object.defineProperty(payload, 'unsafe', {
      enumerable: true,
      get: () => {
        throw new Error('must not run');
      },
    });
    expect(diagnosticParameters({ type: 'inventory/add', payload })).toEqual({
      type: 'inventory/add',
      payload: { item: 'spiritStone', amount: 3, self: '[Object]', unsafe: '[Accessor]' },
    });
  });

  it('bounds arrays, object fields and strings', () => {
    expect(diagnosticParameters('x'.repeat(10000))).toBe('x'.repeat(256));
    expect(diagnosticParameters(Array.from({ length: 10000 }, (_, index) => index))).toHaveLength(
      8,
    );
    const fields = Object.fromEntries(
      Array.from({ length: 100 }, (_, index) => [`key${index}`, index]),
    );
    expect(Object.keys(diagnosticParameters(fields) ?? {})).toHaveLength(13);
  });
});
