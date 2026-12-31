// @vitest-environment jsdom
import React, { useRef } from 'react';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ControllerContext } from './ControllerContext';
import type { ControllerContextValue, ControllerElementActions } from './controllerTypes';
import { useControllerActions } from './useControllerActions';
import { SelectField } from '../mui/SelectField';
import { ActionBarButton } from '../../screens/combat/ActionBarButton';
import { controllerActivate, controllerCanActivate } from './controllerDom';

function controllerContext() {
  const registrations = new Map<HTMLElement, () => ControllerElementActions>();
  const value: ControllerContextValue = {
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
      return () => {
        registrations.delete(element);
      };
    },
  };
  return { registrations, value };
}

afterEach(cleanup);

describe('controller custom actions', () => {
  it('keeps registrations and hint reconciliation stable across animation renders while using fresh callbacks', () => {
    const { registrations, value } = controllerContext();
    const register = vi.spyOn(value, 'registerActions');
    const run = vi.fn();
    function Control({
      frame,
      label,
      replacement,
    }: {
      frame: number;
      label: string;
      replacement: boolean;
    }) {
      const ref = useRef<HTMLButtonElement>(null);
      useControllerActions(ref, { confirm: { label, run: () => run(frame) } });
      return (
        <button key={String(replacement)} ref={ref}>
          Control
        </button>
      );
    }
    const content = (frame: number, label = 'Select', replacement = false) => (
      <ControllerContext.Provider value={value}>
        <Control frame={frame} label={label} replacement={replacement} />
      </ControllerContext.Provider>
    );
    const view = render(content(0));
    view.getByRole('button').focus();
    view.rerender(content(1));
    const target = view.getByRole('button');
    const changed = vi.fn();
    target.addEventListener('controlleractionschange', changed);
    for (let frame = 2; frame < 20; frame++) view.rerender(content(frame));
    expect(register).toHaveBeenCalledOnce();
    expect(changed).not.toHaveBeenCalled();
    registrations.get(target)?.().confirm?.run();
    expect(run).toHaveBeenLastCalledWith(19);
    view.rerender(content(20, 'Continue'));
    expect(changed).toHaveBeenCalledOnce();
    view.rerender(content(21, 'Continue', true));
    expect(registrations.has(target)).toBe(false);
    expect(registrations.size).toBe(1);
    view.unmount();
    expect(registrations.size).toBe(0);
  });
  it('resolves scope action labels from content that appears after registration', () => {
    const { registrations, value } = controllerContext();
    function EventScope() {
      const ref = useRef<HTMLDivElement>(null);
      useControllerActions(ref, () => ({
        confirm: {
          label: ref.current?.querySelector('button') ? 'Select' : 'Continue',
          run: () => {},
        },
        inspect: false,
      }));
      return <div ref={ref} />;
    }
    const view = render(
      <ControllerContext.Provider value={value}>
        <EventScope />
      </ControllerContext.Provider>,
    );
    const actions = registrations.values().next().value;
    expect(actions?.().confirm?.label).toBe('Continue');
    view.container.querySelector('div')?.appendChild(document.createElement('button'));
    expect(actions?.().confirm?.label).toBe('Select');
    expect(actions?.().inspect).toBe(false);
  });
  it('activates the actual combat action button without bypassing its click guard', () => {
    const action = vi.fn();
    const view = render(<ActionBarButton onClick={action}>Auto Battle</ActionBarButton>);
    act(() => controllerActivate(view.getByRole('button')));
    expect(action).toHaveBeenCalledOnce();
    view.rerender(
      <ActionBarButton disabled onClick={action}>
        Auto Battle
      </ActionBarButton>,
    );
    expect(controllerCanActivate(view.getByRole('button'))).toBe(false);
    act(() => controllerActivate(view.getByRole('button')));
    expect(action).toHaveBeenCalledOnce();
  });
  it('registers an initially absent dialog root and keeps its current cancellation action', () => {
    const { registrations, value } = controllerContext();
    const cancel = vi.fn();
    function Dialog({ visible, carrying }: { visible: boolean; carrying: boolean }) {
      const ref = useRef<HTMLDivElement>(null);
      useControllerActions(ref, {
        back: carrying ? { label: 'Cancel placement', run: cancel } : undefined,
      });
      return visible ? <div ref={ref}>Garden</div> : null;
    }
    const view = render(
      <ControllerContext.Provider value={value}>
        <Dialog visible={false} carrying={false} />
      </ControllerContext.Provider>,
    );
    expect(registrations.size).toBe(0);
    view.rerender(
      <ControllerContext.Provider value={value}>
        <Dialog visible carrying />
      </ControllerContext.Provider>,
    );
    const actions = registrations.values().next().value;
    expect(actions?.().back?.label).toBe('Cancel placement');
    actions?.().back?.run();
    expect(cancel).toHaveBeenCalledOnce();
    view.rerender(
      <ControllerContext.Provider value={value}>
        <Dialog visible carrying={false} />
      </ControllerContext.Provider>,
    );
    expect(registrations.values().next().value?.().back).toBeUndefined();
    view.unmount();
    expect(registrations.size).toBe(0);
  });

  it('opens the actual searchable choices when a controller confirms a select field', () => {
    const { registrations, value } = controllerContext();
    const onSelectionChanged = vi.fn();
    const view = render(
      <ControllerContext.Provider value={value}>
        <SelectField
          id="rule-kind"
          label="Rule"
          currentValue="first"
          values={{ first: { name: 'First rule' }, second: { name: 'Second rule' } }}
          onSelectionChanged={onSelectionChanged}
        />
      </ControllerContext.Provider>,
    );
    const select = view.getByRole('combobox');
    const actions = [...registrations].find(([element]) => element.contains(select))?.[1];
    expect(actions?.().confirm).toBeDefined();
    act(() => actions?.().confirm?.run());
    expect(view.getAllByRole('menuitem').map((item) => item.textContent)).toEqual([
      expect.stringContaining('First rule'),
      expect.stringContaining('Second rule'),
    ]);
    fireEvent.click(view.getByRole('menuitem', { name: /^Second rule/ }));
    expect(onSelectionChanged).toHaveBeenCalledWith('second');
  });

  it('does not offer a controller action on a disabled select field', () => {
    const { registrations, value } = controllerContext();
    render(
      <ControllerContext.Provider value={value}>
        <SelectField
          disabled
          currentValue="first"
          values={{ first: { name: 'First rule' } }}
          onSelectionChanged={() => {}}
        />
      </ControllerContext.Provider>,
    );
    expect([...registrations.values()].every((actions) => !actions().confirm)).toBe(true);
  });
});
