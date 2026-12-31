// @vitest-environment jsdom
import { configureStore } from '@reduxjs/toolkit';
import { cleanup, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, expect, it, vi } from 'vitest';
import { isValidElement, type ReactNode } from 'react';
import { rootReducer } from '../../store';
import type { GameTooltipProps } from '../../types/components';
import { StatisticsComponent } from './StatisticsComponent';
import { GameTooltipContext, INLINE_TOOLTIP_CONTEXT } from '../tooltip/tooltipContext';
import { KeyStateContext } from '../hooks/keybinding/KeybindingContext';

const captured = vi.hoisted(() => new Map<string, () => ReactNode>());
vi.mock('../tooltip/GameTooltip', () => ({
  GameTooltip: ({ provider, children }: GameTooltipProps) => {
    const content = provider();
    if (isValidElement<{ children: ReactNode[] }>(content)) {
      const detail = content.props.children?.[1];
      if (isValidElement<{ stat?: string }>(detail) && detail.props.stat) {
        captured.set(detail.props.stat, provider);
      }
    }
    return children;
  },
}));
vi.mock('../hooks/usePlayerCombatEntities', async () => {
  const { defaultCombatEntity, defaultCraftingEntity } =
    await import('../tooltip/defaultCraftingState');
  return {
    usePlayerCombatEntities: () => ({
      getPlayerCombatEntity: () => defaultCombatEntity,
      getPlayerCraftingEntity: () => defaultCraftingEntity,
    }),
  };
});
vi.mock('../audio/usePlaySfx', () => ({ usePlaySfx: () => () => {} }));
vi.mock('./EquipmentComponent', () => ({ EquipmentComponent: () => null }));
vi.mock('./PlayerImageComponent', () => ({ default: () => null }));
vi.mock('./CustomImageUploadDialog', () => ({ CustomImageUploadDialog: () => null }));
vi.mock('./SectRankLabel', () => ({ SectRankLabel: () => null }));
afterEach(() => {
  cleanup();
  captured.clear();
});

it('renders the Statistics eyes tooltip with separate combat and crafting stats and effects', () => {
  const state = rootReducer(undefined, { type: '@@INIT' });
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      ...state,
      player: {
        ...state.player,
        player: {
          ...state.player.player,
          physicalStats: { ...state.player.player.physicalStats, eyes: 23 },
        },
      },
      breakthrough: {
        ...state.breakthrough,
        bodyForging: {
          forging: {
            count: 1,
            forgedStats: {
              eyes: true,
              meridians: false,
              dantian: false,
              muscles: false,
              digestion: false,
              flesh: false,
            },
          },
        },
      },
    },
  });
  const view = render(
    <Provider store={store}>
      <StatisticsComponent />
    </Provider>,
  );
  const provider = captured.get('eyes');
  expect(provider).toBeDefined();
  view.unmount();
  const content = provider?.();
  const main = isValidElement<{ children: ReactNode[] }>(content)
    ? content.props.children[0]
    : null;
  const tooltip = render(
    <Provider store={store}>
      <KeyStateContext.Provider value={{ keyDown: {} }}>
        <GameTooltipContext.Provider value={INLINE_TOOLTIP_CONTEXT}>
          {main}
        </GameTooltipContext.Provider>
      </KeyStateContext.Provider>
    </Provider>,
  );
  const current = tooltip.getByText('Current').parentElement?.nextElementSibling;
  expect(current?.textContent).toContain('Crit Chance: +32.5%');
  expect(current?.textContent).toContain('Overcrit: +5%');
  expect(current?.textContent).not.toContain('Crit Multiplier');
  expect(tooltip.getAllByRole('separator')).toHaveLength(2);
  for (const label of ['Combat', 'Crafting']) {
    const rows = tooltip.getByRole('heading', { name: label }).parentElement?.nextElementSibling;
    expect(rows?.textContent).toContain('Crit Multiplier:');
    expect(rows?.textContent).not.toContain(`(${label})`);
    expect(rows?.textContent).not.toContain('Crit Chance');
    expect(rows?.textContent).not.toContain('Overcrit');
    expect(rows?.nextElementSibling?.textContent).toContain('Every 9 crits');
  }
});
