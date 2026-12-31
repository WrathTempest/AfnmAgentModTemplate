// @vitest-environment jsdom
import React, { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import type { PlayerEntity } from '../../types/entity';
import { ReputationComponent } from './ReputationComponent';

vi.mock('react-redux', () => ({
  useSelector: (selector: (state: unknown) => unknown) => selector(makeState()),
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

vi.mock('../audio/usePlaySfx', () => ({
  usePlaySfx: () => vi.fn(),
}));

const wrapWithTheme = (child: React.ReactNode): React.ReactNode =>
  createElement(ThemeProvider, { theme: createTheme() }, child);

function makeState(): unknown {
  const player: PlayerEntity = {
    reputation: {
      'Nine Mountain Sect': 0,
      'Shen Henda City': 3,
    },
  } as unknown as PlayerEntity;

  return {
    player: { player },
    guild: { guildRanks: {}, guildApproval: {} },
    characters: { characterData: {} },
    location: { current: '' },
    gameData: {},
    fallenStar: {},
    breakthrough: { lifeFlourishing: { manifestation: undefined } },
  };
}

afterEach(cleanup);

describe('ReputationComponent: clickable entries (issue #10517)', () => {
  it('fires onSelect with the entry location key when a Locations entry is clicked', () => {
    const onSelect = vi.fn();
    const { getByText } = render(
      wrapWithTheme(createElement(ReputationComponent, { onSelect })) as React.ReactElement,
    );

    fireEvent.click(getByText('Nine Mountain Sect'));

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith('Nine Mountain Sect');
  });

  it('does not fire onSelect when no handler is supplied', () => {
    const { getByText } = render(
      wrapWithTheme(createElement(ReputationComponent)) as React.ReactElement,
    );

    expect(() => fireEvent.click(getByText('Nine Mountain Sect'))).not.toThrow();
  });
});
