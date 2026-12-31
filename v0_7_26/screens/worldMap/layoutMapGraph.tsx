import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { crossroadsExplorationPercentage } from '../../data/tutorial/tutorialIds';
import { crossroadsName } from '../../data/locations/locationNames';
import { Typography } from '@mui/material';
import { ReactNode } from 'react';
import { Edge, Node, XYPosition } from 'reactflow';
import { characterMap } from '../../data/characters/characters';
import { nineMountainSectName } from '../../data/locations/locationNames';
import { locations } from '../../data/locations/locations';
import { huaTongSpokenTo } from '../../data/quests/questFlags';
import { changeCurrentLocation } from '../../store/slices/locationSlice';
import { setSelectedLocation } from '../../store/slices/selectedLocationSlice';
import { advanceTutorial } from '../../store/slices/tutorialSlice';
import {
  GameLocation,
  QuestProgressState,
  CalendarEvent,
  SoundEffectName,
  Character,
  CharacterRelationship,
  buildingTypeToName,
  PlayerEntity,
  BreakthroughState,
  realms,
  CompressionAltarBuilding,
  SoulShardDelveBuilding,
} from '../../types';
import { evalExp } from '../../util/evalExpNoFloor';
import { getCharacterMount } from '../../util/getCharacterMount';
import { getMoveSpeedMultiplier } from '../../util/getMoveSpeedMultiplier';
import { LocationNodeProps } from './LocationNode';
import { getActiveMapEvents } from '../../util/mapEventUtils';
import { friendsIntroEventTrigger } from '../../data/events/friendsIntro';
import { TutorialStep } from '../../types/tutorial';
import type { RootState } from '../../store';
import { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';
import { getHerbFieldPreview } from '../../util/getHerbFieldPreview';
import { fallenStarMap } from '../../data/fallenStar/fallenStar';
import {
  LocationState,
  HerbFieldState,
  CharactersState,
  FallenStarState,
  ResearchState,
} from '../../types/reduxState';
import { getResearchPreview } from '../research/researchUtils';
import { researchSpeedMultiplier } from '../../data/research/researchConfig';
import { fallenStarsUnlocked } from '../../data/flags/unlockFlags';
import { t } from '../../util/translation';
import { getAllPartyMembers } from '../../util/isCharacterInParty';
import { getActiveFollowDef } from '../../util/partySlots';
import { getLocationCenter, getLocationSize } from '../../util/getLocationSize';

export type NetworkLink = {
  location: GameLocation;
  distance: number;
  rawDistance: number;
  ignoreForZoom?: boolean;
};
export type MapNetwork = {
  [key: string]: NetworkLink[];
};

export function layoutMapGraph(
  player: PlayerEntity,
  breakthrough: BreakthroughState,
  unlockedLocations: Set<string>,
  locationData: LocationState,
  dispatch: ThunkDispatch<RootState, unknown, UnknownAction>,
  unlocked: GameLocation[],
  setNetwork: React.Dispatch<React.SetStateAction<MapNetwork>>,
  flags: Record<string, number>,
  herbField: HerbFieldState,
  getLocationQuests: (location: GameLocation) => QuestProgressState[],
  getLocationCalendarEvents: (location: GameLocation) => CalendarEvent[],
  getMissionHallQuests: (location: GameLocation) => QuestProgressState[],
  cullEnemies: string[],
  tutorialStep: TutorialStep | undefined,
  playSfx: (sfx: SoundEffectName, delay?: number) => void,
  getLocationCharacters: (
    location: GameLocation,
  ) => { character: Character; relationship: CharacterRelationship }[],
  charactersData: CharactersState,
  setNodes: React.Dispatch<React.SetStateAction<Node[]>>,
  setEdges: React.Dispatch<React.SetStateAction<Edge[]>>,
  fallenStar: FallenStarState,
  research: ResearchState,
  onLocationContextMenu?: (location: GameLocation) => void,
) {
  // The vault's queue is global rather than per-location, so every location
  // holding a research building reports the same state.
  const researchPreview = getResearchPreview(
    research.queue,
    researchSpeedMultiplier(research.glyphs.length),
  );

  const nodes: Node[] = [];
  const edges: Edge[] = [];

  const distanceMultiplier = getMoveSpeedMultiplier(player, breakthrough);

  if (!unlockedLocations.has(locationData.current)) {
    dispatch(changeCurrentLocation(nineMountainSectName));
  }

  const mapNetwork: MapNetwork = {};
  for (const location of unlocked) {
    let links = mapNetwork[location.name];
    if (!links) {
      links = [];
      mapNetwork[location.name] = links;
    }

    for (const child of location.unlocks) {
      links.push({
        location: child.location,
        distance: Math.ceil(child.distance * distanceMultiplier),
        rawDistance: child.distance,
        ignoreForZoom: child.ignoreForZoom,
      });

      let childLinks = mapNetwork[child.location.name];
      if (!childLinks) {
        childLinks = [];
        mapNetwork[child.location.name] = childLinks;
      }
      childLinks.push({
        location: location,
        distance: Math.ceil(child.distance * distanceMultiplier),
        rawDistance: child.distance,
        ignoreForZoom: child.ignoreForZoom,
      });
    }
  }
  setNetwork(mapNetwork);

  let currentPos: XYPosition = { x: 0, y: 0 };
  const partyMembers = getAllPartyMembers(charactersData);
  const partyCharacterNames = new Set(partyMembers.map((member) => member.character));
  const unlockedLocationBaselines = locations
    .filter((location) => unlockedLocations.has(location.name))
    .map((location) => {
      return location.position.y + getLocationSize(location);
    });
  const minimumLocationBaseline = Math.min(...unlockedLocationBaselines);
  const maximumLocationBaseline = Math.max(...unlockedLocationBaselines);
  const locationBaselineSpan = Math.max(1, maximumLocationBaseline - minimumLocationBaseline);

  const addedLink = new Set<string>();
  for (const location of locations) {
    if (!unlockedLocations.has(location.name)) {
      continue;
    }

    const locationState = locationData.locations[location.name];

    let center: ReactNode | undefined = undefined;
    let herbFieldStatus: LocationNodeProps['herbFieldStatus'];

    const numExplorationLinks = location.explorationStages?.length ?? location.unlocks
      .filter((e) => !e.condition || evalExp(e.condition, flags))
      .filter((e) => e.exploration).length;
    const linksUnlocked = location.explorationStages
      ? location.explorationStages.filter((condition) => evalExp(condition, flags)).length
      : location.unlocks
      .filter((e) => !e.condition || evalExp(e.condition, flags))
      .filter((e) => e.exploration)
      .filter((e) => unlockedLocations.has(e.location.name)).length;

    if (numExplorationLinks && location.enemies) {
      const explorationPercentage = Math.min(
        Math.floor((linksUnlocked / numExplorationLinks) * 100),
        100,
      );

      if (
        explorationPercentage !== 100 ||
        (location.name === crossroadsName &&
          tutorialStep?.elementId === crossroadsExplorationPercentage)
      ) {
        center = (
          <TutorialWrapper
            elementId={crossroadsExplorationPercentage}
            enabled={location.name === crossroadsName}
          >
            <Typography
              aria-hidden="true"
              sx={{
                fontWeight: 600,
                fontSize: '200%',
                color: 'white',
                fontFamily: 'fancyFont',
                whiteSpace: 'nowrap',
                zIndex: 1000,
                textShadow:
                  '2px 2px 0px #000, -2px 2px 0px #000, 2px -2px 0px #000, -2px -2px 0px #000',
              }}
            >
              {Math.min(Math.floor((linksUnlocked / numExplorationLinks) * 100), 100)}%
            </Typography>
          </TutorialWrapper>
        );
      }
    }

    const valid = location.buildings
      ?.filter((e) => !e.condition || evalExp(e.condition, flags))
      .map((e) => (e.kind === 'custom' ? e.name : buildingTypeToName[e.kind]));

    if (valid?.includes('Herb Field') && flags[huaTongSpokenTo]) {
      const { harvestableCount, daysRemaining, hasActiveCrops } = getHerbFieldPreview(
        herbField.locations[location.name],
      );

      if (harvestableCount > 0) {
        herbFieldStatus = { harvestableCount, daysRemaining };
      } else {
        center = (
          <Typography
            sx={{
              color: 'white',
              fontWeight: 600,
              fontSize: '200%',
              fontFamily: 'fancyFont',
              whiteSpace: 'nowrap',
              zIndex: 1000,

              textShadow:
                '2px 2px 0px #000, -2px 2px 0px #000, 2px -2px 0px #000, -2px -2px 0px #000',
            }}
          >
            {hasActiveCrops ? (
              <span>{t('{days}d', { days: Math.floor(daysRemaining) })}</span>
            ) : (
              <span style={{ color: 'red' }}>{t('empty')}</span>
            )}
          </Typography>
        );
      }
    }

    if (
      valid?.includes(buildingTypeToName.research) &&
      (researchPreview.readyCount > 0 || researchPreview.hasQueue)
    ) {
      center = (
        <Typography
          sx={{
            color: 'white',
            fontWeight: 600,
            fontSize: '200%',
            fontFamily: 'fancyFont',
            whiteSpace: 'nowrap',
            zIndex: 1000,

            textShadow:
              '2px 2px 0px #000, -2px 2px 0px #000, 2px -2px 0px #000, -2px -2px 0px #000',
          }}
        >
          {researchPreview.readyCount > 0 && (
            <span style={{ color: '#FFD700' }}>{researchPreview.readyCount}</span>
          )}
          {researchPreview.daysRemaining > 0 && (
            <span>
              {researchPreview.readyCount > 0
                ? t(', {days}d', { days: researchPreview.daysRemaining })
                : t('{days}d', { days: researchPreview.daysRemaining })}
            </span>
          )}
        </Typography>
      );
    }

    const mapEvents = getActiveMapEvents(location.name, locationState, false, flags);

    // Find altar building if present
    const altarBuilding =
      player.realm === 'coreFormation'
        ? (location.buildings?.find(
            (e) => e.kind === 'altar' && (!e.condition || evalExp(e.condition, flags)),
          ) as CompressionAltarBuilding | undefined)
        : undefined;

    // Find soul shard delve building if the player has reached LF (the badge
    // itself is then gated on `hasEnteredRun` inside `SoulShardMapIcon`, so
    // unvisited shards remain hidden even after the building becomes visible).
    const hasReachedLifeFlourishing =
      realms.indexOf(player.realm) >= realms.indexOf('lifeFlourishing');
    const soulShardDelveBuilding = hasReachedLifeFlourishing
      ? (location.buildings?.find(
          (e) => e.kind === 'soulShardDelve' && (!e.condition || evalExp(e.condition, flags)),
        ) as SoulShardDelveBuilding | undefined)
      : undefined;

    const locationNodeProps: LocationNodeProps = {
      location,
      isCurrent: locationData.current === location.name,
      mapEvent: mapEvents[0],
      mapEvents,
      herbFieldStatus,
      hasEvents:
        mapEvents.length > 0 ||
        (friendsIntroEventTrigger.locations?.includes(location.name) === true &&
          Boolean(evalExp(friendsIntroEventTrigger.trigger, flags))) ||
        getLocationQuests(location).length > 0 ||
        getLocationCalendarEvents(location).length > 0 ||
        getMissionHallQuests(location).length > 0,
      center,
      onClick: () => {
        dispatch(setSelectedLocation(location.name));

        if (tutorialStep?.elementId === location.name) {
          dispatch(advanceTutorial(location.name));
        }

        playSfx('ChangeTab');
      },
      onContextMenu: onLocationContextMenu ? () => onLocationContextMenu(location) : undefined,
      hasCullEnemies: location.enemies?.some((e) => cullEnemies.includes(e.enemy.name)) ?? false,
      state:
        locationData.current === location.name
          ? 'current'
          : mapNetwork[locationData.current]?.find((e) => e.location.name === location.name)
            ? 'next'
            : 'far',
      showPrompt: tutorialStep?.elementId === location.name,
      promptDelay: '1s',
      characters: getLocationCharacters(location).filter(
        ({ character }) => !partyCharacterNames.has(character.name),
      ),
      notifyCharacters: charactersData.characterNotifications,
      playSfx,
      fallenStar:
        fallenStar?.activeSites?.[location.name] &&
        (realms.indexOf(player.realm) >= realms.indexOf('pillarCreation') ||
          flags[fallenStarsUnlocked])
          ? {
              star: fallenStarMap[fallenStar.activeSites[location.name].chosenStar],
              threatPercentage: fallenStar.activeSites[location.name].remainingThreatPercentage,
            }
          : undefined,
      altarBuilding,
      soulShardDelveBuilding,
    };

    nodes.push({
      id: location.name,
      type: 'location',
      data: locationNodeProps,
      position: { ...location.position },
      zIndex:
        10 +
        Math.round(
          ((location.position.y + getLocationSize(location) - minimumLocationBaseline) /
            locationBaselineSpan) *
            140,
        ),
    });

    if (location.name === locationData.current) {
      const size = getLocationSize(location);

      const center = getLocationCenter(location);
      currentPos = { x: center.x - 50, y: center.y - size * 0.5 - 50 };
    }

    for (const link of location.unlocks) {
      if (
        !unlockedLocations.has(link.location.name) ||
        addedLink.has(location.name + link.location.name) ||
        addedLink.has(link.location.name + location.name)
      ) {
        continue;
      }
      addedLink.add(location.name + link.location.name);
      addedLink.add(link.location.name + location.name);

      edges.push({
        id: location.name + '->' + link.location.name,
        source: location.name,
        target: link.location.name,
        label: Math.ceil(link.distance * distanceMultiplier),
        type: 'floating',
        data: { waypoints: link.waypoints ?? [] },
      });
    }
  }

  const companionScatter = [
    { x: -50, y: -15 },
    { x: 50, y: -15 },
    { x: 0, y: -45 },
    { x: -75, y: -30 },
    { x: 75, y: -30 },
  ];

  for (const [index, member] of partyMembers.entries()) {
    const character = characterMap[member.character];
    if (!character || !evalExp(character.condition, flags)) continue;
    const data = charactersData.characterData[member.character];
    // A save can retain a party entry after its character definition has been
    // removed or changed by a content update. Do not let one stale companion
    // prevent the entire world map from rendering.
    if (!character || !data) {
      continue;
    }

    nodes.push({
      id: `followingCharacter_${index}`,
      type: 'followingCharacter',
      data: {
        character: character,
        player,
        mount:
          getCharacterMount(character.definitions[data.defIndex], flags) ??
          getActiveFollowDef(character.name, charactersData)?.mount ??
          player.mount,
      },
      position: (() => {
        const off = companionScatter[index % companionScatter.length];
        return { x: currentPos.x + off.x, y: currentPos.y + off.y };
      })(),
      // higher y (less negative = closer to front) gets higher zIndex
      zIndex: companionScatter[index % companionScatter.length].y + 100,
      style: { transition: `transform ${1.3 + (index % 4) * 0.1}s` },
      selectable: false,
      draggable: false,
    });
  }

  nodes.push({
    id: 'player',
    type: 'player',
    data: player,
    position: currentPos,
    zIndex: 200,
    selectable: false,
    draggable: false,
  });

  setNodes(nodes);
  setEdges(edges);
}
