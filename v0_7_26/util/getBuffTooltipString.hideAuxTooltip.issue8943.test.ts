import { describe, it, expect } from 'vitest';
import { getBuffTooltipString } from './getBuffTooltipString';
import { Buff } from '../types/buff';
import { createDefaultEntity } from './buffTooltipHelpers';

function makeBuff(overrides: Partial<Buff>): Buff {
  return {
    name: 'TestBuff',
    icon: 'test.webp',
    canStack: true,
    stacks: 1,
    stats: undefined,
    ...overrides,
  };
}

describe('getBuffTooltipString - hideAuxTooltip gating (issue #8943)', () => {
  it('calls addBuff for a referenced buff when no hideAuxTooltip is set', () => {
    const innerBuff = makeBuff({ name: 'InnerBuff' });
    const buff = makeBuff({
      onRoundEffects: [
        {
          kind: 'buffSelf',
          buff: innerBuff,
          amount: { value: 1, stat: 'power' },
        },
      ],
    });
    const added: Buff[] = [];
    getBuffTooltipString(buff, { addBuff: (b) => added.push(b) });
    expect(added.find((b) => b.name === 'InnerBuff')).toBeDefined();
  });

  it('preserves the applier for a nested self buff on an opponent-applied buff', () => {
    const applicationEntity = createDefaultEntity();
    applicationEntity.stats.power = 100;
    const buffHolder = createDefaultEntity();
    buffHolder.stats.power = 1000;
    const innerBuff = makeBuff({
      name: 'ChainedProphecy',
      tooltip: 'When triggered, deal {damageSelf.amount} damage.',
      triggeredBuffEffects: [
        {
          trigger: 'prophecyFulfilled',
          effects: [
            {
              kind: 'damageSelf',
              amount: { value: 3, stat: 'power' },
            },
          ],
        },
      ],
    });
    const buff = makeBuff({
      applicationEntity,
      triggeredBuffEffects: [
        {
          trigger: 'prophecyFulfilled',
          effects: [
            {
              kind: 'buffSelf',
              buff: innerBuff,
              amount: { value: 1, stat: undefined },
            },
          ],
        },
      ],
    });
    const added: Buff[] = [];

    getBuffTooltipString(buff, {
      addBuff: (childBuff) => added.push(childBuff),
    });

    const childBuff = added.find((child) => child.name === 'ChainedProphecy');
    if (!childBuff) throw new Error('Nested prophecy tooltip was not generated');
    expect(childBuff.applicationEntity).toBe(applicationEntity);
    const childTooltip = getBuffTooltipString(childBuff, { entity: buffHolder }).tooltip;
    expect(childTooltip).toContain('<span class="tooltip-num">300</span> damage');
    expect(childTooltip).not.toContain('<span class="tooltip-num">3,000</span>');
  });

  it('skips addBuff for a referenced buff when hideAuxTooltip evaluates truthy', () => {
    // Without hideAuxTooltip: literal truthy value, so any scope resolves to true.
    const innerBuff = makeBuff({ name: 'HiddenBuff' });
    const buff = makeBuff({
      onRoundEffects: [
        {
          kind: 'buffSelf',
          buff: innerBuff,
          amount: { value: 1, stat: 'power' },
          hideAuxTooltip: '1',
        },
      ],
    });
    const added: Buff[] = [];
    getBuffTooltipString(buff, { addBuff: (b) => added.push(b) });
    expect(added.find((b) => b.name === 'HiddenBuff')).toBeUndefined();
  });

  it('still calls addBuff when hideAuxTooltip evaluates falsy', () => {
    // '0' always evaluates to false, so the aux tooltip should still be
    // surfaced for the player to see.
    const innerBuff = makeBuff({ name: 'VisibleBuff' });
    const buff = makeBuff({
      onRoundEffects: [
        {
          kind: 'buffSelf',
          buff: innerBuff,
          amount: { value: 1, stat: 'power' },
          hideAuxTooltip: '0',
        },
      ],
    });
    const added: Buff[] = [];
    getBuffTooltipString(buff, { addBuff: (b) => added.push(b) });
    expect(added.find((b) => b.name === 'VisibleBuff')).toBeDefined();
  });

  it('gates on buff state when hideAuxTooltip reads stacks', () => {
    // The condition can lean on buff-level state such as stacks, mirroring
    // how childBuffs.condition is evaluated. With stacks=5 and threshold=3
    // the gate is true and the buff should not be added.
    const innerBuff = makeBuff({ name: 'StateGatedBuff' });
    const buff = makeBuff({
      stacks: 5,
      onRoundEffects: [
        {
          kind: 'buffSelf',
          buff: innerBuff,
          amount: { value: 1, stat: 'power' },
          hideAuxTooltip: 'stacks >= 3',
        },
      ],
    });
    const added: Buff[] = [];
    getBuffTooltipString(buff, { addBuff: (b) => added.push(b) });
    expect(added.find((b) => b.name === 'StateGatedBuff')).toBeUndefined();
  });

  it('keeps the buff surfaced when stacks are below the hideAuxTooltip threshold', () => {
    const innerBuff = makeBuff({ name: 'LowStacksBuff' });
    const buff = makeBuff({
      stacks: 1,
      onRoundEffects: [
        {
          kind: 'buffSelf',
          buff: innerBuff,
          amount: { value: 1, stat: 'power' },
          hideAuxTooltip: 'stacks >= 3',
        },
      ],
    });
    const added: Buff[] = [];
    getBuffTooltipString(buff, { addBuff: (b) => added.push(b) });
    expect(added.find((b) => b.name === 'LowStacksBuff')).toBeDefined();
  });
});
