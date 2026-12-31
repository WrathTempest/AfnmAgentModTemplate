// @vitest-environment jsdom
import { configureStore } from '@reduxjs/toolkit';
import { act, cleanup, render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { Provider } from 'react-redux';
import { afterEach, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { gameFlowQuerySchema } from '../../../shared/gameMcp';
import { PlayerEntitiesProvider } from '../../components/contexts/playerEntities/PlayerEntitiesContext';
import { harmonyComplexity } from '../../data/tournament/tournamentCraftRound';
import { availablePills } from '../../data/tournament/tournamentPills';
import { listGameFlows, runGameFlow } from '../../mcp/gameFlows';
import { rootReducer } from '../../store';
import type { TournamentPillId } from '../../types/tournament';
import { TournamentCraftChallengeDialog } from './TournamentCraftChallengeDialog';

vi.mock('../../components/game/GameDialog', () => ({
  GameDialog: ({ children }: { children: ReactNode }) => <dialog open>{children}</dialog>,
}));
vi.mock('../../components/mui/GameButton', () => ({
  GameButton: ({ children }: { children: ReactNode }) => <button>{children}</button>,
}));
vi.mock('../../components/tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: { children: ReactNode }) => children,
}));
vi.mock('../../components/audio/usePlaySfx', () => ({ usePlaySfx: () => () => {} }));
vi.mock('../../components/game/recipes/CraftingLoadoutSelector', () => ({ default: () => null }));

let now = Date.now();
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function prepare(offered: TournamentPillId[]) {
  Object.defineProperty(HTMLElement.prototype, 'checkVisibility', {
    configurable: true,
    value: () => true,
  });
  const clock = vi.spyOn(Date, 'now');
  const initial = rootReducer(undefined, { type: 'test/init' });
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      ...initial,
      player: {
        ...initial.player,
        player: { ...initial.player.player, craftingLoadout: ['Wait'] },
      },
    },
  });
  const onBegin = vi.fn();
  render(
    <Provider store={store}>
      <PlayerEntitiesProvider>
        <TournamentCraftChallengeDialog
          complexity={harmonyComplexity(1, 1)}
          opponent={{ harmony: 'forge', quality: 2 }}
          opponentName="Opponent"
          offered={offered}
          held={{}}
          onBegin={onBegin}
          onConcede={vi.fn()}
          onCancel={vi.fn()}
        />
      </PlayerEntitiesProvider>
    </Provider>,
  );
  const list = JSON.parse(listGameFlows(gameFlowQuerySchema.parse({})).text);
  expect(list.data['0'].name).toBe('tournament_craft_preparation');
  const id = z.string().parse(list.data['0'].id);
  const inspect = () => JSON.parse(listGameFlows(gameFlowQuerySchema.parse({ id })).text);
  return {
    inspect,
    onBegin,
    run(input: Record<string, unknown>, dryRun = false) {
      const revision = z.string().parse(inspect().revision);
      now += 500;
      clock.mockReturnValue(now);
      return runGameFlow({ id, revision, input, dryRun });
    },
  };
}

it('validates tournament choices, updates the selected pill and starts with the selection', () => {
  const { inspect, onBegin, run } = prepare(['damage', 'protection']);
  expect(inspect().state).toMatchObject({ harmony: 'formless', pill: 'damage', requiredTier: 2 });
  expect(run({ harmony: 'forge' }).isError).toBe(true);
  expect(run({ pill: 'recover' }).isError).toBe(true);
  expect(run({ pill: 'protection', start: true }, true).isError).not.toBe(true);
  expect(onBegin).not.toHaveBeenCalled();
  expect(inspect().state.pill).toBe('damage');

  act(() => {
    expect(run({ pill: 'protection' }).isError).not.toBe(true);
  });
  expect(inspect().state.pill).toBe('protection');
  expect(run({ harmony: 'formless', start: true }).isError).not.toBe(true);
  expect(onBegin).toHaveBeenCalledWith('formless', 'protection');
});

it('starts a final round with the normal fallback when there are no offered pills', () => {
  const { onBegin, run } = prepare([]);
  expect(run({ pill: 'damage', start: true }).isError).toBe(true);
  expect(run({ start: true }).isError).not.toBe(true);
  expect(onBegin).toHaveBeenCalledWith('formless', availablePills(['crafting'])[0]);
});
