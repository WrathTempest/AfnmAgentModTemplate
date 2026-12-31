import { useContext, useLayoutEffect, useRef, type RefObject } from 'react';
import { ControllerContext } from './ControllerContext';
import type { ControllerElementActions } from './controllerTypes';

export function useControllerActions(
  element: RefObject<HTMLElement | null>,
  actions: ControllerElementActions | (() => ControllerElementActions),
) {
  const { registerActions } = useContext(ControllerContext);
  const latest = useRef(actions);
  latest.current = actions;
  const registration = useRef<{
    target: HTMLElement;
    register: typeof registerActions;
    dispose: () => void;
  } | null>(null);
  const hints = useRef<readonly (string | boolean | undefined)[] | null>(null);
  useLayoutEffect(() => {
    // Dialog portals can attach this ref after the owner's initial commit.
    const target = element.current;
    if (
      registration.current?.target === target &&
      registration.current?.register === registerActions
    )
      return;
    registration.current?.dispose();
    registration.current = target
      ? {
          target,
          register: registerActions,
          dispose: registerActions(target, () =>
            typeof latest.current === 'function' ? latest.current() : latest.current,
          ),
        }
      : null;
    hints.current = null;
  });
  useLayoutEffect(
    () => () => {
      registration.current?.dispose();
      registration.current = null;
    },
    [],
  );
  useLayoutEffect(() => {
    const target = element.current;
    if (!target?.contains(document.activeElement)) {
      hints.current = null;
      return;
    }
    const current = typeof latest.current === 'function' ? latest.current() : latest.current;
    // Callbacks read through `latest`. Only changed capabilities/labels need
    // focus reconciliation, not every animation render of the owner.
    const next = [
      current.moveLabel,
      current.scrollLabel,
      Boolean(current.confirm),
      current.confirm?.label,
      Boolean(current.submit),
      current.submit?.label,
      Boolean(current.alternate),
      current.alternate?.label,
      current.inspect === false,
      Boolean(current.inspect),
      current.inspect ? current.inspect.label : undefined,
      Boolean(current.back),
      current.back?.label,
      Boolean(current.leftTrigger),
      current.leftTrigger?.label,
      Boolean(current.rightTrigger),
      current.rightTrigger?.label,
    ];
    if (hints.current?.every((value, index) => value === next[index])) return;
    hints.current = next;
    target.dispatchEvent(new Event('controlleractionschange', { bubbles: true }));
  });
}
