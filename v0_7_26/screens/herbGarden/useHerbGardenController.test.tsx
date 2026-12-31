// @vitest-environment jsdom
import React, { useRef } from 'react';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ControllerContext } from '../../components/controller/ControllerContext';
import type {
  ControllerContextValue,
  ControllerElementActions,
} from '../../components/controller/controllerTypes';
import { useHerbGardenController } from './useHerbGardenController';

function setup() {
  const registrations = new Map<HTMLElement, () => ControllerElementActions>();
  const harvest = vi.fn();
  const changeMode = vi.fn();
  const cancel = vi.fn();
  const context: ControllerContextValue = {
    active: true,
    inspecting: false,
    family: 'xbox',
    inspections: [],
    setInspectionTarget: () => {},
    registerTooltip: () => () => {},
    focusTooltip: () => {},
    inspectTooltip: () => {},
    registerActions: (element, actions) => {
      registrations.set(element, actions);
      return () => registrations.delete(element);
    },
  };
  function Garden({
    mode = 'harvest',
    ready = true,
    lifting = false,
  }: {
    mode?: 'harvest' | 'plant';
    ready?: boolean;
    lifting?: boolean;
  }) {
    const root = useRef<HTMLDivElement>(null);
    useHerbGardenController(root, mode, lifting, 'Cancel placement', cancel);
    return (
      <div ref={root}>
        {/* Expand appears first in the DOM, but last along the bottom row. */}
        <button data-herb-garden-action="expand">Expand</button>
        <button>Harvest list item</button>
        {mode === 'harvest' && (
          <button data-herb-garden-action="harvest" disabled={!ready} onClick={harvest}>
            Harvest
          </button>
        )}
        <button data-herb-garden-action="mode" onClick={changeMode}>
          {mode === 'harvest' ? 'Plant' : 'Return to harvest'}
        </button>
        <button>Garden tile</button>
      </div>
    );
  }
  const content = (props: React.ComponentProps<typeof Garden>) => (
    <ControllerContext.Provider value={context}>
      <Garden {...props} />
    </ControllerContext.Provider>
  );
  const view = render(content({}));
  const actions = () => {
    const getActions = registrations.values().next().value;
    if (!getActions) throw new Error('Garden controller actions were not registered');
    return getActions();
  };
  return {
    ...view,
    actions,
    harvest,
    changeMode,
    cancel,
    update: (props: React.ComponentProps<typeof Garden>) => view.rerender(content(props)),
  };
}

beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(0, 0, 100, 40),
  );
  const rect = new DOMRect(0, 0, 100, 40);
  vi.spyOn(HTMLElement.prototype, 'getClientRects').mockReturnValue({
    0: rect,
    length: 1,
    item: () => rect,
    [Symbol.iterator]: () => [rect].values(),
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('herb garden controller', () => {
  it('moves Harvest, Plant, Expand in both directions without jumping into the list or grid', () => {
    const view = setup();
    const harvest = view.getByRole('button', { name: 'Harvest' });
    const plant = view.getByRole('button', { name: 'Plant' });
    const expand = view.getByRole('button', { name: 'Expand' });
    harvest.focus();
    expect(view.actions().move?.('right')).toBe(plant);
    expect(view.actions().move?.('left')).toBe(true);
    plant.focus();
    expect(view.actions().move?.('right')).toBe(expand);
    expect(view.actions().move?.('left')).toBe(harvest);
    expand.focus();
    expect(view.actions().move?.('left')).toBe(plant);
    expect(view.actions().move?.('right')).toBe(true);
    expect(view.actions().move?.('up')).toBe(false);
    view.getByRole('button', { name: 'Garden tile' }).focus();
    expect(view.actions().move?.('left')).toBe(false);
    expect(view.actions().move?.('down')).toBe(false);
  });

  it('skips disabled Harvest and keeps Return to harvest connected to Expand in plant mode', () => {
    const view = setup();
    view.update({ ready: false });
    view.getByRole('button', { name: 'Expand' }).focus();
    expect(view.actions().move?.('left')).toBe(view.getByRole('button', { name: 'Plant' }));
    view.getByRole('button', { name: 'Plant' }).focus();
    expect(view.actions().move?.('left')).toBe(true);
    view.update({ mode: 'plant' });
    view.getByRole('button', { name: 'Expand' }).focus();
    expect(view.actions().move?.('left')).toBe(
      view.getByRole('button', { name: 'Return to harvest' }),
    );
  });

  it('uses the mode and harvest buttons for shortcuts and refreshes their availability', () => {
    const view = setup();
    expect(view.actions().alternate?.label).toBe('Plant mode');
    act(() => view.actions().alternate?.run());
    expect(view.changeMode).toHaveBeenCalledOnce();
    act(() => view.actions().rightTrigger?.run());
    expect(view.harvest).toHaveBeenCalledOnce();
    view.update({ ready: false });
    expect(view.actions().rightTrigger).toBeUndefined();
    view.update({ mode: 'plant' });
    expect(view.actions().alternate?.label).toBe('Harvest mode');
    expect(view.actions().rightTrigger).toBeUndefined();
    act(() => view.actions().alternate?.run());
    expect(view.changeMode).toHaveBeenCalledTimes(2);
    view.update({ lifting: true });
    expect(view.actions().alternate).toBeUndefined();
    expect(view.actions().rightTrigger).toBeUndefined();
    expect(view.actions().back?.label).toBe('Cancel placement');
    act(() => view.actions().back?.run());
    expect(view.cancel).toHaveBeenCalledOnce();
    view.update({});
    expect(view.actions().back).toBeUndefined();
  });
});
