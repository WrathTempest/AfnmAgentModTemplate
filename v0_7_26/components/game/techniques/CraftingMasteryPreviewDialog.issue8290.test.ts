/**
 * Regression coverage for issue #8290:
 *   "In the case of overwriting masteries for crafting actions, they always
 *    cost the most expensive elixir regardless of the mastery realm, which
 *    is not the case for techs, where overwriting a BF mastery costs a BF
 *    crystal and so on."
 *
 * Background:
 *   The technique mastery overwrite dialog (`MasteryPreviewDialog.tsx`) keys
 *   the upgrade item off the *mastery slot* realm (`preview.realm`) and walks
 *   ascending realms when summing held items, so a player at realm VII
 *   (World Shaping) overwriting a BF slot is charged for a BF crystal and
 *   can pay with any higher-tier crystal they hold.
 *
 *   The crafting equivalent used to key the upgrade item off the *player's*
 *   realm (`actualRealm`), so the same player overwriting a BF slot was
 *   charged a World Shaping Condensed Qi Elixir instead of a BF one. The
 *   most expensive elixir regardless of which slot they were overwriting.
 *
 * The fix is in `CraftingMasteryPreviewDialog`: the upgrade item is now
 * looked up by `preview.realm` (matching the technique `MasteryPreviewDialog`
 * behaviour), and the held-count walks ascending realms so the player can
 * pay with their higher-realm elixir.
 *
 * This test renders the dialog with `preview.realm = 'bodyForging'` and
 * `actualRealm = 'worldShaping'`, then asserts the rendered tooltip names
 * the *Body Forging* Condensed Qi Elixir (tier I), not the player's
 * World Shaping elixir (tier VII). The test FAILS on the old code (which
 * keyed off `actualRealm`) and PASSES on the fix.
 */

import { describe, it, expect, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import type { RootState } from '../../../store';
import { rootReducer } from '../../../store';
import { CraftingMasteryPreviewDialog } from './CraftingMasteryPreviewDialog';
import playerReducer from '../../../store/slices/playerSlice';
import inventoryReducer from '../../../store/slices/inventorySlice';
import breakthroughReducer from '../../../store/slices/breakthroughSlice';
import gameDataReducer from '../../../store/slices/gameDataSlice';

// Stub out the audio hook so the dialog can render without a provider.
vi.mock('../../audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

// Stub GameTooltip / GameTooltipBox / TooltipLine so the dialog renders its
// provider output inline (GameTooltip normally mounts a portal which SSR
// would leave empty).
vi.mock('../../tooltip/GameTooltip', () => ({
  GameTooltip: ({
    provider,
    children,
  }: {
    provider: () => React.ReactNode;
    children: React.ReactNode;
  }) => createElement('div', null, provider(), children),
}));

vi.mock('../../tooltip/GameTooltipBox', () => ({
  GameTooltipBox: ({ children }: { children: React.ReactNode }) =>
    createElement('div', null, children),
}));

vi.mock('../../tooltip/TooltipLine', () => ({
  TooltipLine: ({ children }: { children: React.ReactNode }) =>
    createElement('div', null, children),
}));

vi.mock('../GameDialog', () => ({
  GameDialog: ({ children }: { children: React.ReactNode }) => createElement('div', null, children),
}));

vi.mock('../../mui/GameIconButton', () => ({
  GameIconButton: () => null,
}));

const buildStore = (overrides: Partial<RootState['player']['player']> = {}) => {
  const playerSliceInitial = playerReducer(undefined, { type: '@@INIT' } as never);
  const player = {
    ...playerSliceInitial.player,
    realm: 'worldShaping' as const,
    realmOverride: 'worldShaping' as const,
    realmProgress: 'Late' as const,
    qi: 999999999,
    ...overrides,
  };
  return configureStore({
    reducer: rootReducer,
    preloadedState: {
      player: { ...playerSliceInitial, player },
      gameData: gameDataReducer(undefined, { type: '@@INIT' } as never),
      inventory: inventoryReducer(undefined, { type: '@@INIT' } as never),
      breakthrough: breakthroughReducer(undefined, { type: '@@INIT' } as never),
    } as unknown as RootState,
  });
};

const makePreview = (realm: 'bodyForging' | 'worldShaping' | 'lifeFlourishing') => ({
  realm,
  masteries: [
    {
      mastery: {
        kind: 'effect' as const,
        rarity: 'qitouched' as const,
        effects: [],
      },
      known: { name: 'placeholder', tier: 'qitouched' as const },
      canSelect: true,
    },
  ],
});

const makeTechnique = () =>
  ({
    technique: 'Siphon Qi',
    mastery: [
      { name: 'placeholder-bf', tier: 'qitouched' },
      { name: 'placeholder-mo', tier: 'qitouched' },
      { name: 'placeholder-qc', tier: 'qitouched' },
      { name: 'placeholder-cf', tier: 'qitouched' },
      { name: 'placeholder-pc', tier: 'qitouched' },
      { name: 'placeholder-lf', tier: 'qitouched' },
      { name: 'placeholder-ws', tier: 'qitouched' },
    ],
  }) as unknown as Parameters<typeof CraftingMasteryPreviewDialog>[0]['technique'];

describe('CraftingMasteryPreviewDialog upgrade-item cost (issue #8290)', () => {
  it('charges the Body Forging elixir when the player is at World Shaping but the slot is BF', () => {
    const store = buildStore();
    const markup = renderToStaticMarkup(
      createElement(
        Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
        { store },
        createElement(CraftingMasteryPreviewDialog, {
          preview: makePreview('bodyForging'),
          technique: makeTechnique(),
          actualRealm: 'worldShaping',
          renderMastery: () => null,
          onClose: () => {},
        }),
      ),
    );

    // The mastery slot is Body Forging (tier I). The dialog must name the
    // Body Forging Condensed Qi Elixir, NOT the player's World Shaping one.
    expect(
      markup,
      "Issue #8290: overwriting a BF crafting mastery must charge a BF Condensed Qi Elixir, not the player's realm elixir",
    ).toContain('Condensed Qi Elixir (I)');
    expect(markup).not.toContain('Condensed Qi Elixir (VII)');
  });

  it('charges the mastery-slot realm elixir (Life Flourishing) when the player is at Soul Transference', () => {
    const store = buildStore({ realm: 'soulAscension', realmOverride: 'soulAscension' });
    const markup = renderToStaticMarkup(
      createElement(
        Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
        { store },
        createElement(CraftingMasteryPreviewDialog, {
          preview: makePreview('lifeFlourishing'),
          technique: makeTechnique(),
          actualRealm: 'soulAscension',
          renderMastery: () => null,
          onClose: () => {},
        }),
      ),
    );

    // The mastery slot is Life Flourishing (tier VI). The dialog must name the
    // Life Flourishing Condensed Qi Elixir, NOT the player's Soul Transference
    // one (tier IX).
    expect(
      markup,
      "Issue #8290: overwriting a Life Flourishing slot must charge a Life Flourishing elixir, not the player's realm elixir",
    ).toContain('Condensed Qi Elixir (VI)');
    expect(markup).not.toContain('Condensed Qi Elixir (IX)');
  });
});
