// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { createElement } from 'react';
import { crystalShoreName } from '../data/locations/locationNames';
import { RequestBoardScreen } from './RequestBoardScreen';
import { KeybindingContext } from '../components/hooks/keybinding/KeybindingContext';
import type { KeybindingContextProps } from '../components/hooks/keybinding/KeybindingContext';

const STUB_QUEST_NAMES = ['quest_one', 'quest_two', 'quest_three', 'quest_four', 'quest_five'];

vi.mock('../data/quests/quests', () => ({
  questMap: Object.fromEntries(
    [
      'quest_one',
      'quest_two',
      'quest_three',
      'quest_four',
      'quest_five',
    ].map((name) => [
      name,
      {
        name,
        category: 'requestBoard',
        description: { key: `desc_${name}`, params: {} },
        steps: [],
        rewards: [],
      },
    ]),
  ),
}));

vi.mock('react-redux', async (importOriginal) => {
  const actual = await importOriginal();
  const requestsList = [
    { quest: 'quest_one' },
    { quest: 'quest_two' },
    { quest: 'quest_three' },
    { quest: 'quest_four' },
    { quest: 'quest_five' },
  ];

  const fakeState: Record<string, unknown> = {
    location: {
      current: crystalShoreName,
      locations: {
        [crystalShoreName]: {
          buildingState: {
            requestBoard: {
              kind: 'requestBoard',
              requests: requestsList,
              accepted: [
                {
                  quest: 'quest_three',
                  condition: '1',
                  rarity: 'mundane',
                  acceptedFromLocation: crystalShoreName,
                },
              ],
            },
          },
        },
      },
    },
    player: { player: { realm: 'meridianOpening' }, numStancesSeen: 0, lastSeenCraftingLoadoutLength: -1 },
    gameEvent: {},
    breakthrough: {},
    quest: {},
    quests: { quests: [{ name: 'quest_three', seenUpTo: 0, completed: [], killTally: {}, raidsComplete: 0 }] },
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
    useDispatch: () => () => {},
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

vi.mock('../components/game/PlayerComponent', () => ({
  default: () => createElement('div', { 'data-testid': 'player-mock' }),
}));

const renderRequestBoard = () => {
  const keybindings: KeybindingContextProps = {
    registerScope: () => 'stub',
    unregisterScope: () => {},
    printScopes: () => {},
  };

  return render(
    createElement(
      KeybindingContext.Provider,
      { value: keybindings },
      createElement(RequestBoardScreen),
    ),
  );
};

const readCardOrder = (container: HTMLElement): string[] => {
  return Array.from(container.querySelectorAll('[data-quest-name]')).map(
    (el) => el.getAttribute('data-quest-name') ?? '',
  );
};

afterEach(() => {
  cleanup();
});

describe('RequestBoardScreen card order (issue #11025)', () => {
  it('keeps quest cards in their original list position after one is accepted', () => {
    const { container } = renderRequestBoard();
    const renderedOrder = readCardOrder(document.body);

    // The accepted request ("quest_three") sits in the middle of the board's
    // offer list. The board must render every card in that same order so the
    // player can rely on mouse position when ctrl-clicking multiple missions.
    expect(renderedOrder).toEqual([
      'quest_one',
      'quest_two',
      'quest_three',
      'quest_four',
      'quest_five',
    ]);
    expect(STUB_QUEST_NAMES).toContain('quest_three');
  });
});
