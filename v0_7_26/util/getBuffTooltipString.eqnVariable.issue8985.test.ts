/**
 * Regression test for issue #8985: an eqn that references a variable held in
 * the buff's `internalState` (or computed from `initialState`) was evaluated
 * as 0 in the tooltip, even though the variable was present and equal to 0.3.
 *
 * The bug surfaced as the rendered tooltip showing "After each technique deal
 * 0 damage." instead of "deal 30 damage" (1 * power 100 * canvasDamage 0.3).
 *
 * Root cause: `getBuffTooltipString` built its evaluation scope from
 * `getVariablesFromEntity(...).asRecord()` and then spread `buff.storedValues`
 * on top. That spread did NOT include `buff.internalState` / `initialState`,
 * so an eqn that names an internalState key (`canvasDamage` here) found no
 * match in `variables` and the eqn evaluated to 0.
 *
 * Conditions already see `internalState` (via `getBuffTooltipConditionVariables`),
 * so the same merge must happen in the variables used for the amount evaluation.
 */
import { describe, it, expect } from 'vitest';
import { getBuffTooltipString } from './getBuffTooltipString';
import { Buff } from '../types/buff';

function makeBuff(overrides: Partial<Buff>): Buff {
  return {
    name: 'CanvasTestBuff',
    icon: 'test.webp',
    canStack: true,
    stacks: 1,
    stats: undefined,
    ...overrides,
  };
}

describe('getBuffTooltipString eqn variable lookup (issue #8985)', () => {
  it('honours an eqn variable sourced from internalState', () => {
    const buff = makeBuff({
      tooltip: 'After each technique deal {afterTechnique.[0].amount} damage.',
      internalState: { canvasDamage: 0.3 },
      afterTechniqueEffects: [
        {
          kind: 'damage',
          condition: { kind: 'condition', condition: 'canvasDamage > 0' },
          amount: { value: 1, stat: 'power', eqn: 'canvasDamage', keepEqnForTooltip: true },
        },
      ],
    });
    // Default entity power is 100; 1 * 100 * 0.3 = 30.
    const tooltip = getBuffTooltipString(buff).tooltip;
    expect(tooltip).toContain('30');
    expect(tooltip).not.toContain('0 damage');
  });

  it('honours an eqn variable computed from initialState', () => {
    const buff = makeBuff({
      tooltip: 'After each technique deal {afterTechnique.[0].amount} damage.',
      initialState: { canvasDamage: 'power * 0.3' },
      afterTechniqueEffects: [
        {
          kind: 'damage',
          condition: { kind: 'condition', condition: 'canvasDamage > 0' },
          amount: { value: 1, stat: 'power', eqn: 'canvasDamage', keepEqnForTooltip: true },
        },
      ],
    });
    // Default entity power is 100; initialState resolves to 100 * 0.3 = 30,
    // and the eqn then multiplies power 100 by 30 = 3000 (rendered as '3K'
    // by formatNumber's compact notation, see formatNumber.test.ts).
    const tooltip = getBuffTooltipString(buff).tooltip;
    expect(tooltip).toContain('3K');
    expect(tooltip).not.toContain('0 damage');
  });
});
