import { describe, expect, it } from 'vitest';
import breakthroughReducer, { setPreviousBreakthrough } from './breakthroughSlice';
import type { BreakthroughBase } from '../../types/breakthrough';

const makeBreakthrough = (overrides: Partial<BreakthroughBase> = {}): BreakthroughBase => ({
  name: 'Test Breakthrough',
  description: 'A breakthrough used in tests',
  physicalStats: { flesh: 1 },
  socialStats: { charisma: 1 },
  ...overrides,
});

describe('breakthroughSlice setPreviousBreakthrough (issue #9283)', () => {
  it('stores the breakthrough under the realm key', () => {
    const result = breakthroughReducer(
      undefined,
      setPreviousBreakthrough({ realm: 'bodyForging', breakthrough: makeBreakthrough() }),
    );
    expect(result.previous.bodyForging?.name).toBe('Test Breakthrough');
  });

  it('preserves the breakthroughMonth when provided', () => {
    const result = breakthroughReducer(
      undefined,
      setPreviousBreakthrough({
        realm: 'bodyForging',
        breakthrough: makeBreakthrough({ breakthroughMonth: 42 }),
      }),
    );
    expect(result.previous.bodyForging?.breakthroughMonth).toBe(42);
  });

  it('leaves breakthroughMonth undefined when not provided (legacy data)', () => {
    const result = breakthroughReducer(
      undefined,
      setPreviousBreakthrough({ realm: 'bodyForging', breakthrough: makeBreakthrough() }),
    );
    expect(result.previous.bodyForging?.breakthroughMonth).toBeUndefined();
  });

  it('does not let later dispatches mutate previously stored breakthroughs', () => {
    const first = breakthroughReducer(
      undefined,
      setPreviousBreakthrough({
        realm: 'bodyForging',
        breakthrough: makeBreakthrough({ breakthroughMonth: 10 }),
      }),
    );
    const second = breakthroughReducer(
      first,
      setPreviousBreakthrough({ realm: 'meridianOpening', breakthrough: makeBreakthrough() }),
    );
    expect(second.previous.bodyForging?.breakthroughMonth).toBe(10);
    expect(second.previous.meridianOpening?.breakthroughMonth).toBeUndefined();
  });
});
