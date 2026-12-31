// @vitest-environment jsdom
// Regression coverage for issue #9604.
import React, { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import type { PlayerEntity } from '../../types/entity';
import type { CharacterState } from '../../types/character';
import { hanWeiguangName } from '../../data/characters/roamingSeniors/hanWeiguangShared';
import { ReputationComponent } from './ReputationComponent';

vi.mock('react-redux', () => ({
  useSelector: (selector: (state: unknown) => unknown) => {
    const state = makeState();
    return selector(state);
  },
}));

vi.mock('../hooks/useGameFlags', () => ({
  useGameFlags: () => ({ flags: { hanWeiguangStory: 5 }, flagsJSON: '' }),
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

  const guild: { guildRanks?: Record<string, number>; guildApproval?: Record<string, number> } = {};

  const hanWeiguangState: CharacterState = {
    defIndex: 0,
    locationCycleIndex: 0,
    locationCountdown: 0,
    didEncounter: false,
    beaten: false,
    doneBreakthroughEncounter: false,
    doneBreakthroughInteraction: false,
    encounterCooldowns: {},
    sparCooldown: 0,
    approval: 0,
    relationshipIndex: 1,
    seenRelationshipProgressEvent: false,
    giftedKeys: [],
    challengeCooldown: 0,
    patrolCooldown: 0,
    tradeCooldown: 0,
    followCooldown: 0,
    aidBreakthroughCooldown: 0,
    dualCultivationCooldown: 0,
    customCooldowns: {},
  };

  return {
    player: { player },
    guild,
    characters: { characterData: { [hanWeiguangName]: hanWeiguangState } },
    location: { current: '' },
    gameData: {},
    fallenStar: {},
    breakthrough: { lifeFlourishing: { manifestation: undefined } },
  };
}

afterEach(cleanup);

describe('ReputationComponent: relationship tier with requiredApproval 0 (issue #9604)', () => {
  it('renders without throwing when a character tier has requiredApproval: 0', () => {
    expect(() =>
      render(wrapWithTheme(createElement(ReputationComponent)) as React.ReactElement),
    ).not.toThrow();
  });
});
