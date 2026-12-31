// @vitest-environment jsdom
import { useState, type ReactNode } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { rootReducer } from '../../store';
import { createPlayerCombatEntity } from '../../util/createPlayerCombatEntity';
import type { CombatEntity } from '../../types/entity';
import { BuffIcon } from './BuffIcon';

vi.mock('../tooltip/GameTooltip', () => ({
  GameTooltip: ({ children, provider }: { children: ReactNode; provider: () => ReactNode }) => {
    const [contents, setContents] = useState<ReactNode>(null);
    return (
      <div>
        {children}
        <button onClick={() => setContents(provider())}>Open tooltip</button>
        {contents}
      </div>
    );
  },
}));
vi.mock('../tooltip/BuffTooltip', () => ({
  BuffTooltip: ({ entity }: { entity: CombatEntity }) => <span>{entity.entityType}</span>,
}));
afterEach(cleanup);

it('prepares the full entity only when the tooltip opens', () => {
  const state = rootReducer(undefined, { type: '@@INIT' });
  const getEntity = vi.fn(() => createPlayerCombatEntity(state.player.player, state.breakthrough));
  render(
    <BuffIcon
      buff={{ name: 'Test buff', icon: '', stacks: 2, canStack: true, stats: undefined }}
      entity={getEntity}
    />,
  );
  expect(getEntity).not.toHaveBeenCalled();
  expect(screen.getByRole('status', { hidden: true }).textContent).toBe('2');
  fireEvent.click(screen.getByText('Open tooltip'));
  expect(getEntity).toHaveBeenCalledTimes(1);
  expect(screen.getByText('Player')).toBeTruthy();
});
