// @vitest-environment jsdom
// Regression coverage for issue #9561: "Can't open Reputation tab after maxing all 3 faction's rank".
import React, { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import type { PlayerEntity } from '../../types/entity';
import { celadonFlameBrewersName } from '../../data/locations/locationNames';
import { ReputationComponent } from './ReputationComponent';

vi.mock('react-redux', () => ({
  useSelector: (selector: (state: unknown) => unknown) => {
    const state = makeState();
    return selector(state);
  },
}));

vi.mock('../hooks/useGameFlags', () => ({
  useGameFlags: () => ({ flags: {}, flagsJSON: '' }),
}));

vi.mock('../hooks/useUnlockedLocations', () => ({
  useUnlockedLocations: () => ({ get: () => ({ locations: [], names: new Set<string>() }) }),
}));

vi.mock('../tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock('../tooltip/GameTooltipBox', () => ({
  GameTooltipBox: ({ children }: { children: React.ReactNode }) => children,
}));

const wrapWithTheme = (child: React.ReactNode): React.ReactNode =>
  createElement(ThemeProvider, { theme: createTheme() }, child);

function makeState(): unknown {
  const player: PlayerEntity = {
    reputation: {},
  } as unknown as PlayerEntity;

  const guild: { guildRanks?: Record<string, number>; guildApproval?: Record<string, number> } = {
    guildRanks: {
      [celadonFlameBrewersName]: 5,
    },
    guildApproval: {
      [celadonFlameBrewersName]: 10,
    },
  };

  return {
    player: { player },
    guild,
    characters: { characterData: {} },
    location: { current: '' },
    gameData: {},
    fallenStar: {},
    breakthrough: { lifeFlourishing: { manifestation: undefined } },
  };
}

afterEach(cleanup);

describe('ReputationComponent: maxed guild rank (issue #9561)', () => {
  it('renders without throwing when a guild rank exceeds the highest reputationToPromote key', () => {
    expect(() =>
      render(wrapWithTheme(createElement(ReputationComponent)) as React.ReactElement),
    ).not.toThrow();
  });

  it('does not throw for every faction at its max rank', () => {
    const state = makeState() as {
      guild: { guildRanks: Record<string, number>; guildApproval: Record<string, number> };
    };
    state.guild.guildRanks = {
      'Immortal Fang Society': 5,
      'Celadon Flame Brewers': 5,
      'Star Observers': 4,
    };
    state.guild.guildApproval = {
      'Immortal Fang Society': 15,
      'Celadon Flame Brewers': 10,
      'Star Observers': 30,
    };

    const err = vi.fn();
    const originalError = console.error;
    console.error = (...args: unknown[]) => err(args);

    try {
      expect(() =>
        render(wrapWithTheme(createElement(ReputationComponent)) as React.ReactElement),
      ).not.toThrow();
    } finally {
      console.error = originalError;
    }
    expect(err).not.toHaveBeenCalled();
  });
});
