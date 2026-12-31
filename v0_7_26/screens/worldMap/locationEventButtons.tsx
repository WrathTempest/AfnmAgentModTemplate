import { Typography, Box } from '@mui/material';
import { ReactNode } from 'react';
import { Lock } from '@mui/icons-material';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { crossroadsEvent, completeMissionHallQuest } from '../../data/tutorial/tutorialIds';
import { advanceDays } from '../../store/slices/calendarSlice';
import { startEvent, triggerMapEvent } from '../../store/slices/event/eventSlice';
import { markExploration } from '../../store/slices/gameDataSlice';
import { advanceTutorial } from '../../store/slices/tutorialSlice';
import { getActiveMapEvents } from '../../util/mapEventUtils';
import { recordCompleteEvent } from '../../store/slices/monthSlice';
import {
  getQuestCurrentStepIndex,
  getQuestCurrentStep,
  createMissionHallRewardEvent,
  removeQuest,
} from '../../store/slices/questSlice';
import { getQuestDisplayName } from '../../util/getQuestDisplayName';
import { navigateToGuidance } from '../../store/slices/screenSlice';
import { setSelectedLocation } from '../../store/slices/selectedLocationSlice';
import { removeItem } from '../../store/slices/inventorySlice';
import {
  GameLocation,
  GameEvent,
  CalendarEvent,
  QuestProgressState,
  LocationContentsState,
} from '../../types';
import { getExplorationAmount } from '../../util/getExplorationBonus';
import { eventHasCombatStep } from '../../util/eventHasCombatStep';
import { LocalMapItem } from '../../types/item';
import { createLocalMapEvent } from '../../util/createLocalMapEvent';
import { t } from '../../util/translation';
import type { AppDispatch, RootState } from '../../store';
import type { SoundEffectName } from '../../types/audio';
import { LocationEventButton } from './LocationEventButton';
import { ResponsiveTypography } from '../../components/mui/ResponsiveTypography';
import { itemMap } from '../../data/items/items';
import { questMap } from '../../data/quests/quests';

interface CreateEventButtonConfig {
  selected: GameLocation | undefined;
  daysRemainingInMonth: number;
  dispatch: AppDispatch;
  doTravel: (dest: string, distance: number) => void;
}

export function makeCreateEventButton(config: CreateEventButtonConfig) {
  const { selected, daysRemainingInMonth, dispatch, doTravel } = config;

  return function createEventButton(
    name: string,
    onClick: () => void,
    isCurrentLocation: boolean,
    travelDistance?: number,
    rawTravelDistance?: number,
    injuredBlock?: boolean,
    elementId?: string,
    timeCostDays?: number,
    icon?: string,
  ): ReactNode {
    const displayName =
      isCurrentLocation && timeCostDays !== undefined
        ? t('{name} ({distance} {unit})', {
            name,
            distance: timeCostDays,
            unit: t(timeCostDays !== 1 ? 'days' : 'day'),
          })
        : name;

    const renderButtonLabel = (label: string): ReactNode => (
      <>
        {icon && (
          <Box
            component="img"
            src={icon}
            alt=""
            aria-hidden="true"
            sx={{
              position: 'absolute',
              left: 8,
              top: '50%',
              width: 40,
              height: 40,
              objectFit: 'contain',
              transform: 'translateY(-50%)',
              pointerEvents: 'none',
            }}
          />
        )}
        {icon ? (
          <Box sx={{ position: 'absolute', inset: '0 12px 0 54px' }}>
            <ResponsiveTypography fontSize="120%" noWrap>
              {label}
            </ResponsiveTypography>
          </Box>
        ) : (
          <ResponsiveTypography fontSize="120%" noWrap>
            {label}
          </ResponsiveTypography>
        )}
      </>
    );

    if (injuredBlock) {
      return (
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <Typography
                sx={{
                  fontSize: '120%',
                }}
              >
                {t('(Too Injured)')}
              </Typography>
            </GameTooltipBox>
          )}
        >
          <Box sx={{ pointerEvents: 'auto', transform: 'translate(-10%, -50%)' }}>
            <LocationEventButton disabled={true} sx={{ pointerEvents: 'none', transform: 'none' }}>
              {renderButtonLabel(displayName)}
            </LocationEventButton>
          </Box>
        </GameTooltip>
      );
    }

    if (isCurrentLocation) {
      if (elementId) {
        return (
          <TutorialWrapper elementId={elementId}>
            <LocationEventButton onClick={onClick}>
              {renderButtonLabel(displayName)}
            </LocationEventButton>
          </TutorialWrapper>
        );
      }
      return (
        <LocationEventButton onClick={onClick}>
          {renderButtonLabel(displayName)}
        </LocationEventButton>
      );
    }

    if (travelDistance !== undefined) {
      const buttonText = t('{name} ({distance} {unit})', {
        name,
        distance: travelDistance,
        unit: travelDistance !== 1 ? t('days') : t('day'),
      });
      return (
        <LocationEventButton
          onClick={() => {
            doTravel(selected!.name, travelDistance);
            dispatch(setSelectedLocation(undefined));
            setTimeout(() => onClick(), 800);
          }}
        >
          {renderButtonLabel(buttonText)}
        </LocationEventButton>
      );
    }

    const wouldExceedMonth =
      rawTravelDistance !== undefined &&
      rawTravelDistance <= 29 &&
      rawTravelDistance > daysRemainingInMonth;

    return (
      <GameTooltip
        provider={() => (
          <GameTooltipBox>
            <Typography
              sx={{
                fontSize: '120%',
              }}
            >
              {wouldExceedMonth ? t('Would exceed current month') : t('Too far')}
            </Typography>
          </GameTooltipBox>
        )}
      >
        <Box sx={{ pointerEvents: 'auto', transform: 'translate(-10%, -50%)' }}>
          <LocationEventButton
            disabled={true}
            sx={{ pl: icon ? '50px' : '25px', pointerEvents: 'none', transform: 'none' }}
          >
            {renderButtonLabel(displayName)}
            <Lock sx={{ position: 'absolute', left: icon ? 42 : 0, opacity: 0.5 }} />
          </LocationEventButton>
        </Box>
      </GameTooltip>
    );
  };
}

type CreateEventButtonFn = ReturnType<typeof makeCreateEventButton>;

interface EventButtonsConfig {
  player: RootState['player']['player'];
  flags: Record<string, number>;
  dispatch: AppDispatch;
  playSfx: (sfx: SoundEffectName, delay?: number) => void;
  questsWithSteps: { quest: QuestProgressState; step: number }[];
  getLocationQuests: (location: GameLocation) => QuestProgressState[];
  getLocationCalendarEvents: (location: GameLocation) => CalendarEvent[];
  getMissionHallQuests: (location: GameLocation) => QuestProgressState[];
  inventory: RootState['inventory'];
  calculateEventTravelDistance: (location: GameLocation) => number | undefined;
  calculateTravelDistance: (location: GameLocation) => number | undefined;
  createEventButton: CreateEventButtonFn;
}

export function makeEventButtonsBuilder(config: EventButtonsConfig) {
  const {
    player,
    flags,
    dispatch,
    playSfx,
    questsWithSteps: _questsWithSteps,
    getLocationQuests,
    getLocationCalendarEvents,
    getMissionHallQuests,
    inventory,
    calculateEventTravelDistance,
    calculateTravelDistance,
    createEventButton,
  } = config;

  return function buildEventButtons(
    location: GameLocation,
    locationState: LocationContentsState,
    isCurrent: boolean,
  ): ReactNode[] {
    const output: ReactNode[] = [];
    const rawTravelDistance = isCurrent ? undefined : calculateTravelDistance(location);
    const travelDistance = isCurrent ? undefined : calculateEventTravelDistance(location);

    for (const mapEvent of getActiveMapEvents(location.name, locationState, false, flags)) {
      output.push(
        createEventButton(
          t(mapEvent.name),
          () => {
            const started = dispatch(triggerMapEvent(location.name, mapEvent));
            if (started) {
              playSfx('ChangeTab');
            }
          },
          isCurrent,
          travelDistance,
          rawTravelDistance,
          undefined,
          undefined,
          undefined,
          mapEvent.image,
        ),
      );
    }

    for (const quest of getLocationQuests(location)) {
      const currentIndex = getQuestCurrentStepIndex(quest, flags);
      const currentStep = getQuestCurrentStep(quest, flags);

      if (currentStep.kind === 'guidance') {
        output.push(
          createEventButton(
            t(getQuestDisplayName(quest)),
            () => {
              dispatch(navigateToGuidance(quest.name));
              playSfx('Confirm');
            },
            isCurrent,
            travelDistance,
            rawTravelDistance,
          ),
        );
      } else if (currentStep.kind === 'event') {
        const event = { ...currentStep.event, location: location.name };
        const questName = t(getQuestDisplayName(quest));
        output.push(
          createEventButton(
            questName,
            () => {
              const started = dispatch(
                startEvent({
                  player,
                  gameEvent: event,
                  quest: !currentStep.completionCondition
                    ? { name: quest.name, index: currentIndex }
                    : undefined,
                }),
              );
              if (!started) {
                return;
              }
              dispatch(advanceTutorial(crossroadsEvent));
              dispatch(
                markExploration({ location: location.name, amount: getExplorationAmount(player) }),
              );
              playSfx('Confirm');
            },
            isCurrent,
            travelDistance,
            rawTravelDistance,
            player.injured && eventHasCombatStep(event.steps),
            crossroadsEvent,
            questMap[quest.name]?.timeCostDays,
          ),
        );
      } else if (currentStep.kind === 'speakToCharacter') {
        const event: GameEvent = { location: location.name, steps: currentStep.event };
        output.push(
          createEventButton(
            t(getQuestDisplayName(quest)),
            () => {
              const started = dispatch(
                startEvent({
                  player,
                  gameEvent: event,
                  quest: !currentStep.completionCondition
                    ? { name: quest.name, index: currentIndex }
                    : undefined,
                }),
              );
              if (!started) {
                return;
              }
              dispatch(
                markExploration({ location: location.name, amount: getExplorationAmount(player) }),
              );
              playSfx('Confirm');
            },
            isCurrent,
            travelDistance,
            rawTravelDistance,
            player.injured && eventHasCombatStep(event.steps),
          ),
        );
      }
    }

    for (const event of getLocationCalendarEvents(location)) {
      if (!event.event) continue;
      output.push(
        createEventButton(
          t(event.name),
          () => {
            const started = dispatch(startEvent({ player, gameEvent: event.event! }));
            if (!started) {
              return;
            }
            if (!event.reentrant) {
              dispatch(recordCompleteEvent(event.name + '_' + event.event!.location));
            }
            dispatch(
              markExploration({ location: location.name, amount: getExplorationAmount(player) }),
            );
            playSfx('Confirm');
          },
          isCurrent,
          travelDistance,
          rawTravelDistance,
        ),
      );
    }

    const missionHallQuests = getMissionHallQuests(location);
    if (missionHallQuests.length > 0) {
      output.push(
        createEventButton(
          t('Hand in {count} sect [[{count} | 1 : mission | missions]]', {
            count: missionHallQuests.length,
          }),
          () => {
            const started = dispatch(
              startEvent({
                player,
                gameEvent: createMissionHallRewardEvent(missionHallQuests, flags)!,
              }),
            );
            if (!started) {
              return;
            }
            dispatch(
              markExploration({ location: location.name, amount: getExplorationAmount(player) }),
            );
            missionHallQuests.forEach((quest) => dispatch(removeQuest(quest.name)));
            playSfx('Confirm');
          },
          isCurrent,
          travelDistance,
          rawTravelDistance,
          undefined,
          completeMissionHallQuest,
        ),
      );
    }

    if (isCurrent && location.enemies && location.enemies.length > 0 && location.realm) {
      // Filter against `itemMap` to avoid cloning every held item (issue #10766).
      const localMapsInInventory: LocalMapItem[] = [];
      for (const held of inventory.items) {
        const entry = itemMap[held.name];
        if (entry?.kind !== 'local_map' || entry.realm !== location.realm) {
          continue;
        }
        localMapsInInventory.push(entry as LocalMapItem);
      }
      localMapsInInventory.sort((a, b) => a.name.localeCompare(b.name));

      for (const invItem of localMapsInInventory) {
        output.push(
          createEventButton(
            t('Use Map: {name} (3 Days)', { name: t(invItem.name) }),
            () => {
              const event = createLocalMapEvent(invItem, location);
              if (!event) return;
              dispatch(advanceDays(3));
              const started = dispatch(startEvent({ player, gameEvent: event }));
              if (!started) {
                return;
              }
              dispatch(removeItem({ ...invItem, stacks: 1 }));
              dispatch(
                markExploration({ location: location.name, amount: getExplorationAmount(player) }),
              );
              playSfx('Confirm');
            },
            isCurrent,
            travelDistance,
            rawTravelDistance,
            player.injured,
          ),
        );
      }
    }

    return output;
  };
}
