// @vitest-environment jsdom
import React from 'react';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { applyPressure } from '../../../data/auction/abilities/applyPressure';
import { inflameDesire } from '../../../data/dualCultivation/passionate';
import { ActivityTechniques } from './ActivityTechniques';

vi.mock('react-redux', () => ({
  useSelector: (selector: (state: unknown) => unknown) =>
    selector({ player: { player: { realm: 'coreFormation' } }, auction: { bidPower: 0 } }),
  useDispatch: () => vi.fn(),
}));
vi.mock('../../audio/usePlaySfx', () => ({ usePlaySfx: () => vi.fn() }));
vi.mock('../../hooks/keybinding/useKeybinding', () => ({ useKeybinding: () => undefined }));
vi.mock('../../tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: { children: React.ReactNode }) => children,
}));
vi.mock('../GameDialog', () => ({
  GameDialog: ({ id }: { id: string }) => <div role="dialog" data-testid={id} />,
}));

afterEach(cleanup);
describe('mastery technique tabs', () => {
  it.each([applyPressure, inflameDesire])(
    'opens mastery from the original $name icon outside gameplay',
    (technique) => {
      const view = render(<ActivityTechniques techniques={[technique]} />);
      const icon = view.getByRole('button', { name: technique.name });
      expect(getComputedStyle(icon).width).toBe('75px');
      expect(getComputedStyle(icon).height).toBe('75px');
      expect(icon.textContent).toContain(
        String('cost' in technique ? technique.cost : technique.energyCost),
      );
      expect(icon.getAttribute('aria-disabled')).toBe('false');
      fireEvent.click(icon);
      expect(view.getByTestId('activity-mastery')).toBeTruthy();
    },
  );
});
