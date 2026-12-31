import { useContext, type RefObject } from 'react';
import { ControllerContext } from '../../components/controller/ControllerContext';
import { useControllerActions } from '../../components/controller/useControllerActions';
import { controllerActivate } from '../../components/controller/controllerDom';
import type { EventStep } from '../../types/event';
import type { GameEventState } from '../../types/reduxState';
import { t } from '../../util/translation';
import { isEventAtEnd } from './isEventAtEnd';
import { getCurrentEventRewards } from './eventControllerState';

export function useEventController(
  ref: RefObject<HTMLDivElement | null>,
  step: EventStep | undefined,
  event: GameEventState,
) {
  const controller = useContext(ControllerContext);
  const rewards = getCurrentEventRewards(
    event.textHistory,
    step?.kind === 'choice' && !event.messageGroupAwaitingInteraction,
  );
  const atEnd = isEventAtEnd(event.eventStepStack, event.indexStack);
  useControllerActions(ref, () => ({
    confirm:
      step?.kind === 'choice' &&
      !ref.current?.querySelector('[data-controller-event-choice][data-controller-focus="true"]')
        ? undefined
        : {
            label: t(
              ref.current?.querySelector(
                '[data-controller-event-choice][data-controller-focus="true"], [data-controller-event-step] [data-controller-focus="true"]',
              )
                ? 'Select'
                : atEnd || !step
                  ? 'Return'
                  : 'Continue',
            ),
            run: () => {
              const target =
                (!event.messageGroupAwaitingInteraction
                  ? ref.current?.querySelector<HTMLElement>(
                      '[data-controller-event-choice][data-controller-focus="true"], [data-controller-event-step] [data-controller-focus="true"]',
                    )
                  : undefined) ??
                (step?.kind === 'choice'
                  ? undefined
                  : ref.current?.querySelector<HTMLElement>('[data-controller-event-advance]'));
              if (target) controllerActivate(target);
            },
          },
    alternate: {
      label: t('History'),
      run: () => {
        ref.current?.querySelector<HTMLElement>('[data-controller-event-history]')?.click();
      },
    },
    inspect: rewards.length
      ? {
          label: t('Rewards'),
          run: () => {
            const direct =
              rewards.length === 1
                ? ref.current?.querySelector<HTMLElement>('[data-controller-event-reward-source]')
                    ?.dataset.controllerInspect
                : undefined;
            const id = direct ?? ref.current?.dataset.controllerInspect;
            if (id) controller.inspectTooltip(id);
          },
        }
      : false,
    move: (direction) => {
      if (ref.current?.querySelector('[data-controller-event-step]')) return false;
      return (
        direction === 'left' ||
        direction === 'right' ||
        !ref.current?.querySelector('[data-controller-event-choice]')
      );
    },
  }));
  return rewards;
}
