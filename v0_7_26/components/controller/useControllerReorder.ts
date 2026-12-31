import { useLayoutEffect, type RefObject } from 'react';
import { useControllerActions } from './useControllerActions';
import { t } from '../../util/translation';

/** Keep the same ordering callback and validation as the mouse drag path. */
export function useControllerReorder(
  ref: RefObject<HTMLElement | null>,
  move: (offset: number) => void,
) {
  useControllerActions(ref, {
    leftTrigger: { label: t('Move earlier'), run: () => move(-1) },
    rightTrigger: { label: t('Move later'), run: () => move(1) },
  });
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    element.setAttribute('data-controller-focusable', '');
    return () => element.removeAttribute('data-controller-focusable');
  }, [ref]);
}
