import { createNextState } from '@reduxjs/toolkit';
import { expect, it } from 'vitest';
import { rootReducer } from '../../store';
import { getFlags } from '../../util/getFlags';
import { evalExp } from '../../util/evalExpNoFloor';
import type { InventoryItemState } from '../../types/reduxState';
import { artisansCommendationTrigger } from './artisansCommendation';

it.each(['inventory', 'storage', 'equipped'] as const)(
  'recognises existing quality 15+ items in %s',
  (slot) => {
    const initial = rootReducer(undefined, { type: 'init' });
    for (const quality of [14, 15, 16]) {
      const item: InventoryItemState = {
        name: 'Blossomfall Robe S',
        stacks: 1,
        harmonyAugment: { type: 'forge', quality },
      };
      const state = createNextState(initial, (draft) => {
        if (slot === 'equipped') draft.player.player.clothing = item;
        else if (slot === 'storage') draft.inventory.storage.push(item);
        else draft.inventory.items.push(item);
      });
      expect(Boolean(evalExp(artisansCommendationTrigger.trigger, getFlags(state, {})))).toBe(
        quality >= 15,
      );
    }
  },
);
