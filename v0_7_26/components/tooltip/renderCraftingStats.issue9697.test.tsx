// @vitest-environment jsdom
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { renderCraftingStats, renderUncommonCraftingStatTooltips } from './renderCraftingStats';

const renderStats = (
  current: Parameters<typeof renderCraftingStats>[0],
  other: Parameters<typeof renderCraftingStats>[2],
): string => {
  const output: React.ReactNode[] = [];
  renderCraftingStats(current, output, other);
  return renderToStaticMarkup(createElement(Fragment, null, ...output));
};

const GOOD_HEX = '#32cd32';
const BAD_HEX = '#ff6347';
const escapeRegex = (s: string): string => s.replace(/[+]/g, '\\$&');
const diffSpan = (value: string): { good: RegExp; bad: RegExp } => {
  const escaped = escapeRegex(value);
  return {
    good: new RegExp(`<span style="color:${GOOD_HEX}[^"]*">\\(${escaped}\\)<\\/span>`),
    bad: new RegExp(`<span style="color:${BAD_HEX}[^"]*">\\(${escaped}\\)<\\/span>`),
  };
};

describe('uncommon crafting cost explanations', () => {
  it('emits one tooltip per uncommon cost stat from equipment and buff sources', () => {
    const output: React.ReactNode[] = [];
    const alreadyCreated = new Set<string>();
    renderUncommonCraftingStatTooltips(
      { qiCostReduction: 20, stabilityCostReduction: 30 },
      output,
      alreadyCreated,
    );
    renderUncommonCraftingStatTooltips(
      {
        qiCostReduction: { value: 10, stat: undefined },
        qiCostPenalty: { value: 20, stat: undefined },
        stabilityCostPenalty: { value: 30, stat: undefined },
      },
      output,
      alreadyCreated,
    );
    expect(output).toHaveLength(4);
  });

  it('omits absent and zero equipment stats', () => {
    const output: React.ReactNode[] = [];
    renderUncommonCraftingStatTooltips({ qiCostReduction: 0 }, output, new Set());
    expect(output).toHaveLength(0);
  });
});

describe('renderCraftingStats - diff polarity for crafting cost stats (issue #9697)', () => {
  it('wraps a stability cost reduction in a green diff span (good, not bad)', () => {
    const markup = renderStats({ stabilityCostPenalty: 22 }, { stabilityCostPenalty: 25 });
    const { good, bad } = diffSpan('-3%');

    expect(markup).toContain('(-3%)');
    expect(markup).toMatch(good);
    expect(markup).not.toMatch(bad);
  });

  it('wraps a stability cost increase in a red diff span (bad, not good)', () => {
    const markup = renderStats({ stabilityCostPenalty: 30 }, { stabilityCostPenalty: 25 });
    const { good, bad } = diffSpan('+5%');

    expect(markup).toContain('(+5%)');
    expect(markup).toMatch(bad);
    expect(markup).not.toMatch(good);
  });

  it('wraps a qi pool cost reduction in a green diff span', () => {
    const markup = renderStats({ qiCostReduction: 20 }, { qiCostReduction: 0 });
    const { good, bad } = diffSpan('+20%');

    expect(markup).toContain('(+20%)');
    expect(markup).toMatch(good);
    expect(markup).not.toMatch(bad);
  });

  it('keeps the default "more is better" polarity for critchance', () => {
    const markup = renderStats({ critchance: 15 }, { critchance: 10 });
    const { good, bad } = diffSpan('+5%');

    expect(markup).toContain('(+5%)');
    expect(markup).toMatch(good);
    expect(markup).not.toMatch(bad);
  });
});
