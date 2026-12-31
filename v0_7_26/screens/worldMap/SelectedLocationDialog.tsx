import { Typography, Box } from '@mui/material';
import React, { ReactNode, useRef, useEffect } from 'react';
import { Node } from 'reactflow';
import { GameDialog } from '../../components/game/GameDialog';
import LocationCharacterList from '../../components/game/LocationCharacterList';
import { ArcLayout } from '../../components/mui/ArcLayout';
import { setSelectedCharacter } from '../../store/slices/selectedCharacterSlice';
import { setSelectedLocation } from '../../store/slices/selectedLocationSlice';
import {
  GameLocation,
  CalendarEvent,
  QuestProgressState,
  realms,
  RaidQuestStep,
  LocationContentsState,
} from '../../types';
import { MapNetwork } from './layoutMapGraph';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { useLocationCharacters } from '../../components/hooks/useLocationCharacters';
import { useDispatch, useSelector } from 'react-redux';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import type { AppDispatch, RootState } from '../../store';
import { locationMap } from '../../data/locations/locations';
import { fallenStarMap } from '../../data/fallenStar/fallenStar';
import { fallenStarsUnlocked } from '../../data/flags/unlockFlags';
import { t } from '../../util/translation';
import { isRealmLockedByDemo } from '../../util/demoMode';
import { DemoLockedOverlay } from '../../components/game/DemoLockedOverlay';
import { getQuestCurrentStepFromIndex } from '../../store/slices/questSlice';
import { createTravelHelpers } from './locationTravelHelpers';
import { makeCreateEventButton, makeEventButtonsBuilder } from './locationEventButtons';
import {
  buildCurrentLocationMainButton,
  buildRaidFallenStarButton,
  buildTravelMainButtons,
} from './locationMainButtons';
import { LocationBuildingsPreview } from './LocationBuildingsPreview';
import { LocationEnemiesCenterContent } from './LocationEnemiesCenterContent';
import { LocationInfoBadges } from './LocationInfoBadges';
import { LocationMainButtonRow } from './LocationMainButtonRow';
import { evalExp } from '../../util/evalExpNoFloor';
import { isBuildingVisible } from '../../util/isBuildingVisible';
import { PinButton } from '../../components/mui/PinButton';
import { toggleQuickTravelPin } from '../../store/slices/characterUiPreferencesSlice';

interface SelectedLocationDialogProps {
  unlockedLocations: Set<string>;
  questsWithSteps: { quest: QuestProgressState; step: number }[];
  network: MapNetwork;
  nodes: Node[];
  getLocationQuests: (location: GameLocation) => QuestProgressState[];
  getLocationCalendarEvents: (location: GameLocation) => CalendarEvent[];
  getMissionHallQuests: (location: GameLocation) => QuestProgressState[];
  cullEnemies: string[];
}

export const SelectedLocationDialog: React.FC<SelectedLocationDialogProps> = ({
  unlockedLocations,
  questsWithSteps,
  network,
  nodes,
  getLocationQuests,
  getLocationCalendarEvents,
  getMissionHallQuests,
  cullEnemies,
}) => {
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const gameData = useSelector((state: RootState) => state.gameData);
  const gameEvent = useSelector((state: RootState) => state.gameEvent);
  const month = useSelector((state: RootState) => state.month);
  const locationData = useSelector((state: RootState) => state.location);
  const charactersData = useSelector((state: RootState) => state.characters);
  const sectData = useSelector((state: RootState) => state.sect);
  const inventory = useSelector((state: RootState) => state.inventory);
  const fallenStar = useSelector((state: RootState) => state.fallenStar);
  const selectedLocation = useSelector(
    (state: RootState) => state.selectedLocation.selectedLocation,
  );
  const herbField = useSelector((state: RootState) => state.herbField);
  const calendar = useSelector((state: RootState) => state.calendar);
  const pinnedQuickTravelLocations = useSelector(
    (state: RootState) => state.characterUiPreferences.pinnedQuickTravelLocations,
  );

  const selected = selectedLocation ? locationMap[selectedLocation] : undefined;
  const daysRemainingInMonth = 30 - calendar.day;

  const { flags, flagsJSON } = useGameFlags();
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const getLocationCharacters = useLocationCharacters(flags, flagsJSON);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectedLocation && scrollContainerRef.current) {
      const el = scrollContainerRef.current;
      el.scrollTop = el.scrollHeight - el.clientHeight;
    }
  }, [selectedLocation]);

  const travelHelpers = createTravelHelpers({
    network,
    nodes,
    locationData,
    player,
    breakthrough,
    daysRemainingInMonth,
    dispatch,
    playSfx,
  });

  const createEventButton = makeCreateEventButton({
    selected,
    daysRemainingInMonth,
    dispatch,
    doTravel: travelHelpers.doTravel,
  });

  const buildEventButtons = makeEventButtonsBuilder({
    player,
    flags,
    dispatch,
    playSfx,
    questsWithSteps,
    getLocationQuests,
    getLocationCalendarEvents,
    getMissionHallQuests,
    inventory,
    calculateEventTravelDistance: travelHelpers.calculateEventTravelDistance,
    calculateTravelDistance: travelHelpers.calculateTravelDistance,
    createEventButton,
  });

  type LocationComponents = {
    mainButtons: ReactNode[];
    center: ReactNode | undefined;
    eventSide: ReactNode[];
  };

  const getLocationComponents = (location: GameLocation): LocationComponents => {
    const locationState = locationData.locations[location.name] as LocationContentsState;
    const isCurrent = location.name === locationData.current;
    const currentStar = fallenStar?.activeSites?.[location.name];
    const currentStarData =
      realms.indexOf(player.realm) >= realms.indexOf('pillarCreation') || flags[fallenStarsUnlocked]
        ? fallenStarMap[currentStar?.chosenStar]
        : undefined;
    const starQuests: RaidQuestStep[] = questsWithSteps
      .map((e) => getQuestCurrentStepFromIndex(e.quest, e.step))
      .filter((e) => e.kind === 'raid') as RaidQuestStep[];

    if (location.realm && isRealmLockedByDemo(location.realm)) {
      return {
        mainButtons: [<DemoLockedOverlay key="demo-lock" />],
        center: undefined,
        eventSide: [],
      };
    }

    const output: LocationComponents = {
      mainButtons: [],
      center: undefined,
      eventSide: buildEventButtons(location, locationState, isCurrent),
    };

    if (isCurrent) {
      output.mainButtons = buildCurrentLocationMainButton({
        location,
        month,
        player,
        flags,
        dispatch,
        playSfx,
        gameData,
        gameEvent,
        locationData,
        unlockedLocations,
        questsWithSteps,
        fallenStar,
        charactersData,
        sectData,
      });

      if (currentStarData) {
        output.mainButtons.push(
          buildRaidFallenStarButton({
            currentStarData,
            injured: player.injured ?? false,
            dispatch,
            playSfx,
          }),
        );
      }
    } else {
      output.mainButtons = buildTravelMainButtons({
        location,
        month,
        dispatch,
        playSfx,
        inventory,
        travelHelpers,
        flags,
      });
    }

    if (location.buildings?.filter((e) => isBuildingVisible(e, flags)).length) {
      output.center = (
        <LocationBuildingsPreview location={location} flags={flags} herbField={herbField} />
      );
    } else if (location.enemies?.filter((e) => evalExp(e.condition, flags)).length) {
      output.center = (
        <LocationEnemiesCenterContent
          location={location}
          cullEnemies={cullEnemies}
          questsWithSteps={questsWithSteps}
          currentStar={currentStar}
          currentStarData={currentStarData}
          starQuests={starQuests}
          flags={flags}
        />
      );
    } else if (currentStarData) {
      output.center = (
        <>
          <Box
            component="img"
            src={currentStarData.image}
            sx={{
              position: 'absolute',
              top: '-80px',
              left: '50%',
              width: '200px',
              height: '200px',
              transform: 'translateX(-50%)',
              zIndex: 1000,
            }}
          />
          <Typography
            sx={{
              position: 'absolute',
              top: '40px',
              left: '50%',
              width: '500px',
              textAlign: 'center',
              color: '#ff9175',
              fontSize: '200%',
              fontWeight: 600,
              fontFamily: 'fancyFont',
              whiteSpace: 'nowrap',
              transform: 'translateX(-50%)',
              zIndex: 1000,

              textShadow:
                '2px 2px 0px #000, -2px 2px 0px #000, 2px -2px 0px #000, -2px -2px 0px #000',
            }}
          >
            {t('{percentage}% Threat', {
              percentage: currentStar!.remainingThreatPercentage,
            })}
          </Typography>
        </>
      );
    }

    return output;
  };

  if (!selected) return null;

  const components = getLocationComponents(selected);
  const locationCharacters = getLocationCharacters(selected);
  const reputation = player.reputation?.[selected.reputationName ?? ''] ?? 0;
  const isCurrentLocation = selected.name === locationData.current;
  const characterInteractionTravelDistance = isCurrentLocation
    ? undefined
    : travelHelpers.calculateEventTravelDistance(selected);
  const performCharacterInteraction = (interaction: () => void) => {
    if (isCurrentLocation) {
      interaction();
      return;
    }

    if (characterInteractionTravelDistance === undefined) return;
    travelHelpers.doTravel(selected.name, characterInteractionTravelDistance);
    dispatch(setSelectedLocation(undefined));
    dispatch(setSelectedCharacter(undefined));
    setTimeout(interaction, 800);
  };

  return (
    <GameDialog
      id="selected-location"
      onClose={() => {
        dispatch(setSelectedLocation(undefined));
        dispatch(setSelectedCharacter(undefined));
      }}
      width="lg"
      height="80vh"
      showBackdrop
      removePad
      title={t(selected.displayName ?? selected.name)}
    >
      <Box
        sx={{
          position: 'absolute',
          top: 10,
          left: 10,
          zIndex: 2,
        }}
      >
        <PinButton
          isPinned={(pinnedQuickTravelLocations ?? []).includes(selected.name)}
          onToggle={() => {
            dispatch(toggleQuickTravelPin(selected.name));
            playSfx('Select');
          }}
          tooltipPin={t('Pin to quick travel')}
          tooltipUnpin={t('Unpin from quick travel')}
        />
      </Box>
      <Box
        aria-live="assertive"
        sx={{
          flexGrow: 1,
          position: 'relative',
          mt: 5,
        }}
      >
        <Box
          ref={scrollContainerRef}
          sx={{
            mt: 2,
            width: '100%',
            height: '100%',
            position: 'absolute',
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto',
            pb: 4,
          }}
        >
          <Typography
            sx={{
              textAlign: 'center',
              fontSize: '110%',
              mt: 2,
              mb: 5,
              mx: 3,
            }}
          >
            {t(selected.description)}
          </Typography>
          <Box
            style={{
              border:
                selected.name === locationData.current
                  ? '4px solid rgba(139, 115, 85, 0.9)'
                  : '3px solid rgba(139, 115, 85, 0.6)',
              boxShadow:
                selected.name === locationData.current
                  ? 'inset 0 2px 8px rgba(0,0,0,0.3), 0 4px 12px rgba(0,0,0,0.4), 0 0 20px rgba(139, 115, 85, 0.3)'
                  : 'inset 0 2px 4px rgba(0,0,0,0.2), 0 2px 8px rgba(0,0,0,0.3)',
            }}
            sx={{
              position: 'relative',
              width: '500px',
              height: '500px',
              alignSelf: 'center',

              background: `
                radial-gradient(circle at 30% 30%, rgba(255, 248, 220, 0.15) 0%, transparent 40%),
                radial-gradient(circle, rgba(245, 235, 210, 0.9) 0%, rgba(218, 200, 170, 0.85) 40%, rgba(189, 168, 135, 0.8) 70%)
              `,

              borderRadius: '50%',

              '&::before': {
                content: '""',
                position: 'absolute',
                inset: '-2px',
                borderRadius: '50%',
                background:
                  'linear-gradient(45deg, transparent, rgba(255, 248, 220, 0.3), transparent)',
              },
            }}
          >
            <Box
              component="img"
              src={selected.icon}
              aria-hidden="true"
              sx={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                borderRadius: '50%',
                userSelect: 'none',
                pointerEvents: 'none',
                filter: 'sepia(0.2) contrast(1.1)',
                opacity: 1,
              }}
            />
            <Box
              data-controller-region="map-characters"
              data-controller-axis="vertical"
              sx={{ display: 'contents' }}
            >
              <LocationCharacterList
                location={selected.name}
                characters={locationCharacters}
                flags={flags}
                canClick
                canInteract={isCurrentLocation || characterInteractionTravelDistance !== undefined}
                performInteraction={performCharacterInteraction}
                isArc
              />
            </Box>
            <ArcLayout
              radius={250}
              angleStart={-50}
              arcLength={100}
              scrollable
              visibleItemCount={6}
              hitExtend={300}
              data-controller-region="map-events"
              data-controller-axis="vertical"
              sx={{ position: 'absolute', top: '50%', left: '50%' }}
            >
              {components.eventSide}
            </ArcLayout>
            {components.center}
            <Box
              sx={{
                display: 'inline-flex',
                position: 'absolute',
                bottom: 0,
                left: '50%',
                transform: 'translate3d(-50%, 50%, 0)',
              }}
            >
              <LocationMainButtonRow buttons={components.mainButtons} />
            </Box>
            <LocationInfoBadges selected={selected} reputation={reputation} />
          </Box>
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
        </Box>
      </Box>
    </GameDialog>
  );
};
