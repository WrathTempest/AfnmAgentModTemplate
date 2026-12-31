// @vitest-environment jsdom
/** Regression test for issue #9194: tournament craft reads quality from qualityTiers. */
import React, { createElement } from 'react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';

import { rootReducer } from '../../store';
import { setCraftResult } from '../../store/slices/crafting/craftingSlice';
import { beginCraftChallenge, initTournament } from '../../store/slices/tournamentSlice';
import { shenHendaBenchIII } from '../../data/tournament/configs/shenHendaBench';
import { TournamentCraftResultDialog } from './TournamentCraftResultDialog';
import { PlayerEntitiesProvider } from '../../components/contexts/playerEntities/PlayerEntitiesContext';

vi.mock('../../components/game/GameDialog', () => ({
  GameDialog: ({ children, title }: { children: React.ReactNode; title?: React.ReactNode }) =>
    createElement(
      'div',
      { 'data-testid': 'game-dialog' },
      createElement('span', { 'data-testid': 'game-dialog-title' }, title),
      children,
    ),
}));

vi.mock('../../components/mui/GameButton', () => ({
  GameButton: ({ children, onClick }: { children: React.ReactNode; onClick: () => void }) =>
    createElement('button', { onClick }, children),
}));

vi.mock('../../components/tooltip/AnimatedStars', () => ({
  AnimatedStars: () => null,
}));

vi.mock('../../components/tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: { children: React.ReactNode }) =>
    createElement('span', null, children),
}));

vi.mock('../../components/tooltip/GameTooltipBox', () => ({
  GameTooltipBox: ({ children }: { children: React.ReactNode }) =>
    createElement('div', null, children),
}));

vi.mock('../../components/tooltip/TooltipLine', () => ({
  TooltipLine: ({ children }: { children: React.ReactNode }) =>
    createElement('div', null, children),
}));

vi.mock('../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => undefined,
}));

vi.mock('./useTournament', () => ({
  useTournamentConfig: () => shenHendaBenchIII,
  useTournamentEntrants: () => [
    {
      name: 'OpponentName',
      displayName: 'Opponent Display',
      realm: 'qiCondensation',
      entityType: 'Enemy',
    } as never,
  ],
}));

vi.mock('../../data/tournament/tournamentEntrants', () => ({
  tournamentEntrants: () => [
    {
      name: 'OpponentName',
      displayName: 'Opponent Display',
      realm: 'qiCondensation',
      entityType: 'Enemy',
    },
  ],
  clearTournamentEntrants: () => undefined,
  entrant: (
    _field: unknown,
    id: string | undefined,
  ): { name: string; displayName: string } | undefined =>
    id === 'OpponentName'
      ? { name: 'OpponentName', displayName: 'Opponent Display' }
      : undefined,
}));

const buildStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
  });

const visibleText = (): string =>
  Array.from(document.body.querySelectorAll<HTMLElement>('*'))
    .map((el) => el.textContent ?? '')
    .filter((text) => text.length > 0)
    .join('\n');

afterEach(cleanup);

describe('TournamentCraftResultDialog (issue #9194): reads quality off qualityTiers', () => {
  it.each([
    [5, false], [6, true], [10, true],
  ] as const)('judges %i stars against a six-star mark and carries the actual quality forward', (qualityTiers, won) => {
    const store = buildStore();

    store.dispatch(
      initTournament({
        tournamentId: shenHendaBenchIII.id,
        seed: 1,
      }),
    );

    store.dispatch(
      beginCraftChallenge({
        roundIndex: 0,
        harmony: 'formless',
        pill: 'intensity',
        opponentKey: 'OpponentName',
        opponent: { harmony: 'forge', quality: 7 },
      }),
    );

    store.dispatch(
      setCraftResult({
        state: 'sublime',
        item: { name: 'Contest intensity Pill (Qi Condensation)', stacks: 1 },
        refund: [],
        qualityTiers,
      }),
    );

    const view = render(
      <Provider store={store}><PlayerEntitiesProvider>
        <TournamentCraftResultDialog />
      </PlayerEntitiesProvider></Provider>,
    );

    const text = visibleText();
    expect(text).toContain(won ? 'Round Won' : 'Round Lost');
    fireEvent.click(view.getByText('Continue'));
    expect(store.getState().tournament.pendingPlayerCraft).toMatchObject({
      playerWon: won,
      player: { quality: qualityTiers },
      pillStacks: qualityTiers,
    });
  });
});
