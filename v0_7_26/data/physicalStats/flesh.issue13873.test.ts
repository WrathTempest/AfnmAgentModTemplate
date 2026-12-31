import { describe, expect, it } from 'vitest';
import { fleshForging } from './flesh';
import { t } from '../../util/translation';

describe('Boundless Flesh resistance', () => {
  it('rounds its resistance after applying the multiplier so the cap matches the rate', () => {
    const buff = fleshForging.paths['Boundless Flesh'].combat(1);

    expect(buff.stats?.dr?.value).toBe(19);
    expect(buff.stats?.barrierDR?.value).toBe(19);

    if (!buff.statsTooltip) {
      throw new Error('Boundless Flesh is missing its resistance tooltip');
    }

    const tooltip = t(buff.statsTooltip);
    expect(tooltip).toContain('<num>0.19%</num>');
    expect(tooltip.match(/capped at <num>19%<\/num>/g)).toHaveLength(2);
  });

  it('still respects the flesh resistance maximum at later tiers', () => {
    const buff = fleshForging.paths['Boundless Flesh'].combat(4);

    expect(buff.stats?.dr?.value).toBe(75);
    expect(buff.stats?.barrierDR?.value).toBe(75);
  });
});
