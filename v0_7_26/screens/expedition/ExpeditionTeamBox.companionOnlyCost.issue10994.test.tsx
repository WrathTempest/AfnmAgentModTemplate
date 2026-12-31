// @vitest-environment jsdom
// Regression test for issue #10994: companion-only join cost must match self-lead cost.
import React, { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer, type RootState } from '../../store';
import { ExpeditionTeamBox } from './ExpeditionTeamBox';
import { expeditionBaseCost } from '../../types/expedition';
import { realmScaling } from '../../types/realm';
import { formatNumber, parseFormattedNumber } from '../../util/formatNumber';
import type { ExpeditionTeam } from '../../types/expedition';
import '../../mod/registerModComponents';

vi.mock('../../components/game/GameDialog', () => ({
  GameDialog: ({ children }: { children: React.ReactNode }) =>
    createElement('div', { 'data-testid': 'game-dialog' }, children),
}));

vi.mock('../../components/tutorial/TutorialWrapper', () => ({
  default: ({ children }: { children: React.ReactNode }) =>
    createElement(React.Fragment, null, children),
}));

vi.mock('../../components/tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: { children: React.ReactNode }) =>
    createElement(React.Fragment, null, children),
}));

vi.mock('../../components/tooltip/GameTooltipBox', () => ({
  GameTooltipBox: ({ children }: { children: React.ReactNode }) =>
    createElement('div', null, children),
}));

vi.mock('../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

vi.mock('../../util/createPlayerCombatEntity', () => ({
  createPlayerCombatEntity: () => ({}),
}));

vi.mock('../../util/companionProgression', () => ({
  getPlayerCompanionProgression: () => ({ capacity: 0, current: 0 }),
}));

vi.mock('../../util/isCharacterInParty', () => ({
  getActivePartyMembers: () => [],
}));

vi.mock('../../util/isCompanionTeamMember', () => ({
  isCompanionTeamMember: () => true,
}));

vi.mock('./BuffAndRoleDisplay', () => ({
  BuffAndRoleDisplay: () => null,
}));

vi.mock('../../data/locations/locations', () => ({
  locationMap: {
    'Heavenly Sword Sect': {
      name: 'Heavenly Sword Sect',
      buildings: [
        {
          kind: 'expedition',
          name: 'Tai Kong',
          teamCount: 3,
          realm: 'pillarCreation',
        },
      ],
    },
  },
}));

const companionOnlyTeam: ExpeditionTeam = [
  { name: 'Companion A', displayName: 'Companion A', buff: undefined, role: { role: 'fighter', rarity: 'mundane' } },
  { name: 'Companion B', displayName: 'Companion B', buff: undefined, role: { role: 'fighter', rarity: 'mundane' } },
  { name: 'Companion C', displayName: 'Companion C', buff: undefined, role: { role: 'fighter', rarity: 'mundane' } },
  { name: 'Mountain Guardian', displayName: 'Mountain Guardian', buff: undefined, role: { role: 'fighter', rarity: 'mundane' } },
];

vi.mock('./TeamMembersDisplay', () => ({
  TeamMembersDisplay: ({
    onTeamDisplay,
  }: {
    onTeamDisplay: (team: ExpeditionTeam) => void;
  }) => {
    React.useEffect(() => {
      onTeamDisplay(companionOnlyTeam);
    }, []);
    return null;
  },
}));

const makeStore = () => {
  const preloadedState = {
    gameData: { flags: { expeditionTeamTutorial: 1 }, mapExploration: {} },
    player: {
      player: {
        forename: 'Test',
        surname: 'Player',
        hp: 1000,
        maxHp: 1000,
        realm: 'pillarCreation',
        realmProgress: 'Late',
      },
    },
    inventory: { money: 1_000_000_000 },
    location: { current: 'Heavenly Sword Sect', locations: {} },
    calendar: { year: 1100, month: 11, day: 13 },
    gameEvent: { gameEvent: undefined },
    characters: { characters: {}, parties: {}, relationships: {} },
    breakthrough: {},
  } as unknown as RootState;

  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });
};

const findDisplayedCost = (container: HTMLElement): number | null => {
  const goldNodes = container.querySelectorAll<HTMLElement>(
    'p.MuiTypography-root[style*="color: gold"], p.MuiTypography-root[style*="color:gold"]',
  );
  for (const node of Array.from(goldNodes)) {
    const text = node.textContent?.trim() ?? '';
    if (!text) continue;
    const parsed = parseFormattedNumber(text);
    if (Number.isFinite(parsed) && parsed > 0) {
      return parsed;
    }
  }
  const candidates = container.querySelectorAll<HTMLElement>('p.MuiTypography-root');
  for (const node of Array.from(candidates)) {
    const text = node.textContent?.trim() ?? '';
    if (!text || text.includes('Cost:') || text.includes('Loot')) continue;
    const parsed = parseFormattedNumber(text);
    if (Number.isFinite(parsed) && parsed > 1000) {
      return parsed;
    }
  }
  return null;
};

afterEach(cleanup);

describe('ExpeditionTeamBox companion-only cost (issue #10994)', () => {
  it('charges the same per-person share for a companion-only team as the self-lead option', () => {
    const store = makeStore();
    const setExpeditionTeam = vi.fn();

    const { container, getByText } = render(
      <Provider store={store}>
        <ExpeditionTeamBox
          setExpeditionTeam={setExpeditionTeam}
          expeditionName="Tai Kong"
          rngKey={1}
          index={0}
        />
      </Provider>,
    );

    act(() => {
      getByText('Join Group').click();
    });

    const baseCost = Math.floor(expeditionBaseCost * (realmScaling.pillarCreation + 0.4));
    const contributingCompanionCount = companionOnlyTeam.filter(
      (member) => member.name !== 'Mountain Guardian',
    ).length;
    const expectedRaw = Math.round(baseCost / (contributingCompanionCount + 1));
    const unfilteredRaw = Math.round(baseCost / (companionOnlyTeam.length + 1));
    // formatNumber may round half-units (e.g. 293125 -> "293.13K" -> 293130), so round-trip.
    const expectedCost = parseFormattedNumber(formatNumber(expectedRaw));
    const unfilteredCost = parseFormattedNumber(formatNumber(unfilteredRaw));

    const displayed = findDisplayedCost(container);
    expect(displayed, 'expected the enter-this-group dialog to render a numeric cost').not.toBeNull();
    expect(expectedCost).not.toBe(unfilteredCost);

    expect(displayed).toBe(expectedCost);
    expect(displayed).not.toBe(unfilteredCost);
  });
});
