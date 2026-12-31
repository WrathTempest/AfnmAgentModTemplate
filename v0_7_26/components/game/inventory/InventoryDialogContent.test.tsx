// @vitest-environment jsdom
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';
import { modInventoryOverrideRegistry } from '../../../mod/modInventoryOverrideRegistry';
import type { ModInventoryOverrideConfig } from '../../../types/mod';
import { InventoryComponent } from './InventoryComponent';
import { InventoryDialogContent } from './InventoryDialogContent';

vi.mock('./InventoryComponent', () => ({
  InventoryComponent: vi.fn(() => <div>Native inventory</div>),
}));
vi.mock('./InventoryActionHost', () => ({
  InventoryActionHost: ({ children }: { children: ReactNode }) => children,
}));
vi.mock('../../../mod/useModReduxAPI', () => ({
  useModReduxAPI: () => ({ hasSave: true }),
}));
vi.mock('../../tutorial/TutorialWrapper', () => ({
  default: ({ children, elementId }: { children: ReactNode; elementId: string }) => (
    <div data-testid={elementId}>{children}</div>
  ),
}));

const unregister: Array<() => void> = [];
function register(name: string, config: ModInventoryOverrideConfig) {
  const remove = modInventoryOverrideRegistry.register(name, config);
  unregister.push(remove);
  return remove;
}

afterEach(() => {
  cleanup();
  unregister.splice(0).forEach((remove) => remove());
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

it('mounts only the highest priority replacement for each context and restores the native UI after removal', () => {
  const removeBase = register('base', {
    component: ({ context }) => <div>Base {context} inventory</div>,
  });
  const removeEvent = register('event', {
    component: ({ screenAPI }) => <div>Event inventory {screenAPI.hasSave && 'with save'}</div>,
    contexts: ['event'],
    priority: 10,
  });
  const view = render(<InventoryDialogContent context="player" />);
  expect(screen.getByTestId('equipmentRow').textContent).toBe('Base player inventory');
  view.rerender(<InventoryDialogContent context="event" />);
  expect(screen.getByText('Event inventory with save')).toBeTruthy();
  act(removeEvent);
  expect(screen.getByText('Base event inventory')).toBeTruthy();
  expect(InventoryComponent).not.toHaveBeenCalled();
  act(removeBase);
  expect(screen.getByText('Native inventory')).toBeTruthy();
});

it('falls back to the native inventory on a mod render error and recovers when the override changes', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  register('working', { component: () => <div>Working inventory</div> });
  const removeBroken = register('broken', {
    priority: 1,
    component: () => {
      throw new Error('Broken inventory');
    },
  });
  render(<InventoryDialogContent context="player" />);
  expect(screen.getByText('Native inventory')).toBeTruthy();
  act(removeBroken);
  expect(screen.getByText('Working inventory')).toBeTruthy();
  expect(screen.queryByText('Native inventory')).toBeNull();
});
