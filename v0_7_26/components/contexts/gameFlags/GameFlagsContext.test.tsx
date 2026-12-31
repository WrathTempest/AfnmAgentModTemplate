// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useGameFlags } from '../../hooks/useGameFlags';
import { GameFlagsProvider } from './GameFlagsContext';
import { getFlags } from '../../../util/getFlags';
import { invalidatePlayerEntityCaches } from '../../../util/playerEntityCacheRevision';

const data = vi.hoisted(() => {
  const modFlags: Record<string, number> = {};
  return {
    computed: { collision: 4, calculated: 9 },
    modFlags,
    input: {},
  };
});
vi.mock('react-redux', () => ({ useSelector: () => data.input, shallowEqual: () => true }));
vi.mock('../../../util/getFlags', () => ({
  getFlags: vi.fn(() => data.computed),
  selectGameFlagsInput: () => data.input,
}));
vi.mock('../../../util/globalModFlags', () => ({
  getGlobalModFlags: () => data.modFlags,
  subscribeToGlobalModFlags: () => () => {},
}));

function Reader() {
  const { flags, flagsJSON } = useGameFlags();
  return <div data-same={String(flags === data.computed)}>{flagsJSON}</div>;
}
beforeEach(() => {
  data.modFlags = {};
  vi.clearAllMocks();
});
afterEach(cleanup);

describe('game flag publication', () => {
  it('rebuilds lazily after an entity dependency changes outside Redux', () => {
    const view = render(
      <GameFlagsProvider>
        <Reader />
      </GameFlagsProvider>,
    );
    expect(getFlags).toHaveBeenCalledTimes(1);

    invalidatePlayerEntityCaches();
    expect(getFlags).toHaveBeenCalledTimes(1);
    view.rerender(
      <GameFlagsProvider>
        <Reader />
      </GameFlagsProvider>,
    );
    expect(getFlags).toHaveBeenCalledTimes(2);
  });
  it('shares the computed flag record when there are no mod flags', () => {
    const view = render(
      <GameFlagsProvider>
        <Reader />
        <Reader />
      </GameFlagsProvider>,
    );
    expect(view.container.querySelector('[data-same="true"]')).not.toBeNull();
    expect(getFlags).toHaveBeenCalledTimes(1);
    expect(getFlags).toHaveBeenCalledWith(data.input, {});
  });

  it('preserves mod defaults, computed precedence and serialized key order', () => {
    data.modFlags = { collision: 100, modOnly: 5 };
    const view = render(
      <GameFlagsProvider>
        <Reader />
      </GameFlagsProvider>,
    );
    expect(view.container.textContent).toBe(JSON.stringify({ ...data.modFlags, ...data.computed }));
    expect(getFlags).toHaveBeenCalledWith(data.input, {});
  });
});
