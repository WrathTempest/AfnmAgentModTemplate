import { describe, expect, it } from 'vitest';
import { fleshForging } from './flesh';
import { t } from '../../util/translation';

describe('Boundless Flesh major upgrade tooltip', () => {
  it('shows the overall Damage Resistance cap', () => {
    const buff = fleshForging.paths['Boundless Flesh'].combat(1);

    if (!buff.statsTooltip) {
      throw new Error('Boundless Flesh is missing its resistance tooltip');
    }

    expect(t(buff.statsTooltip)).toContain(
      'capped at <num>19%</num> (maximum <num>75%</num>)',
    );
  });
});
