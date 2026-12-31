// @vitest-environment jsdom
import React from 'react';
import { createTheme, ThemeProvider } from '@mui/material';
import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { BounceLoadingText } from './BounceLoadingText';
import { LocationEnemiesCenterContent } from '../screens/worldMap/LocationEnemiesCenterContent';
import type { GameLocation } from '../types/location';

vi.mock('../util/unlockedLocations', () => ({
  getCachedUnlockedLocations: () => ({ names: new Set<string>() }),
}));
vi.mock('../util/translation', () => ({ t: (text: string) => text }));
vi.mock('../store/slices/questSlice', () => ({ getQuestCurrentStepFromIndex: vi.fn() }));
vi.mock('../util/killTally', () => ({ getKillCount: vi.fn() }));
vi.mock('../data/fallenStar/fallenStar', () => ({ fallenStars: [] }));

afterEach(cleanup);

it.each(['light', 'dark'] as const)('keeps loading text white in %s mode', (mode) => {
  const { getByLabelText } = render(
    <ThemeProvider theme={createTheme({ palette: { mode } })}>
      <BounceLoadingText text="Loading" />
    </ThemeProvider>,
  );
  expect(getComputedStyle(getByLabelText('Loading')).color).toBe('rgb(255, 255, 255)');
});

it('keeps the exploration label on a location icon white', () => {
  const location: GameLocation = {
    name: 'Colour regression fixture',
    description: '',
    image: '',
    icon: '',
    screenEffect: 'driftingLeaves',
    music: 'Sect',
    ambience: 'Wind',
    position: { x: 0, y: 0 },
    size: 'normal',
    enemies: [],
    unlocks: [],
  };
  location.unlocks.push({ location, distance: 1, exploration: 1, event: [] });
  const { getByText } = render(
    <LocationEnemiesCenterContent
      location={location}
      cullEnemies={[]}
      questsWithSteps={[]}
      currentStar={undefined}
      currentStarData={undefined}
      starQuests={[]}
      flags={{}}
    />,
  );
  expect(getComputedStyle(getByText('{percentage}% Explored')).color).toBe('rgb(255, 255, 255)');
});
