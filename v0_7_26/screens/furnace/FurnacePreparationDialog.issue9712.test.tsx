// @vitest-environment jsdom
import React, { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../../store';
import { FurnacePreparationDialog } from './FurnacePreparationDialog';
import { getFurnaceScaledStat, getTierMultiplier } from './furnaceRecipeData';
import { controlCondition } from '../../data/crafting/conditions';
import { resonanceHarmony } from '../../harmony/resonance';
import { PlayerEntitiesProvider } from '../../components/contexts/playerEntities/PlayerEntitiesContext';

vi.mock('../../components/game/GameDialog', () => ({
  GameDialog: ({ children }: { children: React.ReactNode }) =>
    createElement('div', { 'data-testid': 'game-dialog' }, children),
}));

vi.mock('../../components/mui/GameButton', () => ({
  GameButton: ({ children }: { children: React.ReactNode }) =>
    createElement('button', null, children),
}));

vi.mock('../../components/mui/GameIconButton', () => ({
  GameIconButton: ({ children }: { children: React.ReactNode }) =>
    createElement('button', null, children),
}));

vi.mock('../../components/mui/ThemeProvider', () => ({
  OldPaper: ({ children }: { children: React.ReactNode }) =>
    createElement('div', null, children),
}));

vi.mock('../../components/tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: { children: React.ReactNode }) =>
    createElement(React.Fragment, null, children),
}));

vi.mock('../../components/tooltip/GameTooltipBox', () => ({
  GameTooltipBox: ({ children }: { children: React.ReactNode }) =>
    createElement('div', null, children),
}));

vi.mock('../../components/tooltip/TooltipLine', () => ({
  TooltipLine: ({ children }: { children: React.ReactNode }) =>
    createElement('div', null, children),
}));

vi.mock('../../components/tooltip/RecipeConditionEffectTooltip', () => ({
  RecipeConditionEffectTooltip: () => null,
}));

vi.mock('../../components/tooltip/tooltipUtils', () => ({
  parseTooltipLine: (s: string) => s,
}));

vi.mock('../../components/tooltip/AnimatedStars', () => ({
  AnimatedStars: () => null,
}));

vi.mock('../../components/hooks/useGameFlags', () => ({
  useGameFlags: () => ({ flags: {}, flagsJSON: '' }),
}));

vi.mock('../../util/createPlayerCraftingEntity', () => ({
  createPlayerCraftingEntity: () => ({
    realm: 'pillarCreation',
    image: 'player.png',
    stats: {
      maxpool: 1000,
      pool: 1000,
      maxtoxicity: 100,
      toxicity: 0,
      resistance: 0,
      itemEffectiveness: 0,
      control: 100,
      intensity: 100,
      critchance: 0,
      critmultiplier: 0,
      overcrit: 0,
      overcritCapBonus: 0,
      pillsPerRound: 0,
      pillReplication: 0,
      qiCostReduction: 0,
      qiCostPenalty: 0,
      stabilityCostReduction: 0,
      stabilityCostPenalty: 0,
      successChanceBonus: 0,
      poolCostFlat: 0,
      completionBoost: 0,
      perfectionBoost: 0,
      stabilityBoost: 0,
      qiBoost: 0,
    },
    skillBonus: 0,
    craftSkill: 0,
    equipment: [],
    techniques: [],
    buffs: [],
    messages: [],
    animations: [],
  }),
}));

vi.mock('../../util/deriveRecipeDifficulty', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../util/deriveRecipeDifficulty')>();
  return {
    ...actual,
    deriveRecipeDifficulty: () => ({
      completion: 15000,
      perfection: 15000,
      stability: 60,
      conditionType: controlCondition,
      harmonyType: 'resonance',
    }),
    estimateRecipeStars: (
      _recipe,
      _entity,
      _flags,
      complexityMultiplier: number = 1,
    ) => {
      // Returns large stars only when the tier multiplier is included.
      if (complexityMultiplier >= getTierMultiplier(12) * 0.9) {
        return { base: 4, perfect: 4 };
      }
      return { base: 1, perfect: 1 };
    },
  };
});

afterEach(() => {
  cleanup();
});

const renderDialog = (
  store: ReturnType<typeof makeStore>,
  selectedTier: number,
  selectedRecipeType = { id: 'resonance', harmonyType: 'resonance' as const },
) => {
  return render(
    createElement(
      Provider as unknown as React.ComponentType<{
        store: unknown;
        children?: React.ReactNode;
      }>,
      { store },
      createElement(PlayerEntitiesProvider, null, createElement(FurnacePreparationDialog, {
        selectedRecipeType,
        selectedTier,
        selectedCondition: controlCondition,
        onClose: () => {},
        onChallenge: () => {},
        onTierSelect: () => {},
        onConditionSelect: () => {},
        getMaxTierForRecipeType: () => 9999,
        getRecipeTypeTier: () => 0,
      })),
    ),
  );
};

const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });

describe('FurnacePreparationDialog difficulty reflects tier scaling (issue #9712)', () => {
  it('passes tier * harmony multiplier to estimateRecipeStars', () => {
    const store = makeStore();
    const tier = 12;
    const harmonyMult = resonanceHarmony.complexityMultiplier;
    const tierMult = getTierMultiplier(tier);
    const expectedCompletion = Math.round(
      Math.floor(15000 * tierMult) * harmonyMult,
    );

    const { getByText, container } = renderDialog(store, tier);

    expect(container.textContent).toContain(`Complexity${(expectedCompletion / 1000).toFixed(1)}K`);
    expect(getByText('(8)')).not.toBeNull();
    expect(container.textContent).not.toContain('(2)');
  });

  it('previewed completion already scales by tier and harmony', () => {
    const tier = 12;
    const recipeType = { id: 'resonance', harmonyType: 'resonance' as const };
    const harmonyMult = resonanceHarmony.complexityMultiplier;
    const baseCompletion = 15000;
    const expected = getFurnaceScaledStat(baseCompletion, tier, recipeType);
    expect(expected).toBe(
      Math.round(Math.floor(baseCompletion * getTierMultiplier(tier)) * harmonyMult),
    );
  });
});