import { describe, expect, it } from 'vitest';
import { evaluateScaling } from '../../util/evaluateScaling';
import { temptationsFusion, temptationsRefine } from './starObserverActions';

describe('Tempting conversion techniques', () => {
  it('converts 100% perfection into 1000 completion and costs 700 perfection', () => {
    const completion = temptationsFusion.effects.find((effect) => effect.kind === 'completion');
    const perfection = temptationsFusion.effects.find((effect) => effect.kind === 'perfection');

    expect(completion?.kind).toBe('completion');
    expect(perfection?.kind).toBe('perfection');
    if (completion?.kind !== 'completion' || perfection?.kind !== 'perfection') return;

    expect(evaluateScaling(completion.amount, { perfectionPercentage: 100 }, 1)).toBe(1000);
    expect(evaluateScaling(perfection.amount, { perfectionPercentage: 100 }, 1)).toBe(-700);
  });

  it('uses the same conversion rate for completion into perfection', () => {
    const perfection = temptationsRefine.effects.find((effect) => effect.kind === 'perfection');
    const completion = temptationsRefine.effects.find((effect) => effect.kind === 'completion');

    expect(perfection?.kind).toBe('perfection');
    expect(completion?.kind).toBe('completion');
    if (perfection?.kind !== 'perfection' || completion?.kind !== 'completion') return;

    expect(evaluateScaling(perfection.amount, { completionPercentage: 100 }, 1)).toBe(1000);
    expect(evaluateScaling(completion.amount, { completionPercentage: 100 }, 1)).toBe(-700);
  });
});
