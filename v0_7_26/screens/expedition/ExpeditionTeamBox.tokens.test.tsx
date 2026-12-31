// @vitest-environment jsdom
import React, { useEffect } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { rootReducer } from '../../store';
import { addCharacterApproval } from '../../store/slices/charactersSlice';
import { advanceEvent } from '../../store/slices/event/eventSlice';
import { mountainGuardian } from '../../data/characters/mountainGuardian';
import { zhiwu } from '../../data/characters/zhiwu';
import type { ExpeditionTeam } from '../../types/expedition';
import { taiKongExpeditionToken } from '../../data/items/tokens/taiKongExpeditionToken';
import { ExpeditionTeamBox } from './ExpeditionTeamBox';

vi.mock('../../components/game/GameDialog', () => ({
  GameDialog: ({ children, onClose }: { children: React.ReactNode; onClose: () => void }) => (
    <div>
      {children}
      <button onClick={onClose}>Cancel departure</button>
    </div>
  ),
}));
vi.mock('../../components/tutorial/TutorialWrapper', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
vi.mock('../../components/audio/usePlaySfx', () => ({ usePlaySfx: () => () => {} }));
vi.mock('../../components/mui/GameButton', () => ({
  GameButton: ({
    children,
    disabled,
    onClick,
  }: {
    children: React.ReactNode;
    disabled?: boolean;
    onClick: () => void;
  }) => (
    <button disabled={disabled} onClick={onClick}>
      {children}
    </button>
  ),
}));
vi.mock('./BuffAndRoleDisplay', () => ({ BuffAndRoleDisplay: () => null }));
vi.mock('./TeamMembersDisplay', () => ({
  TeamMembersDisplay: ({ onTeamDisplay }: { onTeamDisplay: (team: ExpeditionTeam) => void }) => {
    useEffect(() => onTeamDisplay(displayedTeam), []);
    return null;
  },
}));

let displayedTeam: ExpeditionTeam = [];
const member = (name: string): ExpeditionTeam[number] => ({
  name,
  displayName: name,
  buff: undefined,
  role: { role: 'fighter', rarity: 'mundane' },
});

const setup = (
  options: {
    blocked?: boolean;
    money?: number;
    expeditionName?: string;
    followers?: string[];
  } = {},
) => {
  const initial = structuredClone(rootReducer(undefined, { type: 'test/init' }));
  for (const name of options.followers ?? []) addCharacterApproval(initial.characters, name, 0);
  const [primary, ...additional] = options.followers ?? [];
  initial.characters.followingCharacter = primary;
  initial.characters.followingRemainingMonths = primary ? 6 : undefined;
  initial.characters.additionalFollowingCharacters = additional.map((character) => ({
    character,
    remainingMonths: 6,
  }));
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      ...initial,
      player: { ...initial.player, player: { ...initial.player.player, realm: 'pillarCreation' } },
      inventory: { ...initial.inventory, money: options.money ?? 10_000_000 },
      location: { ...initial.location, current: 'Heavenly Sword Sect' },
      gameEvent: {
        ...initial.gameEvent,
        gameEvent: options.blocked ? { location: 'Heavenly Sword Sect', steps: [] } : undefined,
      },
    },
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
  });
  const view = render(
    <Provider store={store}>
      <ExpeditionTeamBox
        setExpeditionTeam={() => {}}
        expeditionName={options.expeditionName ?? 'Tai Kong'}
        rngKey={1}
        index={0}
      />
    </Provider>,
  );
  return { store, ...view };
};

afterEach(cleanup);

describe('expedition team tokens', () => {
  it.each([
    ['one hireling', ['Hireling A'], []],
    ['five hirelings', ['Hireling A', 'Hireling B', 'Hireling C', 'Hireling D', 'Hireling E'], []],
    [
      'a group with followers',
      ['Hireling A', mountainGuardian.name, zhiwu.name],
      [mountainGuardian.name, zhiwu.name],
    ],
    [
      'a group containing only followers',
      [mountainGuardian.name, zhiwu.name],
      [mountainGuardian.name, zhiwu.name],
    ],
  ])(
    'grants a fixed 9 tokens for %s and shows the reward before departure',
    (_label, names, followers) => {
      displayedTeam = names.map(member);
      const { store, getByText, getAllByText } = setup({ followers });
      expect(getAllByText('You gain 9 Tai Kong Expedition Token')).toHaveLength(1);
      expect(store.getState().inventory.items).not.toContainEqual(
        expect.objectContaining({ name: taiKongExpeditionToken.name }),
      );
      fireEvent.click(getByText('Join Group'));
      expect(getAllByText('You gain 9 Tai Kong Expedition Token')).toHaveLength(2);
      fireEvent.click(getByText('Confirm'));
      expect(store.getState().gameEvent.textHistory[0]?.text).toBe(
        `The disciple at the portal glances from you to the waiting group. "Going in together?" At your nod, he counts nine tokens into your palm. "Good. Look after each other in there."`,
      );
      expect(store.getState().inventory.items).not.toContainEqual(
        expect.objectContaining({ name: taiKongExpeditionToken.name }),
      );
      act(() => store.dispatch(advanceEvent()));
      expect(store.getState().inventory.items).toContainEqual(
        expect.objectContaining({ name: taiKongExpeditionToken.name, stacks: 9 }),
      );
      expect(store.getState().gameEvent.textHistory[1]).toMatchObject({
        text: 'You gain <num>9</num> <itm>Tai Kong Expedition Token</itm>',
        sfx: 'TakeItem',
        items: [expect.objectContaining({ name: taiKongExpeditionToken.name, stacks: 9 })],
      });
      expect(store.getState().location.current).toBe('Heavenly Sword Sect');
      act(() => store.dispatch(advanceEvent()));
      expect(store.getState().gameEvent.textHistory.at(-1)?.text).toBe(
        'You put the tokens away and follow your group through the portal. Light floods your vision as the array drags you sideways, wrenching your stomach. Your feet hit stone, and you stumble forward before finding your footing.',
      );
      expect(
        store.getState().gameEvent.textHistory.filter((entry) =>
          entry.items?.some((item) => item.name === taiKongExpeditionToken.name),
        ),
      ).toHaveLength(1);
      expect(store.getState().inventory.items).toContainEqual(
        expect.objectContaining({ name: taiKongExpeditionToken.name, stacks: 9 }),
      );
      expect(store.getState().expedition.team).toEqual(displayedTeam);
    },
  );

  it('does not grant tokens when the departure confirmation is cancelled', () => {
    displayedTeam = [member('Hireling A')];
    const { store, getByText, queryByText } = setup();
    const before = store.getState().inventory;
    fireEvent.click(getByText('Join Group'));
    fireEvent.click(getByText('Cancel departure'));
    expect(queryByText('Confirm')).toBeNull();
    expect(store.getState().inventory).toEqual(before);
  });

  it('does not charge or grant tokens when another event blocks entry', () => {
    displayedTeam = [member('Hireling A')];
    const { store, getByText } = setup({ blocked: true });
    fireEvent.click(getByText('Join Group'));
    const before = store.getState();
    fireEvent.click(getByText('Confirm'));
    expect(store.getState().inventory).toEqual(before.inventory);
    expect(store.getState().expedition).toEqual(before.expedition);
  });

  it('does not grant Tai Kong tokens for another expedition', () => {
    displayedTeam = [member('Hireling A')];
    const { store, getByText, queryByText } = setup({ expeditionName: 'Mod Expedition' });
    expect(queryByText('You gain 9 Tai Kong Expedition Token')).toBeNull();
    fireEvent.click(getByText('Join Group'));
    fireEvent.click(getByText('Confirm'));
    expect(
      store.getState().inventory.items.some((item) => item.name === taiKongExpeditionToken.name),
    ).toBe(false);
  });
});
