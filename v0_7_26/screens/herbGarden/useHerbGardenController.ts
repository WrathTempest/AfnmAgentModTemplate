import type { RefObject } from 'react';
import {
  controllerActivate,
  controllerCanActivate,
  controllerRendered,
} from '../../components/controller/controllerDom';
import { useControllerActions } from '../../components/controller/useControllerActions';
import { t } from '../../util/translation';

export function useHerbGardenController(
  root: RefObject<HTMLDivElement | null>,
  mode: 'harvest' | 'plant',
  isLifting: boolean,
  cancelLabel: string,
  onCancelLift: () => void,
) {
  useControllerActions(root, () => {
    const button = (action: string) =>
      root.current?.querySelector<HTMLElement>(`[data-herb-garden-action="${action}"]`);
    const harvest = button('harvest');
    return {
      alternate: !isLifting
        ? {
            label: mode === 'harvest' ? t('Plant mode') : t('Harvest mode'),
            run: () => {
              const target = button('mode');
              if (target) controllerActivate(target);
            },
          }
        : undefined,
      rightTrigger:
        !isLifting && mode === 'harvest' && harvest && controllerCanActivate(harvest)
          ? { label: t('Harvest'), run: () => controllerActivate(harvest) }
          : undefined,
      back: isLifting ? { label: cancelLabel, run: onCancelLift } : undefined,
      move: (direction) => {
        if (direction !== 'left' && direction !== 'right') return false;
        // Keep the bottom actions in visual order, even when the harvest list
        // or a garden tile is geometrically closer than the next button.
        const actions = ['harvest', 'mode', 'expand']
          .map(button)
          .filter(
            (target): target is HTMLElement =>
              !!target && controllerCanActivate(target) && controllerRendered(target),
          );
        const index = actions.findIndex((target) => target === document.activeElement);
        if (index < 0) return false;
        return actions[index + (direction === 'right' ? 1 : -1)] ?? true;
      },
    };
  });
}
