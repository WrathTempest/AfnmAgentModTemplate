// @vitest-environment jsdom
import React, { createElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { render } from '@testing-library/react';
import { heavensStorm } from '../../data/manuals/miscManuals/heavensStorm';
import { ManualTooltip } from './ManualTooltip';
import { GameTooltipContext, INLINE_TOOLTIP_CONTEXT } from './tooltipContext';
import inventoryReducer from '../../store/slices/inventorySlice';

vi.mock('../../util/createPlayerCombatEntity', () => ({
  createPlayerCombatEntity: () => ({ name: 'test' }),
}));

vi.mock('../hooks/usePlayerCombatEntities', () => ({
  usePlayerCombatEntities: () => ({
    getPlayerCombatEntity: () => ({ name: 'test' }),
  }),
}));

vi.mock('../game/techniques/TechniqueAvatar', () => ({
  TechniqueAvatar: ({ technique }: { technique: { name: string } }) =>
    createElement('span', { 'data-technique': technique.name }),
}));

const renderManualTooltip = (): HTMLElement => {
  const store = configureStore({
    reducer: { inventory: inventoryReducer },
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
    preloadedState: {
      inventory: { items: [], storage: [], recipes: [], money: 0, favour: 0 },
    },
  });
  const { container } = render(
    createElement(
      Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
      { store },
      createElement(
        GameTooltipContext.Provider,
        { value: INLINE_TOOLTIP_CONTEXT },
        createElement(ManualTooltip, {
          manual: heavensStorm,
          player: undefined,
          breakthrough: { previous: {} },
        }),
      ),
    ),
  );
  return container;
};

const countFlexWrapRules = (): number => {
  let count = 0;
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList | null = null;
    try {
      rules = sheet.cssRules;
    } catch {
      continue;
    }
    if (!rules) continue;
    for (const rule of Array.from(rules)) {
      if ((rule.cssText ?? '').includes('flex-wrap: wrap')) count += 1;
    }
  }
  return count;
};

describe('ManualTooltip wrapping (issue #10461)', () => {
  it('wraps the technique rows so many icons do not get clipped', () => {
    const container = renderManualTooltip();
    expect(container.querySelectorAll('[data-technique]').length).toBeGreaterThan(10);
    // Wrapping is what prevents the rightmost icons being clipped by the
    // Paper's overflow:hidden once the row exceeds its maxWidth.
    expect(countFlexWrapRules()).toBeGreaterThan(0);
  });
});
