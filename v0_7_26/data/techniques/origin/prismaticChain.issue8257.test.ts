/**
 * Regression test for issue #8257: the Prismatic Chain buff's icon badge showed
 * "1" (its hardcoded `stacks`) instead of the chain length the player actually
 * cares about. Players had to open the tooltip to see "Chain Length: N".
 *
 * Fix: the buff gained an optional `iconBadgeValue: Scaling` that BuffIcon
 * evaluates against the buff's `internalState` so the live chain length is
 * surfaced in the badge.
 */

import { describe, expect, it } from 'vitest';
import { prismaticChain } from './prismaticChain';
import { evaluateScaling } from '../../../util/evaluateScaling';

const findChainBuff = () => {
  const effect = prismaticChain.effects.find(
    (e): e is { kind: 'buffSelf'; buff: import('../../../types/buff').Buff } & typeof e =>
      e.kind === 'buffSelf',
  );
  if (!effect) throw new Error('Prismatic Chain buff not found');
  return effect.buff;
};

describe('Prismatic Chain: icon badge (issue #8257)', () => {
  it('iconBadgeValue evaluates to the current chain length from internalState', () => {
    const buff = findChainBuff();
    const scope: Record<string, number> = {
      stacks: 1,
      chain: 0,
      last: 0,
      prev: 0,
    };
    expect(evaluateScaling(buff.iconBadgeValue!, scope, 1)).toBe(0);

    scope.chain = 3;
    expect(evaluateScaling(buff.iconBadgeValue!, scope, 1)).toBe(3);
  });

  it('falls back to internalState.chain even when initialState is partially populated', () => {
    // Defensive: BuffIcon spreads internalState into the scope. If only chain
    // is set, the eqn still resolves. Mirrors what the runtime sees before
    // the first setState fires.
    const buff = findChainBuff();
    const scope: Record<string, number> = { stacks: 1, chain: 1 };
    expect(evaluateScaling(buff.iconBadgeValue!, scope, 1)).toBe(1);
  });
});
