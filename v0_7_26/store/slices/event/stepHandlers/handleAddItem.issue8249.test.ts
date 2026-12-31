import { describe, expect, it } from 'vitest';
import type { RootState } from '../../..';
import type { AddItemStep } from '../../../../types/event';
import { handleAddItem } from './handleAddItem';

const makeState = (): RootState =>
  ({
    inventory: { items: [], storage: [], recipes: [], money: 0, favour: 0, favoritedItems: [] },
    player: {
      player: {
        knownTechniques: [],
        craftingTechniques: [],
        craftingLoadout: [],
        realm: 'bodyForging',
        socialStats: { craftskill: 0 },
      },
    },
    gameEvent: { textHistory: [] },
  }) as unknown as RootState;

describe('handleAddItem - crafting action auto-learn (review #8249)', () => {
  it('auto-learns an unknown crafting action scroll instead of adding it to inventory', () => {
    const state = makeState();
    const actionName = 'Energised Fusion';
    const step: AddItemStep = {
      kind: 'addItem',
      amount: '1',
      item: { name: actionName },
    };

    handleAddItem(state, step, {});

    expect(state.player.player.craftingTechniques).toContainEqual({ technique: actionName });
    expect(state.inventory.items).not.toContainEqual(
      expect.objectContaining({ name: actionName }),
    );
    expect(state.gameEvent.textHistory).toContainEqual(
      expect.objectContaining({ technique: actionName, sfx: 'Learn' }),
    );
  });

  it('drops a crafting action scroll the player already knows without adding it to inventory', () => {
    const state = makeState();
    const actionName = 'Energised Fusion';
    state.player.player.craftingTechniques.push({ technique: actionName });
    const step: AddItemStep = {
      kind: 'addItem',
      amount: '1',
      item: { name: actionName },
    };

    const advanced = handleAddItem(state, step, {});

    // handleAddItem returns true when the add was skipped so the event
    // handler can move on without waiting for an inventory entry.
    expect(advanced).toBe(true);
    expect(
      state.player.player.craftingTechniques.filter((entry) => entry.technique === actionName),
    ).toHaveLength(1);
    expect(state.inventory.items).not.toContainEqual(
      expect.objectContaining({ name: actionName }),
    );
  });
});
