import { recordItemUse } from '../../util/activityMetrics';
import { Typography, Box } from '@mui/material';
import type { ReactNode } from 'react';
import { Lock } from '@mui/icons-material';
import { GameButton } from '../../components/mui/GameButton';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { exploreButton, travelButton } from '../../data/tutorial/tutorialIds';
import { advanceTutorial } from '../../store/slices/tutorialSlice';
import { navigate } from '../../store/slices/screenSlice';
import { setSelectedCharacter } from '../../store/slices/selectedCharacterSlice';
import { setSelectedLocation } from '../../store/slices/selectedLocationSlice';
import { changeCurrentLocation } from '../../store/slices/locationSlice';
import { removeItem } from '../../store/slices/inventorySlice';
import { GameLocation, QuestProgressState, FallenStar } from '../../types';
import { isBuildingVisible } from '../../util/isBuildingVisible';
import { evalExp } from '../../util/evalExpNoFloor';
import { findTransportSeals } from './findTransportSeals';
import { t } from '../../util/translation';
import type { AppDispatch, RootState } from '../../store';
import type { SoundEffectName } from '../../types/audio';
import { createExploreHandler } from './exploreHandler';
import { TravelHelpers } from './locationTravelHelpers';
import { getCachedUnlockedLocations } from '../../util/unlockedLocations';
import { getUnlockedOmniDestinations } from '../../util/getUnlockedOmniDestinations';
import { ResponsiveTypography } from '../../components/mui/ResponsiveTypography';

interface CurrentLocationButtonConfig {
  location: GameLocation;
  month: RootState['month'];
  player: RootState['player']['player'];
  flags: Record<string, number>;
  dispatch: AppDispatch;
  playSfx: (sfx: SoundEffectName, delay?: number) => void;
  gameData: RootState['gameData'];
  gameEvent: RootState['gameEvent'];
  locationData: RootState['location'];
  unlockedLocations: Set<string>;
  questsWithSteps: { quest: QuestProgressState; step: number }[];
  fallenStar: RootState['fallenStar'];
  charactersData: RootState['characters'];
  sectData?: RootState['sect'];
}

const locationMainButtonLabel = (children: ReactNode, horizontalInset = 0): ReactNode => (
  <Box
    sx={{
      position: 'relative',
      minWidth: 0,
    }}
    style={{
      marginLeft: `${horizontalInset}px`,
      marginRight: `${horizontalInset}px`,
      width: horizontalInset ? `calc(100% - ${horizontalInset * 2}px)` : '100%',
    }}
  >
    <Typography aria-hidden sx={{ visibility: 'hidden', whiteSpace: 'nowrap' }}>
      {children}
    </Typography>
    <ResponsiveTypography fontSize="72%" sx={{ lineHeight: 1 }} noWrap>
      {children}
    </ResponsiveTypography>
  </Box>
);

export function buildCurrentLocationMainButton(config: CurrentLocationButtonConfig): ReactNode[] {
  const {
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
  } = config;

  const buttons: ReactNode[] = [];

  const hasBuildings = !!location.buildings?.filter((e) => isBuildingVisible(e, flags))?.length;
  const hasEnemies = !!location.enemies?.filter((e) => !e.condition || evalExp(e.condition, flags))
    ?.length;
  const hasEvents = !!location.events?.filter((e) => !e.condition || evalExp(e.condition, flags))
    ?.length;

  if (hasBuildings) {
    buttons.push(
      <GameButton
        key="enter"
        keybinding={month.monthEnd ? undefined : 'Enter'}
        onClick={() => {
          dispatch(navigate('location'));
          dispatch(setSelectedLocation(undefined));
          dispatch(setSelectedCharacter(undefined));
          playSfx('BuildingEnter');
        }}
        sx={{
          px: 2,
          background: 'black',
          fontSize: '200%',
          whiteSpace: 'nowrap',
          fontWeight: 100,
          border: '3px solid rgba(139, 115, 85, 0.6)',
          '&:hover': {
            color: 'gold',
            border: '3px solid rgba(139, 115, 85, 0.9)',
            background: 'rgb(30,30,30)',
          },
        }}
      >
        {locationMainButtonLabel(t('Enter'))}
      </GameButton>,
    );
  }

  if (hasEnemies || (hasEvents && !hasBuildings)) {
    buttons.push(
      <TutorialWrapper key="explore" elementId={exploreButton}>
        <GameButton
          keybinding={month.monthEnd || hasBuildings ? undefined : 'Enter'}
          disabled={player.injured || player.stances.length === 0}
          onClick={createExploreHandler({
            location,
            player,
            gameData,
            gameEvent,
            flags,
            locationData,
            unlockedLocations,
            questsWithSteps,
            dispatch,
            playSfx,
            fallenStar,
            charactersData,
            sectData,
          })}
          sx={{
            px: 2,
            background: 'black',
            fontSize: '200%',
            whiteSpace: 'nowrap',
            fontWeight: 100,
            border: '3px solid rgba(139, 115, 85, 0.6)',
            '&:hover': {
              color: 'gold',
              border: '3px solid rgba(139, 115, 85, 0.9)',
              background: 'rgb(30,30,30)',
            },
          }}
        >
          {locationMainButtonLabel(
            <>
              {t('Explore')}
              {player.injured
                ? t(' (Injured)')
                : player.stances.length === 0
                  ? t(' (No stances)')
                  : t(' (1 Day)')}
            </>,
          )}
        </GameButton>
      </TutorialWrapper>,
    );
  }

  return buttons;
}

interface RaidFallenStarButtonConfig {
  currentStarData: FallenStar;
  injured: boolean;
  dispatch: AppDispatch;
  playSfx: (sfx: SoundEffectName, delay?: number) => void;
}

// Gated on `injured` so a player left at 1 HP after a failed raid cannot
// chain into another one, matching the Explore button. See issue #9355.
export function buildRaidFallenStarButton(config: RaidFallenStarButtonConfig): ReactNode {
  const { currentStarData, injured, dispatch, playSfx } = config;

  return (
    <GameButton
      disabled={injured}
      onClick={() => {
        dispatch(navigate('fallenStar'));
        playSfx('BuildingEnter');
      }}
      sx={{
        px: 2,
        background: 'black',
        fontSize: '200%',
        whiteSpace: 'nowrap',
        fontWeight: 100,
        border: '3px solid rgba(139, 115, 85, 0.6)',
        '&:hover': {
          color: 'gold',
          border: '3px solid rgba(139, 115, 85, 0.9)',
          background: 'rgb(30,30,30)',
        },
      }}
    >
      {locationMainButtonLabel(
        <>
          {t('Raid {name}', {
            name: currentStarData.displayName ?? currentStarData.name,
          })}
          {injured ? t(' (Injured)') : ''}
        </>,
      )}
    </GameButton>
  );
}

interface TravelButtonsConfig {
  location: GameLocation;
  month: RootState['month'];
  dispatch: AppDispatch;
  playSfx: (sfx: SoundEffectName, delay?: number) => void;
  inventory: RootState['inventory'];
  travelHelpers: TravelHelpers;
  flags: Record<string, number>;
}

export function buildTravelMainButtons(config: TravelButtonsConfig): ReactNode[] {
  const { location, month, dispatch, playSfx, inventory, travelHelpers, flags } = config;
  const { calculateRawTravelDistance, calculateTravelDistance, doTravel } = travelHelpers;

  const output: ReactNode[] = [];
  const rawDistance = calculateRawTravelDistance(location);
  const travelableDistance = calculateTravelDistance(location);

  if (travelableDistance !== undefined) {
    output.push(
      <TutorialWrapper elementId={travelButton}>
        <GameButton
          keybinding={month.monthEnd ? undefined : 'Enter'}
          onClick={() => {
            dispatch(advanceTutorial(travelButton));
            doTravel(location.name, travelableDistance);
            dispatch(setSelectedLocation(undefined));
            dispatch(setSelectedCharacter(undefined));
          }}
          sx={{
            px: 2,
            background: 'black',
            fontSize: '200%',
            whiteSpace: 'nowrap',
            fontWeight: 100,
            border: '3px solid rgba(139, 115, 85, 0.6)',
            '&:hover': {
              color: 'gold',
              border: '3px solid rgba(139, 115, 85, 0.9)',
              background: 'rgb(30,30,30)',
            },
          }}
        >
          {locationMainButtonLabel(
            t('Travel ({distance} {unit})', {
              distance: travelableDistance,
              unit: travelableDistance !== 1 ? t('days') : t('day'),
            }),
          )}
        </GameButton>
      </TutorialWrapper>,
    );
  } else if (rawDistance !== undefined) {
    output.push(
      <GameTooltip
        provider={() => (
          <GameTooltipBox>
            <Typography sx={{
              fontSize: "120%"
            }}>{t('Too far')}</Typography>
          </GameTooltipBox>
        )}
      >
        <Box>
          <GameButton
            disabled={true}
            sx={{
              px: 2,
              background: 'black',
              fontSize: '200%',
              whiteSpace: 'nowrap',
              fontWeight: 100,
              border: '3px solid rgba(139, 115, 85, 0.6)',
              '&:hover': {
                color: 'gold',
                border: '3px solid rgba(139, 115, 85, 0.9)',
                background: 'rgb(30,30,30)',
              },
            }}
          >
            {locationMainButtonLabel(
              t('Travel ({distance} {unit})', {
                distance: rawDistance,
                unit: rawDistance !== 1 ? t('days') : t('day'),
              }),
              30,
            )}
            <Lock sx={{ position: 'absolute', left: 0, width: '50px', height: '50px' }} />
            <Lock sx={{ position: 'absolute', right: 0, width: '50px', height: '50px' }} />
          </GameButton>
        </Box>
      </GameTooltip>,
    );
  }

  const { transportSeal, omniSeal } = findTransportSeals(
    inventory.items,
    location.name,
    (sealDestination) =>
      travelHelpers.calculateRawTravelDistanceBetween(sealDestination, location) === 0,
  );

  const { locations: unlockedLocations } = getCachedUnlockedLocations(flags);
  const omniDestinations = getUnlockedOmniDestinations(unlockedLocations, flags);

  if (
    omniSeal &&
    omniDestinations.some(
      (home) =>
        home.name === location.name ||
        travelHelpers.calculateRawTravelDistanceBetween(home.name, location) === 0,
    )
  ) {
    output.push(
      <GameButton
        disabled={travelableDistance === 0}
        keybinding={month.monthEnd ? undefined : 'Enter'}
        onClick={() => {
          dispatch(changeCurrentLocation(location.name));
          dispatch(setSelectedLocation(undefined));
          dispatch(setSelectedCharacter(undefined));
          recordItemUse({ name: omniSeal.name, kind: 'transport_seal' });
          playSfx('Fly');
        }}
        sx={{
          px: 2,
          background: 'black',
          fontSize: '200%',
          whiteSpace: 'nowrap',
          fontWeight: 100,
          border: '3px solid rgba(139, 115, 85, 0.6)',
          '&:hover': {
            color: 'gold',
            border: '3px solid rgba(139, 115, 85, 0.9)',
            background: 'rgb(30,30,30)',
          },
        }}
      >
        {locationMainButtonLabel(t('Use gilded seal'))}
      </GameButton>,
    );
  } else if (transportSeal) {
    output.push(
      <GameButton
        disabled={travelableDistance === 0}
        keybinding={month.monthEnd ? undefined : 'Enter'}
        onClick={() => {
          dispatch(changeCurrentLocation(location.name));
          dispatch(setSelectedLocation(undefined));
          dispatch(setSelectedCharacter(undefined));
          dispatch(removeItem({ name: transportSeal.name, stacks: 1 }));
          recordItemUse({ name: transportSeal.name, kind: 'transport_seal' });
          playSfx('Fly');
        }}
        sx={{
          px: 2,
          background: 'black',
          fontSize: '200%',
          whiteSpace: 'nowrap',
          fontWeight: 100,
          border: '3px solid rgba(139, 115, 85, 0.6)',
          '&:hover': {
            color: 'gold',
            border: '3px solid rgba(139, 115, 85, 0.9)',
            background: 'rgb(30,30,30)',
          },
        }}
      >
        {locationMainButtonLabel(
          t('Use transport seal ({stacks} held)', {
            stacks: transportSeal.stacks ?? 1,
          }),
        )}
      </GameButton>,
    );
  }

  return output;
}
