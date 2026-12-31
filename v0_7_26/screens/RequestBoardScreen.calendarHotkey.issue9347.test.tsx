// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { createElement } from 'react';
import { nineMountainSectName } from '../data/locations/locationNames';
import { RequestBoardScreen } from './RequestBoardScreen';
import { KeybindingContext } from '../components/hooks/keybinding/KeybindingContext';
import type { KeybindingContextProps } from '../components/hooks/keybinding/KeybindingContext';

vi.mock('react-redux', async (importOriginal) => {
  const actual = await importOriginal();
  const fakeDispatch = () => {};
  const fakeState: Record<string, unknown> = {
    location: {
      current: nineMountainSectName,
      locations: {
        [nineMountainSectName]: {
          buildingState: {
            requestBoard: {
              kind: 'requestBoard',
              requests: [],
              accepted: [],
            },
          },
        },
      },
    },
    player: { player: { realm: 'meridianOpening' }, numStancesSeen: 0, lastSeenCraftingLoadoutLength: -1 },
    gameEvent: {},
    breakthrough: {},
    quest: {},
    quests: { quests: [] },
    calendar: { year: 0, month: 0, day: 0 },
    month: { completedEvents: [] },
    gameData: { flags: {} },
    inventory: { favour: 0 },
    characters: {},
    tutorial: {},
    screen: { screen: 'location' },
    settings: { fontSize: 16 },
  };
  return {
    ...(actual as Record<string, unknown>),
    useDispatch: () => fakeDispatch,
    useSelector: (selector: (state: typeof fakeState) => unknown) => selector(fakeState),
    useStore: () => ({ getState: () => fakeState }),
  };
});

vi.mock('../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

vi.mock('../components/hooks/useDiscordPresence', () => ({
  useDiscordPresence: () => {},
}));

vi.mock('../components/mui/BackgroundImage', () => ({
  default: () => null,
}));

let capturedPlayerKeybindingPriority: number | undefined;

vi.mock('../components/game/PlayerComponent', () => ({
  default: (props: { keybindingPriority?: number }) => {
    capturedPlayerKeybindingPriority = props.keybindingPriority;
    return createElement('div', { 'data-testid': 'player-mock' });
  },
}));

const renderRequestBoard = () => {
  const keybindings: KeybindingContextProps = {
    registerScope: () => 'stub',
    unregisterScope: () => {},
    printScopes: () => {},
  };

  render(
    createElement(
      KeybindingContext.Provider,
      { value: keybindings },
      createElement(RequestBoardScreen),
    ),
  );
};

afterEach(() => {
  cleanup();
  capturedPlayerKeybindingPriority = undefined;
});

describe('RequestBoardScreen calendar hotkey (issue #9347)', () => {
  it('passes keybindingPriority to PlayerComponent at or above the request-board dialog scope', () => {
    renderRequestBoard();

    expect(capturedPlayerKeybindingPriority).toBeDefined();
    expect(capturedPlayerKeybindingPriority ?? 0).toBeGreaterThanOrEqual(1);
  });
});
