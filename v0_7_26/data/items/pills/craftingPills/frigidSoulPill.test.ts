import { describe, expect, it } from 'vitest';
import { frigidSoulPill } from './frigidSoulPill';
import { getCraftingBuffTooltipString } from '../../../../util/getCraftingBuffTooltipString';
import type { CraftingBuff } from '../../../../types/craftingBuff';

const DEFAULT_VARIABLES: Record<string, number> = {
  control: 100,
  intensity: 100,
  stability: 100,
  maxstability: 100,
  pool: 100,
  maxpool: 313,
  completion: 0,
  perfection: 0,
  toxicity: 0,
  maxtoxicity: 100,
};

const findBuff = (): CraftingBuff => {
  const createBuffEffect = frigidSoulPill.effects.find((e) => e.kind === 'createBuff');
  if (!createBuffEffect || createBuffEffect.kind !== 'createBuff') {
    throw new Error('Frigid Soul Pill fixture missing createBuff effect');
  }
  return createBuffEffect.buff;
};

describe('Frigid Soul Pill Frozen Aura tooltip (issue #9763)', () => {
  it('reports the runtime scaled amount in the "currently losing" line', () => {
    const buff = findBuff();

    const variables = {
      ...DEFAULT_VARIABLES,
      completionPercentage: 1074,
      perfectionPercentage: 822,
    };

    const tooltip = getCraftingBuffTooltipString(buff, { variables });

    expect(tooltip).toContain('-10.74K');
    expect(tooltip).toContain('-8.22K');
    expect(tooltip).not.toContain('losing -10 completion');
    expect(tooltip).not.toContain('perfection</span>.');
  });
});
