import { BloomAltarDialog } from '../components/game/BloomAltarDialog';
import { isQuestStepAtLocation } from '../util/questStepLocation';
import { tutorialContexts } from '../data/tutorial/tutorialContexts';
import React, { useContext } from 'react';
import { Box, Typography } from '@mui/material';
import { t } from '../util/translation';
import { useDiscordPresence } from '../components/hooks/useDiscordPresence';
import { ControllerContext } from '../components/controller/ControllerContext';
import { getMineConfig } from '../data/mine/mineConfigs';
import type { MineBuilding } from '../types/location';

import { ReactNode, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { usePlaySfx } from '../components/audio/usePlaySfx';
import { GameDialog } from '../components/game/GameDialog';
import { JadeCutterDialog } from '../components/game/JadeCutterDialog';
import { AttunementExtractorDialog } from '../components/game/AttunementExtractorDialog';
import { RelicAppraiserDialog } from '../components/game/RelicAppraiserDialog';
import { ItemPicker } from '../components/game/ItemPicker';
import LocationCharacterList from '../components/game/LocationCharacterList';
import { LocationCharacterRail } from '../components/game/LocationCharacterRail';
import { MonthEndDialog } from '../components/game/MonthEndDialog';
import { DemoCompleteDialog } from '../components/game/DemoCompleteDialog';
import PlayerComponent from '../components/game/PlayerComponent';
import { useGameFlags } from '../components/hooks/useGameFlags';
import { useLocationCharacters } from '../components/hooks/useLocationCharacters';
import BackgroundImage from '../components/mui/BackgroundImage';
import TutorialWrapper from '../components/tutorial/TutorialWrapper';
import { useTutorialSurface } from '../components/tutorial/tutorialContext';
import { GameTooltip } from '../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../components/tooltip/GameTooltipBox';
import { locationMap } from '../data/locations/locations';
import { questMap } from '../data/quests/quests';
import {
  cultivationRoomButton,
  furnacePagodaButton,
  healerButton,
  manualPavilionButton,
  missionHallButton,
  requestBoardButton,
  travelButton,
} from '../data/tutorial/tutorialIds';
import type { AppDispatch, RootState } from '../store';
import { startEvent, triggerMapEvent } from '../store/slices/event/eventSlice';
import { removeItem } from '../store/slices/inventorySlice';
import { initMysticalRegion } from '../store/slices/mysticalRegionSlice';
import { initDelve } from '../store/slices/soulShardDelveSlice';
import { soulShardDelveMap } from '../data/soulShardDelve/soulShardDelves';
import { navigate, navigateToGuidance, navigateToMarket } from '../store/slices/screenSlice';
import {
  BuildingType,
  ExpeditionBuilding,
  GameLocation,
  JadeCutterBuilding,
  LibraryBuilding,
  LocationBuilding,
  MarketBuilding,
  buildingTypeToName,
} from '../types/location';
import { evalExp } from '../util/evalExpNoFloor';
import { isBuildingVisible } from '../util/isBuildingVisible';
import { useKeybinding } from '../components/hooks/keybinding/useKeybinding';
import { GameButton } from '../components/mui/GameButton';
import { GameIconButton } from '../components/mui/GameIconButton';
import { markExploration, setFlag } from '../store/slices/gameDataSlice';
import { advanceDays } from '../store/slices/calendarSlice';
import { changeCurrentLocation } from '../store/slices/locationSlice';
import { getExplorationAmount } from '../util/getExplorationBonus';
import { recordCompleteEvent } from '../store/slices/monthSlice';
import {
  getQuestCurrentStepIndex,
  getQuestCurrentStep,
  createMissionHallRewardEvent,
  removeQuest,
  getQuestCurrentStepFromIndex,
} from '../store/slices/questSlice';
import { GameEvent } from '../types/event';
import { useCalendarEvents } from '../components/hooks/useCalendarEvents';
import { CalendarEvent } from '../types/calendar';
import { QuestProgressState } from '../types/quest';
import { realms } from '../types/realm';
import { setInHouse } from '../store/slices/houseSlice';
import { buildingTypeIcon } from '../data/locations/buildingTypeIcon';
import { guildMap } from '../data/guilds/guilds';
import { setSelectedGuild } from '../store/slices/guildSlice';
import { getActiveMapEvents } from '../util/mapEventUtils';
import { GameScreen } from '../types';
import { observerRecipes } from '../data/flags/guildFlags';
import { advanceTutorial } from '../store/slices/tutorialSlice';
import { eventHasCombatStep } from '../util/eventHasCombatStep';
import { ExpeditionTeamsDisplay } from './expedition/ExpeditionTeamsDisplay';
import { LocationQuestButton } from './location/LocationQuestButton';
import { ServiceEmblem } from './location/ServiceEmblem';
import { buildingBorderColors } from './location/buildingBorderColors';
import { soulShardsUnlocked } from '../data/quests/questFlags';
import { locationQuestButtonClicked } from '../data/quests/questFlags';
import { questButtonPulseSx } from '../components/game/questHighlightSx';
import {
  locationScenePositions,
  type LocationScenePoint,
} from '../../world-map-editor/shared/locationScene';
import { LocationArtFrame } from '../components/game/LocationArtFrame';
import { getLocationArt } from '../util/getLocationArt';
import { GameSettings } from '../components/contexts/gameSettings/gameSettingsContext';
import { LocationNeighbours } from './location/LocationNeighbours';
import { getZeroDistanceNeighbours } from './location/getZeroDistanceNeighbours';
import { useUnlockedLocations } from '../components/hooks/useUnlockedLocations';
import { SelectedLocationDialog } from './worldMap/SelectedLocationDialog';

interface SectButtonProps {
  image: string;
  name: string;
  rngSeed: string;
  onClick: () => void;
  disabled: boolean;
  disabledTooltip?: string;
  elementId?: string;
  tutorialEnabled?: boolean;
  keybinding?: string;
  buildingId?: string;
  position: LocationScenePoint;
  hasNotification?: boolean;
  emblemKind?: BuildingType;
  borderKind?: BuildingType;
}

// Expansion and highlighting share the tile's hover area, including its label.
const buildingIconHoverSelector = '.location-building-content:hover &:not(:disabled)';

const SectButtonImpl: React.FC<SectButtonProps> = (props) => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const { locationBuildingIconScale } = useContext(GameSettings);
  const iconScale = locationBuildingIconScale ?? 1.3;
  const iconSize = 64 * iconScale;
  const hoverSize = iconSize * 1.3;
  const hoverOffset = (hoverSize - iconSize) / 2;

  useKeybinding(
    0,
    !props.disabled && props.keybinding ? { [props.keybinding]: props.onClick } : undefined,
  );

  const disabledTooltip = props.disabledTooltip;
  const borderColor = props.disabled
    ? '#666666'
    : buildingBorderColors[props.borderKind ?? props.emblemKind ?? 'custom'];

  const enterBuilding = () => {
    props.onClick();
    playSfx('BuildingEnter');
    if (props.elementId) {
      dispatch(advanceTutorial(props.elementId));
    }
  };

  const innerContent = (
    <Box
      role="button"
      tabIndex={props.disabled ? -1 : 0}
      aria-disabled={props.disabled}
      className="location-building-content"
      onClick={props.disabled ? undefined : enterBuilding}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        cursor: props.disabled ? undefined : 'pointer',
        'html[data-controller-active="true"] &[data-controller-focus="true"]': {
          outline: 'none !important',
          '& .location-building-icon': {
            outline: '3px solid #f0cd70 !important',
            outlineOffset: '3px',
          },
          '& .location-building-name': { color: '#ffe28a !important' },
        },
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
        <Box
          sx={{
            position: 'relative',
            width: iconSize,
            height: iconSize,
            alignSelf: 'center',
          }}
        >
          <GameIconButton
            className="location-building-icon"
            mcpAction={enterBuilding}
            data-controller-ignore
            tabIndex={-1}
            hoverSelector={buildingIconHoverSelector}
            aria-label={t(props.name)}
            disabled={props.disabled}
            sx={{
              width: iconSize,
              height: iconSize,
              minWidth: iconSize,
              flexShrink: 0,
              position: 'absolute',
              top: 0,
              left: 0,
              p: `${8 * iconScale}px`,
              transition:
                'width 0.15s ease, height 0.15s ease, top 0.15s ease, left 0.15s ease, padding 0.15s ease, border-width 0.15s ease',
              border: `3px solid ${borderColor}`,
              outline: '2px solid rgba(24, 16, 8, 0.95)',
              outlineOffset: '1px',
              boxShadow: `inset 0 0 0 1px ${borderColor}33, 0 2px 4px #0009`,
              '&::before': { display: 'none' },
              '&::after': { borderColor: `${borderColor}66` },
              [buildingIconHoverSelector]: {
                width: hoverSize,
                height: hoverSize,
                top: -hoverOffset,
                left: -hoverOffset,
                p: `${10 * iconScale}px`,
                borderWidth: 4 * iconScale,
                borderColor,
                boxShadow: `inset 0 0 0 1px ${borderColor}55, 0 0 10px ${borderColor}55, 0 2px 4px #0009`,
                '&::after': { borderColor: `${borderColor}99` },
              },
            }}
          >
            {props.emblemKind &&
            props.emblemKind !== 'custom' &&
            props.emblemKind !== 'guild' &&
            props.emblemKind !== 'modBuilding' ? (
              <ServiceEmblem kind={props.emblemKind} />
            ) : (
              <Box
                aria-hidden="true"
                component="img"
                src={props.image}
                sx={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  userSelect: 'none',
                  pointerEvents: 'none',
                }}
              />
            )}
          </GameIconButton>
          {props.hasNotification && (
            <Box
              component="span"
              aria-hidden="true"
              sx={{
                position: 'absolute',
                top: 0,
                right: -2,
                zIndex: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 22,
                height: 22,
                border: '1px solid #f4d889',
                borderRadius: '50%',
                backgroundColor: '#b3261e',
                fontSize: 18,
                fontWeight: 700,
                lineHeight: 1,
                color: '#fff',
                textShadow: '1px 1px 2px #000',
                boxShadow: '0 1px 4px #000',
                pointerEvents: 'none',
              }}
            >
              {t('!')}
            </Box>
          )}
        </Box>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <Typography
            className="location-building-name"
            style={{
              color: props.disabled ? 'darkgrey' : 'white',
            }}
            sx={{
              color: props.disabled ? 'darkgrey' : 'white',
              fontWeight: 600,
              fontSize: 20,
              fontFamily: 'fancyFont',
              zIndex: 10,
              whiteSpace: 'nowrap',
              textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
            }}
          >
            {t(props.name)}
          </Typography>
        </Box>
      </Box>
    </Box>
  );

  const wrappedContent =
    props.disabled && disabledTooltip ? (
      <GameTooltip
        provider={() => (
          <GameTooltipBox>
            <Typography>{t(disabledTooltip)}</Typography>
          </GameTooltipBox>
        )}
      >
        {innerContent}
      </GameTooltip>
    ) : (
      innerContent
    );

  return (
    <TutorialWrapper elementId={props.elementId ?? ''} enabled={props.tutorialEnabled}>
      <Box
        className="location-building-tile"
        data-building-id={props.buildingId}
        sx={{
          position: 'absolute',
          left: `${props.position.x * 100}%`,
          top: `${props.position.y * 100}%`,
          transform: 'translate(-50%, -50%)',
          width: 'max-content',
          minWidth: 120,
          pointerEvents: 'auto',
        }}
      >
        {wrappedContent}
      </Box>
    </TutorialWrapper>
  );
};

export const SectButton = React.memo(SectButtonImpl, (prev, next) => {
  return (
    prev.buildingId === next.buildingId &&
    prev.position === next.position &&
    prev.emblemKind === next.emblemKind &&
    prev.borderKind === next.borderKind &&
    prev.disabled === next.disabled &&
    prev.disabledTooltip === next.disabledTooltip &&
    prev.elementId === next.elementId &&
    prev.tutorialEnabled === next.tutorialEnabled &&
    prev.keybinding === next.keybinding &&
    prev.hasNotification === next.hasNotification &&
    prev.image === next.image &&
    prev.name === next.name &&
    prev.rngSeed === next.rngSeed &&
    prev.onClick === next.onClick
  );
});

export const LocationScreen: React.FC = () => {
  const controllerActive = useContext(ControllerContext).active;
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const player = useSelector((state: RootState) => state.player.player);
  const locationData = useSelector((state: RootState) => state.location);
  const month = useSelector((state: RootState) => state.month);
  const quests = useSelector((state: RootState) => state.quests);
  const calendar = useSelector((state: RootState) => state.calendar);
  const selectedLocation = useSelector(
    (state: RootState) => state.selectedLocation.selectedLocation,
  );
  const { get: getUnlockedLocations } = useUnlockedLocations();
  const unlocked = getUnlockedLocations();

  const [showLocationEvents, setShowLocationEvents] = useState(false);
  const [selectRegionKey, setSelectRegionKey] = useState<boolean>(false);
  const [jadeCutterOpen, setJadeCutterOpen] = useState<boolean>(false);
  const [extractorOpen, setExtractorOpen] = useState(false);
  const [relicAppraiserOpen, setRelicAppraiserOpen] = useState(false);
  const [bloomAltarOpen, setBloomAltarOpen] = useState(false);
  const [bloomCleansingAltarOpen, setBloomCleansingAltarOpen] = useState(false);
  const [selectExpeditionTeam, setExpeditionTeam] = useState<boolean>(false);

  const { flags, flagsJSON } = useGameFlags();
  const highlightLocationQuestButtons = !flags[locationQuestButtonClicked];
  const shortcuts = getZeroDistanceNeighbours(locationData.current, unlocked.locations, flags);
  const neighbours = shortcuts.filter((shortcut) => shortcut.name !== locationData.current);
  const travel = () => {
    const currentLocation = locationMap[locationData.current];
    if (currentLocation.leaveAction) {
      dispatch(
        startEvent({
          player,
          gameEvent: { location: currentLocation.name, steps: currentLocation.leaveAction.steps },
        }),
      );
    } else {
      dispatch(navigate('map'));
    }
    dispatch(advanceTutorial(travelButton));
    playSfx('BuildingEnter');
  };
  useKeybinding(0, { t: travel });
  const { getEventsForYear } = useCalendarEvents();

  const questsWithSteps: { quest: QuestProgressState; step: number }[] = useMemo(
    () =>
      quests.quests.map((e) => ({
        quest: e,
        step: getQuestCurrentStepIndex(e, flags),
      })),
    [quests, flagsJSON],
  );

  const calendarEvents = getEventsForYear(calendar.year).filter((e) => e.month === calendar.month);

  const getLocationCharacters = useLocationCharacters(flags, flagsJSON);

  const getLocationQuests = (location: GameLocation): QuestProgressState[] => {
    const locationCharacters = getLocationCharacters(location);

    return questsWithSteps
      .filter((e) => {
        const currentStep = getQuestCurrentStepFromIndex(e.quest, e.step);
        if (!currentStep) {
          return false;
        }

        if (currentStep.kind === 'event') {
          return isQuestStepAtLocation(currentStep, location);
        } else if (currentStep.kind === 'guidance') {
          return isQuestStepAtLocation(currentStep, location);
        } else if (currentStep.kind === 'speakToCharacter') {
          return Boolean(
            locationCharacters.find((e) => e.character.name === currentStep.character),
          );
        }

        return false;
      })
      .map((e) => e.quest);
  };

  const markLocationQuestButtonClicked = () => {
    dispatch(setFlag({ flag: locationQuestButtonClicked, value: 1 }));
  };

  const getLocationCalendarEvents = (location: GameLocation): CalendarEvent[] => {
    return calendarEvents
      .filter((e) => (e.event?.location ?? e.location!) === location.name)
      .filter(
        (e) => !month.completedEvents.includes(e.name + '_' + (e.event?.location ?? e.location!)),
      );
  };

  const getMissionHallQuests = (location: GameLocation): QuestProgressState[] => {
    return questsWithSteps
      .filter((e) => {
        const step = getQuestCurrentStepFromIndex(e.quest, e.step);
        return step.kind === 'missionHall' && isQuestStepAtLocation(step, location);
      })
      .map((e) => e.quest);
  };

  const hasLocationEventsOrQuests = (location: GameLocation): boolean => {
    const hasLocationCalendarNotification = getLocationCalendarEvents(location).some((event) => {
      const hasVisibleBuildingForEvent = location.buildings?.some(
        (building) =>
          building.kind === 'custom' &&
          building.calendarEventName === event.name &&
          isBuildingVisible(building, flags),
      );
      return !hasVisibleBuildingForEvent || location.name !== locationData.current;
    });

    return (
      getActiveMapEvents(location.name, locationData.locations[location.name], false, flags)
        .length > 0 ||
      getLocationQuests(location).length > 0 ||
      hasLocationCalendarNotification ||
      getMissionHallQuests(location).length > 0
    );
  };

  const travelToNeighbour = (destination: GameLocation) => {
    if (month.monthEnd) {
      return;
    }

    // Neighbour rail entries are all zero-distance locations, so right-click
    // can travel immediately without waiting for the destination dialog.
    dispatch(advanceDays(0));
    dispatch(changeCurrentLocation(destination.name));
    playSfx(player.mount ? 'Fly' : 'Footstep');
  };

  const location: GameLocation = locationMap[locationData.current];
  const missionHallQuests = getMissionHallQuests(location);
  useTutorialSurface(location?.tutorialContext ?? tutorialContexts.location, 0);

  if (!location) {
    dispatch(navigate('map'));
  }

  useDiscordPresence(
    t('In {location}', {
      location: location?.displayName ?? location?.name ?? '',
    }),
  );

  const validBuildings = useMemo(
    () => location.buildings?.filter((e) => isBuildingVisible(e, flags)) ?? [],
    [location.buildings, flags],
  );

  const buildings = useMemo(() => new Set(validBuildings.map((e) => e.kind)), [validBuildings]);

  const positions = useMemo(
    () => locationScenePositions(location.name, location.buildings ?? []),
    [location.name, location.buildings],
  );
  const getBuildingPositionProps = (target: string | LocationBuilding) => {
    const building =
      typeof target === 'string'
        ? validBuildings.find((candidate) => candidate.kind === target.split('-')[0])
        : target;
    const index = building ? (location.buildings?.indexOf(building) ?? -1) : -1;
    return {
      buildingId: `${building?.kind}-${index}`,
      position: building?.coordinates
        ? { x: building.coordinates.x / 100, y: building.coordinates.y / 100 }
        : (building?.position ?? positions[index]),
      emblemKind: building?.kind,
      borderKind: building?.kind === 'custom' ? building.borderKind : building?.kind,
    };
  };
  const buildingMap = new Map<BuildingType, LocationBuilding>(
    validBuildings.map((e) => [e.kind, e]),
  );
  const craftingBuilding = validBuildings.find((building) => building.kind === 'crafting');
  const craftingIntroduction =
    craftingBuilding?.introduction && evalExp(craftingBuilding.introduction.condition, flags)
      ? craftingBuilding.introduction
      : undefined;
  const requestBoardBuilding = validBuildings.find((building) => building.kind === 'requestBoard');
  const marketBuildings = validBuildings.filter(
    (building): building is MarketBuilding => building.kind === 'market',
  );
  const houseBuilding = validBuildings.find((e) => e.kind === 'house');
  const addCustomBuilding = (entry: LocationBuilding) => {
    const building = entry.kind === 'custom' ? entry : undefined;
    if (building) {
      const nameKey = building.displayName ?? building.name;
      const seed =
        typeof nameKey === 'string' ? nameKey : 'key' in nameKey ? nameKey.key : nameKey.one;
      return (
        <SectButton
          image={building.icon}

          name={t(building.displayName ?? building.name)}
          rngSeed={seed}
          hasNotification={Boolean(
            building.calendarEventName &&
              getLocationCalendarEvents(location).some(
                (event) => event.name === building.calendarEventName,
              ) &&
              (!building.notificationCondition ||
                evalExp(building.notificationCondition, flags)),
          )}
          onClick={() => {
            if (building.screen) {
              dispatch(navigate(building.screen));
              return;
            }
            dispatch(
              startEvent({
                player,
                gameEvent: {
                  location: location.name,
                  steps: [...building.eventSteps],
                },
              }),
            );
          }}
          disabled={building.disabled !== undefined && Boolean(evalExp(building.disabled, flags))}

          {...getBuildingPositionProps(entry)}
        />
      );
    }

    const guildBuilding = entry.kind === 'guild' ? entry : undefined;

    if (guildBuilding) {
      const guild = guildMap[guildBuilding.guild];
      return (
        <SectButton
          image={guild.icon}

          name={t(guild.displayName ?? guild.name)}
          rngSeed={guild.name}
          onClick={() => {
            dispatch(setSelectedGuild(guildBuilding.guild));
          }}
          disabled={false}

          {...getBuildingPositionProps(entry)}
        />
      );
    }

    const modBuilding = entry.kind === 'modBuilding' ? entry : undefined;
    if (modBuilding) {
      return (
        <SectButton
          image={modBuilding.icon}

          name={t(modBuilding.name)}
          rngSeed={modBuilding.name}
          onClick={() => {
            dispatch(navigate(modBuilding.screen as GameScreen));
          }}
          disabled={
            modBuilding.disabled !== undefined && Boolean(evalExp(modBuilding.disabled, flags))
          }

          {...getBuildingPositionProps(entry)}
        />
      );
    }

    const delveBuilding = entry.kind === 'soulShardDelve' ? entry : undefined;
    if (delveBuilding && flags[soulShardsUnlocked]) {
      const config = soulShardDelveMap[delveBuilding.delveKey];
      const delveLocation = locationMap[config?.location ?? ''];

      if (config && delveLocation) {
        return (
          <SectButton
            image={delveLocation.icon}

            name={t(delveLocation.displayName ?? delveLocation.name)}
            rngSeed={delveBuilding.delveKey}
            onClick={() => {
              dispatch(initDelve(delveBuilding.delveKey));
              playSfx('Confirm');
            }}
            disabled={false}
            {...getBuildingPositionProps(entry)}
          />
        );
      }
    }
  };

  const getLocationEventButtons = () => {
    const output: ReactNode[] = [];
    const getOptionKeybinding = (index: number) =>
      showLocationEvents && index < 9 ? `${index + 1}` : undefined;

    const locationState = locationData.locations[location.name];

    for (const mapEvent of getActiveMapEvents(location.name, locationState, false, flags)) {
      output.push(
        <GameButton
          key={mapEvent.name}
          keybinding={getOptionKeybinding(output.length)}
          keyContext="dialog"
          onClick={() => {
            const started = dispatch(triggerMapEvent(location.name, mapEvent));
            if (started) {
              playSfx('ChangeTab');
            }
          }}
        >
          {t(mapEvent.name)}
        </GameButton>,
      );
    }

    for (const questProgress of getLocationQuests(location)) {
      const questDef = questMap[questProgress.name];
      const currentIndex = getQuestCurrentStepIndex(questProgress, flags);
      const currentStep = getQuestCurrentStep(questProgress, flags);

      if (currentStep.kind === 'guidance') {
        output.push(
          <LocationQuestButton
            key={questProgress.name}
            name={t(questDef?.displayName ?? questProgress.name)}
            injuredBlock={false}
            keybinding={getOptionKeybinding(output.length)}
            highlighted={highlightLocationQuestButtons}
            onClick={() => {
              markLocationQuestButtonClicked();
              dispatch(navigateToGuidance(questProgress.name));
              playSfx('Confirm');
            }}
          />,
        );
      } else if (currentStep.kind === 'event') {
        const event = { ...currentStep.event, location: location.name };
        const injuredBlock = !!player.injured && eventHasCombatStep(event.steps);

        output.push(
          <LocationQuestButton
            key={questProgress.name}
            name={t(questDef?.displayName ?? questProgress.name)}
            injuredBlock={injuredBlock}
            keybinding={getOptionKeybinding(output.length)}
            highlighted={highlightLocationQuestButtons}
            onClick={() => {
              markLocationQuestButtonClicked();
              // Guard against clobbering an already-active event. Without
              // the `started` check, `initEvent` would silently no-op while
              // `advanceEvent` advanced the wrong event, draining it (and
              // any quest attached to it) without ever showing the quest
              // intro. See issue #8322.
              const started = dispatch(
                startEvent({
                  player,
                  gameEvent: event,
                  quest: !currentStep.completionCondition
                    ? { name: questProgress.name, index: currentIndex }
                    : undefined,
                }),
              );
              if (!started) {
                return;
              }
              dispatch(
                markExploration({
                  location: location.name,
                  amount: getExplorationAmount(player),
                }),
              );
              playSfx('Confirm');
            }}
          />,
        );
      } else if (currentStep.kind === 'speakToCharacter') {
        const event: GameEvent = {
          location: location.name,
          steps: currentStep.event,
        };
        const injuredBlock = !!player.injured && eventHasCombatStep(event.steps);

        output.push(
          <LocationQuestButton
            key={questProgress.name}
            name={t(questDef?.displayName ?? questProgress.name)}
            injuredBlock={injuredBlock}
            keybinding={getOptionKeybinding(output.length)}
            highlighted={highlightLocationQuestButtons}
            onClick={() => {
              markLocationQuestButtonClicked();
              // Same clobber guard as the `kind === 'event'` branch above.
              // See issue #8322.
              const started = dispatch(
                startEvent({
                  player,
                  gameEvent: event,
                  quest: !currentStep.completionCondition
                    ? { name: questProgress.name, index: currentIndex }
                    : undefined,
                }),
              );
              if (!started) {
                return;
              }
              dispatch(
                markExploration({
                  location: location.name,
                  amount: getExplorationAmount(player),
                }),
              );
              playSfx('Confirm');
            }}
          />,
        );
      }
    }

    for (const event of getLocationCalendarEvents(location)) {
      if (!event.event) {
        continue;
      }

      output.push(
        <GameButton
          keybinding={getOptionKeybinding(output.length)}
          keyContext="dialog"
          onClick={() => {
            const started = dispatch(startEvent({ player, gameEvent: event.event! }));
            if (!started) {
              return;
            }
            if (!event.reentrant) {
              dispatch(recordCompleteEvent(event.name + '_' + event.event!.location));
            }
            dispatch(
              markExploration({
                location: location.name,
                amount: getExplorationAmount(player),
              }),
            );
            playSfx('Confirm');
          }}
        >
          {t(event.name)}
        </GameButton>,
      );
    }

    for (const questProgress of missionHallQuests) {
      const questDef = questMap[questProgress.name];
      output.push(
        <GameButton
          keybinding={getOptionKeybinding(output.length)}
          keyContext="dialog"
          onClick={() => {
            const started = dispatch(
              startEvent({
                player,
                gameEvent: createMissionHallRewardEvent([questProgress], flags)!,
              }),
            );
            if (!started) {
              return;
            }
            dispatch(
              markExploration({
                location: location.name,
                amount: getExplorationAmount(player),
              }),
            );
            dispatch(removeQuest(questProgress.name));
            playSfx('Confirm');
          }}
        >
          {t('Complete: {quest}', {
            quest: t(questDef?.displayName ?? questProgress.name),
          })}
        </GameButton>,
      );
    }

    return output;
  };

  const handInAllMissionsButton =
    missionHallQuests.length > 1 ? (
      <GameButton
        onClick={() => {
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
            markExploration({
              location: location.name,
              amount: getExplorationAmount(player),
            }),
          );
          missionHallQuests.forEach((quest) => dispatch(removeQuest(quest.name)));
          playSfx('Confirm');
        }}
      >
        {t('Hand in {count} sect [[{count} | 1 : mission | missions]]', {
          count: missionHallQuests.length,
        })}
      </GameButton>
    ) : null;

  const addHouseButton = () => {
    if (!houseBuilding || houseBuilding.kind !== 'house') {
      return null;
    }

    return (
      <SectButton
        image={buildingTypeIcon['house']}

        name={t(houseBuilding.houseDef.name)}
        rngSeed={houseBuilding.houseDef.name}
        onClick={() => {
          dispatch(setInHouse(true));
        }}
        disabled={!evalExp(houseBuilding.unlockCondition, flags)}
        {...getBuildingPositionProps('house')}
      />
    );
  };

  const locationEventButtons = getLocationEventButtons();
  const hasLocationQuests = getLocationQuests(location).length > 0;

  return (
    <Box
      sx={{
        position: 'relative',
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <BackgroundImage image={location.image} screenEffect={location.screenEffect} />
      <Box
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          background: 'rgba(0,0,0,0.5)',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          // Reserve room for the quest tracker above the frame's raised title banner.
          top: 85,
          left: 80,
          right: 80,
          bottom: 110,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
          containerType: 'size',
          zIndex: 1,
        }}
      >
        <LocationArtFrame
          image={getLocationArt(location, flags)}
          fallbackImage={location.image}
          title={t(location.displayName ?? location.name)}
          characterRail={
            <>
              <LocationCharacterRail count={getLocationCharacters(location).length}>
                <LocationCharacterList
                  location={location.name}
                  characters={getLocationCharacters(location)}
                  canClick={true}
                  flags={flags}
                />
              </LocationCharacterRail>
              <LocationNeighbours
                neighbours={shortcuts}
                currentLocation={location.name}
                hasEvents={hasLocationEventsOrQuests}
                onTravel={travelToNeighbour}
              />
            </>
          }
          footer={
            <TutorialWrapper elementId={travelButton}>
              <GameButton
                onClick={travel}
                disabled={false}
                sx={{ minWidth: 180, height: 60, fontSize: 24 }}
              >
                {location.leaveAction?.alternateName &&
                evalExp(location.leaveAction.alternateName.condition, flags)
                  ? t(location.leaveAction.alternateName.name)
                  : location.leaveAction?.name !== undefined
                    ? t(location.leaveAction.name)
                    : t('Travel')}
              </GameButton>
            </TutorialWrapper>
          }
        >
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              '& .location-scene-row': { display: 'contents' },
              '& .location-scene-row > div:empty': { display: 'none' },
            }}
          >
            {validBuildings.map((building, index) => (
              <React.Fragment key={`${building.kind}-${index}`}>
                {addCustomBuilding(building)}
              </React.Fragment>
            ))}
            <Box
              className="location-scene-row"
              sx={{
                display: 'contents',
                flexGrow: 1,
              }}
            >
              <Box
                sx={{
                  flexGrow: 0.5,
                }}
              />

              <Box
                sx={{
                  flexGrow: 0.5,
                }}
              />
              {buildings.has('cultivation') ? (
                <SectButton
                  image={buildingTypeIcon['cultivation']}
                  name={t(buildingTypeToName.cultivation)}
                  rngSeed="Cultivation Chamber"
                  onClick={() => {
                    dispatch(navigate('cultivation'));
                  }}
                  disabled={false}
                  elementId={cultivationRoomButton}
                  {...getBuildingPositionProps('cultivation')}
                />
              ) : (
                <Box
                  sx={{
                    width: '150px',
                    height: '150px',
                  }}
                />
              )}
              <Box
                sx={{
                  flexGrow: 1,
                }}
              />

              <Box
                sx={{
                  flexGrow: 1,
                }}
              />

              <Box
                sx={{
                  flexGrow: 1,
                }}
              />
            </Box>
            <Box
              className="location-scene-row"
              sx={{
                display: 'contents',
                flexGrow: 1,
              }}
            >
              <Box
                sx={{
                  flexGrow: 1,
                }}
              />
              {buildings.has('mission') ? (
                <SectButton
                  image={buildingTypeIcon['mission']}
                  name={t(buildingTypeToName.mission)}
                  rngSeed="Mission Hall"
                  onClick={() => {
                    dispatch(navigate('mission'));
                  }}
                  disabled={false}
                  elementId={missionHallButton}
                  {...getBuildingPositionProps('mission')}
                />
              ) : (
                <Box
                  sx={{
                    width: '150px',
                    height: '150px',
                  }}
                />
              )}

              <Box
                sx={{
                  flexGrow: 1,
                }}
              />
              {buildings.has('crafting') ? (
                <SectButton
                  image={buildingTypeIcon['crafting']}
                  name={t('Furnace Pagoda', undefined, 'location')}
                  rngSeed="Furnace Pagoda"
                  onClick={() => {
                    if (craftingIntroduction) {
                      dispatch(
                        startEvent({
                          player,
                          gameEvent: { location: location.name, steps: craftingIntroduction.steps },
                        }),
                      );
                    } else {
                      dispatch(navigate('recipe'));
                    }
                  }}
                  disabled={false}
                  elementId={furnacePagodaButton}
                  {...getBuildingPositionProps('crafting')}
                />
              ) : (
                <Box
                  sx={{
                    width: '150px',
                    height: '150px',
                  }}
                />
              )}
              {buildings.has('mysticalRegion') ? (
                <SectButton
                  image={buildingTypeIcon['mysticalRegion']}
                  name={t(buildingTypeToName.mysticalRegion)}
                  rngSeed="Mystical Region"
                  onClick={() => {
                    setSelectRegionKey(true);
                    playSfx('ChangeTab');
                  }}
                  disabled={player.injured || player.stances.length === 0}
                  disabledTooltip={
                    player.injured ? t('You are injured and cannot enter') : undefined
                  }
                  {...getBuildingPositionProps('mysticalRegion')}
                />
              ) : null}
              {buildings.has('expedition') && (
                <SectButton
                  image={buildingTypeIcon['expedition']}
                  name={t('{name} Expedition', {
                    name: (
                      location.buildings?.find((e) => e.kind === 'expedition') as ExpeditionBuilding
                    )?.name,
                  })}
                  rngSeed="Expedition"
                  onClick={() => {
                    setExpeditionTeam(true);
                    playSfx('ChangeTab');
                  }}

                  disabled={false}
                  {...getBuildingPositionProps('expedition')}
                />
              )}
              <Box
                sx={{
                  flexGrow: 0.5,
                }}
              />

              <Box
                sx={{
                  width: '150px',
                  height: '150px',
                }}
              />
              {buildings.has('research') && (
                <SectButton
                  image={buildingTypeIcon['research']}
                  name={t(buildingTypeToName.research)}
                  rngSeed="Vault of Infinite Reflections"
                  onClick={() => {
                    dispatch(navigate('research'));
                  }}
                  disabled={false}
                  {...getBuildingPositionProps('research')}
                />
              )}
              {buildings.has('reforge') && (
                <SectButton
                  image={buildingTypeIcon['reforge']}
                  name={t('Reforge Workshop', undefined, 'location')}
                  rngSeed="Reforge Workshop"

                  onClick={() => {
                    dispatch(navigate('reforge'));
                  }}
                  disabled={false}
                  {...getBuildingPositionProps('reforge')}
                />
              )}
              <Box
                sx={{
                  flexGrow: 0.5,
                }}
              />
              {buildings.has('recipe') && location.name === 'Nine Mountain Sect' ? (
                <SectButton
                  image={buildingTypeIcon['recipe']}
                  name={t('Recipe Library', undefined, 'location')}
                  rngSeed="Recipe Library"
                  onClick={() => {
                    dispatch(navigate('recipeLibrary'));
                  }}
                  disabled={false}

                  {...getBuildingPositionProps('recipe-Nine Mountain Sect')}
                />
              ) : (
                <Box
                  sx={{
                    width: '150px',
                    height: '150px',
                  }}
                />
              )}
              {buildings.has('requestBoard') && (
                <SectButton
                  image={buildingTypeIcon['requestBoard']}
                  name={t(
                    requestBoardBuilding?.displayName ?? 'Request Board',
                    undefined,
                    'location',
                  )}
                  rngSeed="Request Board"
                  elementId={requestBoardButton}
                  onClick={() => {
                    dispatch(navigate('requestBoard'));
                  }}
                  disabled={false}

                  {...getBuildingPositionProps('requestBoard')}
                />
              )}

              {buildings.has('library') && (
                <SectButton
                  image={buildingTypeIcon['library']}
                  name={t(
                    (location.buildings?.find((e) => e.kind === 'library') as LibraryBuilding)
                      ?.title,
                  )}
                  rngSeed={
                    (location.buildings?.find((e) => e.kind === 'library') as LibraryBuilding)
                      ?.title ?? 'library'
                  }
                  onClick={() => {
                    dispatch(navigate('library'));
                  }}
                  disabled={false}

                  {...getBuildingPositionProps('library')}
                />
              )}
              {buildings.has('manual') ? (
                <SectButton
                  image={buildingTypeIcon['manual']}
                  name={t('Manual Pavilion', undefined, 'location')}
                  rngSeed="Manual Pavilion"
                  onClick={() => {
                    dispatch(navigate('manual'));
                  }}
                  disabled={false}
                  elementId={manualPavilionButton}

                  {...getBuildingPositionProps('manual')}
                />
              ) : (
                <Box
                  sx={{
                    width: '150px',
                    height: '150px',
                  }}
                />
              )}

              {buildings.has('recipe') && location.name === 'Falling Star Observatory' ? (
                <SectButton
                  image={buildingTypeIcon['recipe']}
                  name={t('Recipe Library', undefined, 'location')}
                  rngSeed="Recipe Library Observatory"
                  onClick={() => {
                    dispatch(navigate('recipeLibrary'));
                  }}
                  disabled={!flags[observerRecipes]}

                  {...getBuildingPositionProps('recipe-Falling Star Observatory')}
                />
              ) : (
                <Box
                  sx={{
                    width: '150px',
                    height: '150px',
                  }}
                />
              )}
              {buildings.has('rumours') && (
                <SectButton
                  image={buildingTypeIcon['rumours']}
                  name={t('Rumour Trader', undefined, 'location')}
                  rngSeed="Rumour Trader"
                  onClick={() => {
                    dispatch(navigate('rumours'));
                  }}
                  disabled={false}

                  {...getBuildingPositionProps('rumours')}
                />
              )}
              <Box
                sx={{
                  flexGrow: 1.3,
                }}
              />
            </Box>
            <Box
              className="location-scene-row"
              sx={{
                display: 'contents',
                flexGrow: 1,
              }}
            >
              <Box
                sx={{
                  flexGrow: 1,
                }}
              />
              {buildings.has('herbField') ? (
                <SectButton
                  image={buildingTypeIcon['herbField']}
                  name={t('Herb Field', undefined, 'location')}
                  rngSeed="Herb Field"
                  onClick={() => {
                    dispatch(navigate('herbField'));
                  }}
                  disabled={
                    buildingMap.get('herbField')?.disabled
                      ? evalExp(buildingMap.get('herbField')!.disabled!, flags) !== 0
                      : false
                  }
                  {...getBuildingPositionProps('herbField')}
                />
              ) : (
                <Box
                  sx={{
                    width: '150px',
                    height: '150px',
                  }}
                />
              )}
              {buildings.has('trainingGround') && (
                <SectButton
                  image={buildingTypeIcon['trainingGround']}
                  name={t('Training Ground', undefined, 'location')}
                  rngSeed="Training Ground"
                  onClick={() => {
                    dispatch(navigate('trainingGround'));
                  }}
                  disabled={false}
                  {...getBuildingPositionProps('trainingGround')}
                />
              )}

              {buildings.has('sectRegistry') && (
                <SectButton
                  image={buildingTypeIcon.sectRegistry}
                  name={t(buildingTypeToName.sectRegistry)}
                  rngSeed="Sect Registry"
                  onClick={() => {
                    dispatch(navigate('sectRegistry'));
                  }}
                  disabled={false}
                  {...getBuildingPositionProps('sectRegistry')}
                />
              )}

              {buildings.has('tenThousandFlames') && (
                <SectButton
                  image={buildingTypeIcon['tenThousandFlames']}
                  name={t('Furnace of Ten Thousand Flames', undefined, 'location')}
                  rngSeed="Furnace of Ten Thousand Flames"
                  onClick={() => {
                    dispatch(navigate('tenThousandFlames'));
                  }}
                  disabled={false}
                  {...getBuildingPositionProps('tenThousandFlames')}
                />
              )}
              {buildings.has('mine') ? (
                (() => {
                  const mineBuilding = buildingMap.get('mine') as MineBuilding | undefined;
                  const mineConfig = mineBuilding ? getMineConfig(mineBuilding.mineId) : undefined;
                  const mineName = mineConfig?.locationName ?? buildingTypeToName.mine;
                  return (
                    <SectButton
                      image={buildingTypeIcon['mine']}
                      name={t(mineName)}
                      rngSeed={mineName}
                      onClick={() => {
                        dispatch(navigate('mine'));
                      }}
                      disabled={
                        mineBuilding?.disabled ? evalExp(mineBuilding.disabled, flags) !== 0 : false
                      }
                      {...getBuildingPositionProps('mine')}
                    />
                  );
                })()
              ) : (
                <Box
                  sx={{
                    width: '150px',
                    height: '150px',
                  }}
                />
              )}
              {addHouseButton()}
              {buildings.has('compendium') ? (
                <SectButton
                  image={buildingTypeIcon['compendium']}
                  name={t(buildingTypeToName.compendium)}
                  rngSeed="Material Compendium"
                  onClick={() => {
                    dispatch(navigate('compendium'));
                  }}
                  disabled={false}
                  {...getBuildingPositionProps('compendium')}
                />
              ) : (
                <Box
                  sx={{
                    width: '150px',
                    height: '150px',
                  }}
                />
              )}

              <Box
                sx={{
                  flexGrow: 0.5,
                }}
              />

              {buildings.has('altar') && (
                <SectButton
                  image={buildingTypeIcon['altar']}
                  name={t(buildingTypeToName.altar)}
                  rngSeed="Compression Altar"
                  onClick={() => {
                    dispatch(navigate('altar'));
                  }}
                  disabled={false}
                  elementId={healerButton}

                  {...getBuildingPositionProps('altar')}
                />
              )}
              <Box
                sx={{
                  flexGrow: 0.5,
                }}
              />

              {buildings.has('enchantmentShop') && (
                <SectButton
                  image={buildingTypeIcon['enchantmentShop']}
                  name={t(buildingTypeToName.enchantmentShop)}
                  rngSeed="Enchantment Shop"
                  onClick={() => {
                    dispatch(navigate('enchantmentShop'));
                  }}
                  disabled={false}
                  {...getBuildingPositionProps('enchantmentShop')}
                />
              )}

              {buildings.has('healer') ? (
                <SectButton
                  image={buildingTypeIcon['healer']}
                  name={t('Healer', undefined, 'location')}
                  rngSeed="Healer"
                  onClick={() => {
                    dispatch(navigate('healer'));
                  }}
                  disabled={false}
                  elementId={healerButton}
                  {...getBuildingPositionProps('healer')}
                />
              ) : (
                <Box
                  sx={{
                    width: '150px',
                    height: '150px',
                  }}
                />
              )}

              <Box
                sx={{
                  flexGrow: 1,
                }}
              />
              {buildings.has('favourExchange') ? (
                <SectButton
                  image={buildingTypeIcon['favourExchange']}
                  name={t('Favour Exchange', undefined, 'location')}
                  rngSeed="Favour Exchange"
                  onClick={() => {
                    dispatch(navigate('favour'));
                  }}
                  disabled={false}
                  {...getBuildingPositionProps('favourExchange')}
                />
              ) : (
                <Box
                  sx={{
                    width: '150px',
                    height: '150px',
                  }}
                />
              )}
              {buildings.has('vault') && (
                <SectButton
                  image={buildingTypeIcon.vault}
                  name={t('Treasure Vault', undefined, 'location')}
                  rngSeed="Treasure Vault"
                  onClick={() => dispatch(navigate('vault'))}
                  disabled={false}
                  {...getBuildingPositionProps('vault')}
                />
              )}
              <Box
                sx={{
                  flexGrow: 0.8,
                }}
              />

              <Box
                sx={{
                  flexGrow: 0.2,
                }}
              />
              {marketBuildings.length > 0 ? (
                marketBuildings.map((market) => (
                  <SectButton
                    key={market.id ?? 'market'}
                    image={buildingTypeIcon.market}
                    name={
                      market.displayName
                        ? t(market.displayName)
                        : t('Market', undefined, 'location')
                    }
                    rngSeed={market.id ?? 'Market'}
                    onClick={() => dispatch(navigateToMarket(market.id))}
                    disabled={
                      market.disabled !== undefined && Boolean(evalExp(market.disabled, flags))
                    }
                    {...getBuildingPositionProps(market)}
                  />
                ))
              ) : (
                <Box
                  sx={{
                    width: '150px',
                    height: '150px',
                  }}
                />
              )}

              <Box
                sx={{
                  flexGrow: 1.5,
                }}
              />
            </Box>
            <Box
              className="location-scene-row"
              sx={{
                display: 'contents',
                flexGrow: 1,
              }}
            >
              <Box
                sx={{
                  flexGrow: 1,
                }}
              />

              {buildings.has('challengeBoard') && (
                <SectButton
                  image={buildingTypeIcon['challengeBoard']}
                  name={t('Challenge Board', undefined, 'location')}
                  rngSeed="Challenge Board"
                  onClick={() => {
                    dispatch(navigate('challengeBoard'));
                  }}
                  disabled={false}
                  {...getBuildingPositionProps('challengeBoard')}
                />
              )}
              {buildings.has('jadeCutter') && (
                <SectButton
                  image={buildingTypeIcon['jadeCutter']}
                  name={t(buildingTypeToName.jadeCutter)}
                  rngSeed="Jade Cutter"
                  onClick={() => {
                    setJadeCutterOpen(true);
                  }}
                  disabled={false}
                  {...getBuildingPositionProps('jadeCutter')}
                />
              )}
              {buildings.has('bloomAltar') && (
                <SectButton
                  image={buildingTypeIcon.bloomAltar}
                  name={t(buildingTypeToName.bloomAltar)}
                  rngSeed="Bloom Altar"
                  onClick={() => setBloomAltarOpen(true)}
                  disabled={false}
                  {...getBuildingPositionProps('bloomAltar')}
                />
              )}
              {buildings.has('bloomCleansingAltar') && (
                <SectButton
                  image={buildingTypeIcon.bloomCleansingAltar}
                  name={t(buildingTypeToName.bloomCleansingAltar)}
                  rngSeed="Bloom Cleansing Altar"
                  onClick={() => setBloomCleansingAltarOpen(true)}
                  disabled={false}
                  {...getBuildingPositionProps('bloomCleansingAltar')}
                />
              )}
              {buildings.has('attunementExtractor') && (
                <SectButton
                  image={buildingTypeIcon.attunementExtractor}
                  name={t(buildingTypeToName.attunementExtractor)}
                  rngSeed="Attunement Extractor"
                  onClick={() => setExtractorOpen(true)}
                  disabled={false}
                  {...getBuildingPositionProps('attunementExtractor')}
                />
              )}
              {buildings.has('relicAppraiser') && (
                <SectButton
                  image={buildingTypeIcon.relicAppraiser}
                  name={t(buildingTypeToName.relicAppraiser)}
                  rngSeed="Relic Appraiser"
                  onClick={() => setRelicAppraiserOpen(true)}
                  disabled={false}
                  {...getBuildingPositionProps('relicAppraiser')}
                />
              )}
              <Box
                sx={{
                  flexGrow: 1,
                }}
              />
              <Box
                sx={{
                  flexGrow: 1,
                }}
              />

              <Box
                sx={{
                  flexGrow: 0.5,
                }}
              />

              <Box
                sx={{
                  flexGrow: 0.5,
                }}
              />
            </Box>
          </Box>
        </LocationArtFrame>
      </Box>
      {(handInAllMissionsButton || locationEventButtons.length > 0) && (
        <Box
          sx={{
            position: 'absolute',
            bottom: controllerActive ? 56 : 24,
            right: 24,
            zIndex: 11,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: 1,
          }}
        >
          {handInAllMissionsButton}
          {locationEventButtons.length === 1 ? (
            locationEventButtons[0]
          ) : (
            <GameButton
              sx={
                highlightLocationQuestButtons && hasLocationQuests
                  ? questButtonPulseSx
                  : undefined
              }
              onClick={() => setShowLocationEvents(true)}
            >
              {t('Quests and Events ({count})', {
                count: locationEventButtons.length,
              })}
            </GameButton>
          )}
        </Box>
      )}
      {showLocationEvents && locationEventButtons.length > 0 && (
        <GameDialog
          id="location-quests-and-events"
          title={t('Quests and Events')}
          width="sm"
          showBackdrop
          onClose={() => setShowLocationEvents(false)}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 1,
              maxHeight: '60vh',
              overflowY: 'auto',
              p: 2,
              '& button': { flexShrink: 0 },
            }}
          >
            {locationEventButtons}
          </Box>
        </GameDialog>
      )}
      <Box
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          pointerEvents: 'none',
          zIndex: 12,
        }}
      >
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
        <Box
          sx={{
            display: 'flex',
          }}
        >
          <PlayerComponent opaqueBackground />
        </Box>
      </Box>
      {month.monthEnd && <MonthEndDialog />}
      {selectedLocation && neighbours.some((neighbour) => neighbour.name === selectedLocation) && (
        <SelectedLocationDialog
          unlockedLocations={unlocked.names}
          questsWithSteps={questsWithSteps}
          network={{
            [location.name]: neighbours.map((neighbour) => ({
              location: neighbour,
              distance: 0,
              rawDistance: 0,
            })),
          }}
          nodes={[]}
          getLocationQuests={getLocationQuests}
          getLocationCalendarEvents={getLocationCalendarEvents}
          getMissionHallQuests={getMissionHallQuests}
          cullEnemies={questsWithSteps.flatMap(({ quest, step }) => {
            const currentStep = getQuestCurrentStepFromIndex(quest, step);
            return currentStep.kind === 'kill' ? [currentStep.enemy] : [];
          })}
        />
      )}
      <DemoCompleteDialog />
      {jadeCutterOpen && buildingMap.get('jadeCutter') && (
        <JadeCutterDialog
          building={buildingMap.get('jadeCutter') as JadeCutterBuilding}
          onClose={() => setJadeCutterOpen(false)}
        />
      )}
      {bloomAltarOpen && buildings.has('bloomAltar') && (
        <BloomAltarDialog onClose={() => setBloomAltarOpen(false)} />
      )}
      {bloomCleansingAltarOpen && buildings.has('bloomCleansingAltar') && (
        <BloomAltarDialog cleansing onClose={() => setBloomCleansingAltarOpen(false)} />
      )}
      {extractorOpen && buildings.has('attunementExtractor') && (
        <AttunementExtractorDialog onClose={() => setExtractorOpen(false)} />
      )}
      {relicAppraiserOpen && buildings.has('relicAppraiser') && (
        <RelicAppraiserDialog onClose={() => setRelicAppraiserOpen(false)} />
      )}
      {selectRegionKey && (
        <GameDialog
          id="select-mystical-region-key"
          showBackdrop
          onClose={() => setSelectRegionKey(false)}
        >
          <Typography
            sx={{
              fontSize: '200%',
              fontWeight: 600,
              textAlign: 'center',
            }}
          >
            {t('Select Key to open Mystical Region')}
          </Typography>
          <Typography
            sx={{
              fontSize: '120%',
              textAlign: 'center',
              mb: 2,
            }}
          >
            {t('Key will be consumed upon use')}
          </Typography>
          <ItemPicker
            isValid={(e) => e.kind === 'mystical_key'}
            isDisabled={(e) =>
              realms.indexOf(e.realm as (typeof realms)[number]) <
              realms.indexOf(player.realmOverride ?? player.realm)
            }
            disabledTooltip={t('Realm too high')}
            onClick={(e) => {
              dispatch(removeItem({ ...e, stacks: 1 }));
              dispatch(initMysticalRegion(e.name));

              playSfx('Confirm');
              setSelectRegionKey(false);
            }}
            noValidMessage={t('No Mystical Keys in spatial ring')}
          />
        </GameDialog>
      )}
      {selectExpeditionTeam && <ExpeditionTeamsDisplay setExpeditionTeam={setExpeditionTeam} />}
    </Box>
  );
};
