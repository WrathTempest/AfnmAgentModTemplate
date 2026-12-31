// @vitest-environment jsdom

/**
 * Regression coverage for issue #8973: suppress the requirement label when
 * the creation label already names the same buff.
 */
import { describe, it, expect, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { insight, perfectedUnderstanding } from '../../data/crafting/insightActions';
import type { CraftingTechnique } from '../../types/craftingTechnique';
import type { CraftingBuff } from '../../types/craftingBuff';
import CraftingActionComponent from './CraftingActionComponent';

// Stub out useKeybinding/useKeybindings so the component renders without a
// KeybindingProvider on the JSX path. The component calls these hooks
// unconditionally, so without the stub a missing context would throw.
vi.mock('../hooks/keybinding/useKeybinding', () => ({
  useKeybinding: () => {},
}));
vi.mock('../contexts/keybindings/KeybindingsContext', () => ({
  useKeybindings: () => ({ bindings: {} }),
}));

const wrapWithTheme = (child: React.ReactNode): React.ReactNode =>
  createElement(ThemeProvider, { theme: createTheme() }, child);

const countOccurrences = (haystack: string, needle: string): number => {
  if (!needle) return 0;
  const container = document.createElement('div');
  container.innerHTML = haystack;
  // Responsive text includes a hidden copy to measure its natural width.
  container.querySelectorAll('[aria-hidden], style').forEach((element) => element.remove());
  return (container.textContent ?? '').split(needle).length - 1;
};

describe('CraftingActionComponent: duplicate insight tag (issue #8973)', () => {
  it('renders the buff name only once when showCreatesBuff and buffRequirement reference the same buff', () => {
    // The real Perfected Understanding has exactly this shape: showCreatesBuff
    // true, a createBuff effect targeting the insight buff, and a
    // buffRequirement also pointing at the insight buff. We use it directly
    // so the test exercises the same data shape the player sees in-game.
    const markup = renderToStaticMarkup(
      wrapWithTheme(
        createElement(CraftingActionComponent, {
          technique: perfectedUnderstanding,
          successChance: 1,
        }),
      ),
    );

    // The bug: "Insight" appears twice (once from showCreatesBuff, once from
    // buffRequirement). The fix collapses them so it appears exactly once.
    const insightCount = countOccurrences(markup, 'Insight');
    expect(
      insightCount,
      'Issue #8973: Perfected Understanding must show the Insight tag exactly once, not twice',
    ).toBe(1);
  });

  it('renders the buff name from both tags when showCreatesBuff and buffRequirement reference different buffs (regression guard)', () => {
    // Sustained Revelation has showCreatesBuff: true (creates
    // sustainedRevelationBuff) but buffRequirement: { buff: insight, amount: 5 }.
    // These are different buffs, so both tags SHOULD render: the requirement
    // is "Insight" and the buff being created is "Sustained Revelation".
    // This guards against an over-eager fix that would suppress the
    // requirement tag in every showCreatesBuff case.
    const sustainedRevelationBuff: CraftingBuff = {
      name: 'Sustained Revelation',
      icon: '',
      canStack: true,
      maxStacks: 5,
      stats: undefined,
      effects: [],
      onFusion: [],
      onRefine: [],
      stacks: 1,
      displayLocation: 'none',
    };

    const technique: CraftingTechnique = {
      name: 'Test Sustained Revelation',
      icon: '',
      poolCost: 25,
      stabilityCost: 5,
      successChance: 1,
      cooldown: 8,
      showCreatesBuff: true,
      buffRequirement: { buff: insight, amount: 5 },
      effects: [
        {
          kind: 'createBuff',
          buff: sustainedRevelationBuff,
          stacks: { value: 5, stat: undefined },
        },
      ],
      type: 'support',
      realm: 'coreFormation',
      currentCooldown: 0,
    };

    const markup = renderToStaticMarkup(
      wrapWithTheme(
        createElement(CraftingActionComponent, {
          technique,
          successChance: 1,
        }),
      ),
    );

    // Both tags are expected: the requirement shows "Insight" and the
    // createBuff tag shows "Sustained Revelation". The fix should not collapse
    // them since the buffs differ.
    expect(countOccurrences(markup, 'Insight')).toBe(1);
    expect(markup).toContain('Sustained Revelation');
  });

  it('renders the buff name only from showCreatesBuff when there is no buffRequirement', () => {
    // Crafters Knowledge has showCreatesBuff + createBuff(insight) but NO
    // buffRequirement. Already renders once today; the test guards against
    // regressing that case.
    const technique: CraftingTechnique = {
      name: 'Test Crafters Knowledge',
      icon: '',
      poolCost: 18,
      stabilityCost: 0,
      successChance: 1,
      cooldown: 9999999,
      showCreatesBuff: true,
      effects: [
        {
          kind: 'createBuff',
          buff: insight,
          stacks: { value: 1, stat: undefined },
        },
      ],
      type: 'support',
      realm: 'coreFormation',
      currentCooldown: 0,
    };

    const markup = renderToStaticMarkup(
      wrapWithTheme(
        createElement(CraftingActionComponent, {
          technique,
          successChance: 1,
        }),
      ),
    );

    expect(countOccurrences(markup, 'Insight')).toBe(1);
  });
});
