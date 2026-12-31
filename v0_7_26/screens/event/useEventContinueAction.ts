import { useEffect, useContext, useState } from 'react';
import useEventData from './useEventData';
import { isEventAtEnd } from './isEventAtEnd';
import { advanceEvent, endEvent } from '../../store/slices/event/eventSlice';
import { updateCharacterNotifications } from '../../store/slices/charactersSlice';
import { setFlag } from '../../store/slices/gameDataSlice';
import { markReached } from '../../store/slices/mineSlice';
import { markQuestEventComplete } from '../../store/slices/questSlice';
import { getActiveMineConfig } from '../../util/getActiveMineConfig';
import { useAnalytics } from '../../components/hooks/analytics/AnalyticsContext';
import { GameSettings } from '../../components/contexts/gameSettings/gameSettingsContext';
import { markExplored } from '../../store/slices/expeditionSlice';
import { veinFindingBell } from '../../data/items/misc/veinFindingBell';

const useEventContinueAction = (): {
  onContinue: () => void;
  continueName: string;
  errorMessage?: string;
} | null => {
  const analytics = useAnalytics();
  const gameSettings = useContext(GameSettings);
  const {
    eventData,
    currentStep,
    player,
    inventory: _inventory,
    flags: _flags,
    dispatch,
    playSfx,
    calendar,
    playtime,
  } = useEventData();

  const [eventRecoveryTimeout, setEventRecoveryTimeout] = useState<boolean>(false);

  useEffect(() => {
    setEventRecoveryTimeout(false);
    const timeout = setTimeout(() => {
      setEventRecoveryTimeout(true);
    }, 5000);

    return () => clearTimeout(timeout);
  }, [currentStep]);

  const atEnd = isEventAtEnd(eventData.eventStepStack, eventData.indexStack);

  if (eventData.messageGroupAwaitingInteraction) {
    return {
      onContinue: () => dispatch(advanceEvent()),
      continueName: 'Continue',
    };
  }

  if (atEnd || !currentStep) {
    return {
      onContinue: () => {
        if (eventData.sourceQuest && !eventData.flags['preventQuestStepCompletion']) {
          dispatch(
            markQuestEventComplete({
              name: eventData.sourceQuest.name,
              stepIndex: eventData.sourceQuest.index,
            }),
          );
        } else if (eventData.sourceChamber) {
          if (eventData.flags['complete']) {
            const eventLocation = eventData.gameEvent?.location;
            const mineConfig = eventLocation ? getActiveMineConfig(eventLocation) : undefined;
            if (mineConfig) {
              const hasVeinFindingBell = _inventory.items.some(
                (item) => item.name === veinFindingBell.name && item.stacks > 0,
              );
              dispatch(
                markReached({
                  mineId: mineConfig.id,
                  key: eventData.sourceChamber,
                  hasVeinFindingBell,
                }),
              );
            }
          }
        } else if (eventData.sourceExpedtionTile) {
          if (eventData.flags['complete']) {
            dispatch(markExplored(eventData.sourceExpedtionTile));
          }
        }

        if (eventData.analyticsToReport) {
          for (const toReport of eventData.analyticsToReport) {
            if (toReport.type === 'progression') {
              analytics.addProgressionEvent(
                [toReport.eventName],
                player.socialStats.age + calendar.month / 12,
                playtime,
                toReport.optionalName,
              );
            } else {
              const values: Record<
                string,
                string | number | boolean | string[] | Record<string, number> | undefined
              > = {
                age: player.socialStats.age + calendar.month / 12,
                name: toReport.optionalName,
              };

              if (toReport.valueName) {
                values[toReport.valueName] = toReport.computedValue;
              }

              analytics.addDesignEvent([player.realm, toReport.eventName], values);
            }
          }
        }

        dispatch(
          endEvent({
            year: calendar.year,
            month: calendar.month,
            day: calendar.day,
            historyLimit: gameSettings.eventHistoryLimit,
          }),
        );
        if (eventData.gameEvent?.onCompleteFlags) {
          for (const flag of eventData.gameEvent.onCompleteFlags) {
            dispatch(setFlag(flag));
          }
        }

        dispatch(updateCharacterNotifications());

        playSfx('DialogClose');
      },
      continueName: 'Return',
    };
  }

  if (currentStep.kind === 'choice') {
    return null;
  } else if (
    [
      'combat',
      'battle',
      'fightCharacter',
      'crafting',
      'dualCultivation',
      'tournament',
      'stoneCutting',
      'formationPuzzle',
      'auction',
      'tradeWithCharacter',
      'giveItem',
      'raiseHiddenPotential',
      'studyItem',
    ].includes(currentStep.kind)
  ) {
    if (!eventRecoveryTimeout) {
      return null;
    } else {
      return {
        onContinue: () => dispatch(advanceEvent()),
        continueName: 'Recover',
        errorMessage: 'An error occurred and the event has attempted to recover.',
      };
    }
  } else {
    return {
      onContinue: () => dispatch(advanceEvent()),
      continueName: 'Continue',
    };
  }
};

export default useEventContinueAction;
