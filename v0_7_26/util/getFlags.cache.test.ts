import { createNextState } from '@reduxjs/toolkit';
import { afterEach, expect, it, vi } from 'vitest';
import { rootReducer } from '../store';
import * as combat from './createPlayerCombatEntity';
import { getFlags } from './getFlags';
import { invalidatePlayerEntityCaches } from './playerEntityCacheRevision';
import { modHooksRegistry } from '../mod/modHooks';

afterEach(() => vi.restoreAllMocks());

it('reuses entity stats across event updates, but refreshes changed player inputs and revisions', () => {
  const state = rootReducer(undefined, { type: '@@INIT' });
  invalidatePlayerEntityCaches();
  const preview = vi.spyOn(combat, 'createPlayerCombatPreview');
  const first = getFlags(state, {});
  const next = createNextState(state, (draft) => {
    draft.gameEvent.flags['cache_probe'] = 7;
    expect(getFlags(draft, {}).cache_probe).toBe(7);
    expect(preview).toHaveBeenCalledTimes(1);
    draft.player.player.qi += 1;
    expect(getFlags(draft, {}).qi).toBe(first.qi + 1);
    expect(preview).toHaveBeenCalledTimes(2);
    draft.player.player.qi += 1;
    expect(getFlags(draft, {}).qi).toBe(first.qi + 2);
    expect(preview).toHaveBeenCalledTimes(3);
  });
  getFlags(next, {});
  const calls = preview.mock.calls.length;
  getFlags(next, {});
  expect(preview).toHaveBeenCalledTimes(calls);
  invalidatePlayerEntityCaches();
  getFlags(next, {});
  expect(preview).toHaveBeenCalledTimes(calls + 1);
  const changedBreakthrough = createNextState(next, (draft) => {
    draft.breakthrough.previous = { ...draft.breakthrough.previous };
  });
  getFlags(changedBreakthrough, {});
  expect(preview).toHaveBeenCalledTimes(calls + 2);
});

it('does not reuse mutable inputs or results from live mod interceptors', () => {
  const state = rootReducer(undefined, { type: '@@INIT' });
  const mutable = { ...state, player: { ...state.player, player: { ...state.player.player } } };
  const preview = vi.spyOn(combat, 'createPlayerCombatPreview');
  getFlags(mutable, {});
  mutable.player.player.qi += 1;
  expect(getFlags(mutable, {}).qi).toBe(mutable.player.player.qi);
  expect(preview).toHaveBeenCalledTimes(2);
  const hooks = modHooksRegistry.getHooks();
  vi.spyOn(modHooksRegistry, 'getHooks').mockReturnValue({
    ...hooks,
    onCreatePlayerCombatEntity: [(_player, entity) => entity],
  });
  getFlags(state, {});
  getFlags(state, {});
  expect(preview).toHaveBeenCalledTimes(4);
});
