import { expect, it } from 'vitest';
import { rootReducer } from '../store';
import { createPlayerCombatEntity } from './createPlayerCombatEntity';
import { createPlayerCraftingEntity } from './createPlayerCraftingEntity';
import { getBreakthroughNumDone } from './getBreakthroughNumDone';

const createRequirementArgs = () => {
  const state = rootReducer(undefined, { type: '@@INIT' });
  return {
    player: state.player.player,
    combatEntity: createPlayerCombatEntity(state.player.player, state.breakthrough),
    craftingEntity: createPlayerCraftingEntity(state.player.player, state.breakthrough),
    breakthrough: state.breakthrough,
  };
};

it('returns zero for a legacy breakthrough without progress data', () => {
  expect(getBreakthroughNumDone({}, createRequirementArgs())).toBe(0);
});

it('uses requirement results when the progress callback is absent', () => {
  const args = createRequirementArgs();
  expect(
    getBreakthroughNumDone(
      {
        requirements: [
          () => ({ done: true, preview: null }),
          () => ({ done: false, preview: null }),
          () => ({ done: true, preview: null }),
        ],
      },
      args,
    ),
  ).toBe(2);
});
