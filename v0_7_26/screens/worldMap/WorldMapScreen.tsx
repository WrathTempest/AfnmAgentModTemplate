import { isQuestStepAtLocation } from '../../util/questStepLocation';
import { tutorialContexts } from '../../data/tutorial/tutorialContexts';
import { Box } from '@mui/material';
import { WorldMapController } from './WorldMapController';
import { MapQuickAccessDialog } from './MapQuickAccessDialog';
import { ControllerContext } from '../../components/controller/ControllerContext';
import { useWorldMapCamera } from './useWorldMapCamera';

import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ReactReduxContext, useDispatch, useSelector } from 'react-redux';
import ReactFlow, { Controls, Edge, Node, ReactFlowInstance, XYPosition } from 'reactflow';
import 'reactflow/dist/base.css';
import background from '../../assets/screens/map/background.png';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { GameDialog } from '../../components/game/GameDialog';
import { MonthEndDialog } from '../../components/game/MonthEndDialog';
import { DemoCompleteDialog } from '../../components/game/DemoCompleteDialog';
import PlayerComponent from '../../components/game/PlayerComponent';
import { useErrorHandlingEffect } from '../../components/hooks/useErrorHandlingEffect';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { useLocationCharacters } from '../../components/hooks/useLocationCharacters';
import BackgroundImage from '../../components/mui/BackgroundImage';
import {
  FloatingConnectionLine,
  MapFloatingEdgeLabel,
} from '../../components/mui/graph/GraphFloatingEdges';
import { locationMap } from '../../data/locations/locations';
import type { AppDispatch, RootState } from '../../store';
import { useCalendarEvents } from '../../components/hooks/useCalendarEvents';
import {
  getQuestCurrentStepFromIndex,
  getQuestCurrentStepIndex,
} from '../../store/slices/questSlice';
import { setSelectedLocation } from '../../store/slices/selectedLocationSlice';
import { CalendarEvent } from '../../types/calendar';
import { GameLocation } from '../../types/location';
import { QuestProgressState } from '../../types/quest';
import { useUnlockedLocations } from '../../components/hooks/useUnlockedLocations';
import '../../components/mui/graph/graph.css';
import { useKeybinding } from '../../components/hooks/keybinding/useKeybinding';
import { useGameActions } from '../../mcp/useGameActions';
import { z } from 'zod';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { defineGameFlow } from '../../mcp/gameFlows';
import { setSelectedCharacter } from '../../store/slices/selectedCharacterSlice';
import { advanceTutorial } from '../../store/slices/tutorialSlice';
import { travelButton } from '../../data/tutorial/tutorialIds';
import { FollowingCharacterNode } from './FollowingCharacterNode';
import { LocationNode } from './LocationNode';
import { PlayerNode } from './PlayerNode';
import { PlayerOverlay } from './PlayerOverlay';
import { FollowingCharactersOverlay } from './FollowingCharactersOverlay';
import { MapViewportCacher } from './MapViewportCacher';
import { MapSpriteOutlineDefs } from './MapSpriteOutlineDefs';
import { layoutMapGraph, MapNetwork } from './layoutMapGraph';
import { MapLocationSidebar } from './MapLocationSidebar';
import { MapCharacterSidebar } from './MapCharacterSidebar';
import { SelectedLocationDialog } from './SelectedLocationDialog';
import { OldPaper } from '../../components/mui/ThemeProvider';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';
import { AccessibleWorldMap } from './AccessibleWorldMap';
import { UIVisibilityContext } from '../../components/contexts/uiVisibility/uiVisibilityContext';
import { t } from '../../util/translation';
import { useDiscordPresence } from '../../components/hooks/useDiscordPresence';
import {
  panToLocationOnActiveWorldMap,
  setActiveWorldMapReactFlow,
  takeQueuedWorldMapLocationPan,
} from '../../mod/worldMapViewportRegistry';
import { GameSettings } from '../../components/contexts/gameSettings/gameSettingsContext';
import { createTravelHelpers } from './locationTravelHelpers';
import { WorldMapTerrainLayer } from './WorldMapTerrainLayer';
import { WorldMapFogLayer } from './WorldMapFogLayer';
import { WorldMapRouteLayer } from './WorldMapRouteLayer';
import { nineMountainSectName } from '../../data/locations/locationNames';
import { getLocationCenter, getLocationSize } from '../../util/getLocationSize';
import { determineCurrentScreen } from '../../util/determineCurrentScreen';

const nodeTypes = {
  location: LocationNode,
  player: PlayerNode,
  followingCharacter: FollowingCharacterNode,
};

const edgeTypes = {
  floating: MapFloatingEdgeLabel,
};

const terrainRoot = locationMap[nineMountainSectName];
const terrainGridCenter = terrainRoot ? getLocationCenter(terrainRoot) : { x: 0, y: 0 };

export const WorldMapScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const mapActive = useSelector((state: RootState) => determineCurrentScreen(state) === 'map');
  const playSfx = usePlaySfx();
  const vfxContext = useContext(VfxContext);
  const { active: controllerActive } = useContext(ControllerContext);

  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [network, setNetwork] = useState<MapNetwork>({});
  const [quickAccessOpen, setQuickAccessOpen] = useState(false);

  const divRef = useRef<HTMLDivElement>(null);

  const [reactFlowRef, setReactFlowRef] = useState<ReactFlowInstance<object, object> | undefined>(
    undefined,
  );

  const panToLocationFromPlayer = useCallback(
    (locationName: string) => {
      const node = nodes.find(
        (entry) => entry.type === 'location' && entry.data?.location?.name === locationName,
      );
      if (node && reactFlowRef) {
        reactFlowRef.fitView({ nodes: [node], duration: 500, padding: 0.6, maxZoom: 0.8 });
      }
    },
    [nodes, reactFlowRef],
  );

  const player = useSelector((state: RootState) => state.player.player);
  const fallenStar = useSelector((state: RootState) => state.fallenStar);
  const research = useSelector((state: RootState) => state.research);
  const calendar = useSelector((state: RootState) => state.calendar);
  const month = useSelector((state: RootState) => state.month);
  const locationData = useSelector((state: RootState) => state.location);
  const tutorial = useSelector((state: RootState) => state.tutorial);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const charactersData = useSelector((state: RootState) => state.characters);
  const quests = useSelector((state: RootState) => state.quests);
  const selectedLocation = useSelector(
    (state: RootState) => state.selectedLocation.selectedLocation,
  );
  const herbField = useSelector((state: RootState) => state.herbField);
  const { hideUI } = useContext(UIVisibilityContext);

  const { flags, flagsJSON } = useGameFlags();
  const { getEventsForYear } = useCalendarEvents();
  const { get: getUnlockedLocations } = useUnlockedLocations();

  const reduxContext = useContext(ReactReduxContext);

  const tutorialStep = tutorial.currentTutorial?.steps[tutorial.currentStep];

  const calendarEvents = getEventsForYear(calendar.year).filter((e) => e.month === calendar.month);

  const selected = selectedLocation ? locationMap[selectedLocation] : undefined;

  const questsWithSteps: { quest: QuestProgressState; step: number }[] = useMemo(
    () =>
      quests.quests.map((e) => ({
        quest: e,
        step: getQuestCurrentStepIndex(e, flags),
      })),
    [quests, flagsJSON],
  );

  const locationBg = locationMap[locationData.current]?.image ?? background;

  // The player node is rendered via PlayerOverlay (outside the React Flow
  // nodes array) so that onlyRenderVisibleElements cannot unmount it when the
  // camera is panned away. Compute its flow position here to keep the two
  // render paths in sync.
  const playerFlowPosition: XYPosition = useMemo(() => {
    const currentLocation = locationMap[locationData.current];
    if (!currentLocation) {
      return { x: 0, y: 0 };
    }
    const center = getLocationCenter(currentLocation);
    return {
      x: center.x - 50,
      y: center.y - getLocationSize(currentLocation) / 2 - 50,
    };
  }, [locationData.current]);

  // Exclude the player and the following characters from the React Flow nodes
  // array so their wrappers are not unmounted by onlyRenderVisibleElements when
  // off-screen. The player and following characters are rendered via overlays
  // that re-apply the viewport transform manually and keep the existing CSS
  // transitions.
  const flowNodes = useMemo(
    () => nodes.filter((n) => n.id !== 'player' && !n.id.startsWith('followingCharacter_')),
    [nodes],
  );

  const followingCharacterNodes = useMemo(
    () => nodes.filter((n) => n.id.startsWith('followingCharacter_')),
    [nodes],
  );

  const [unlocked, unlockedLocations] = useMemo(() => {
    const { locations, names } = getUnlockedLocations();
    return [locations, names];
  }, [getUnlockedLocations]);

  useDiscordPresence(t('Travelling the world'));

  const gameSettings = useContext(GameSettings);

  const daysRemainingInMonth = 30 - calendar.day;

  const travelHelpers = useMemo(
    () =>
      createTravelHelpers({
        network,
        nodes,
        locationData,
        player,
        breakthrough,
        daysRemainingInMonth,
        dispatch: dispatch as AppDispatch,
        playSfx,
      }),
    [network, nodes, locationData, player, breakthrough, daysRemainingInMonth, dispatch, playSfx],
  );

  // Keep a ref to the latest travel helpers so the right-click handler can
  // stay referentially stable and avoid retriggering the layout effect (which
  // would call setNodes and loop forever).
  const travelHelpersRef = useRef(travelHelpers);
  const travelFlow = () =>
    month.monthEnd
      ? undefined
      : defineGameFlow(
          z
            .object({
              destination: z.string().min(1),
              maxDays: z.number().int().min(0).max(29),
            })
            .strict(),
          {
            name: 'travel',
            description:
              'Travel directly to an unlocked reachable destination using the normal route and movement speed. Search destinations and inspect the day cost, then submit its ID and your maximum acceptable days. Month-end events still interrupt normal play.',
            priority: 1,
            state: { currentLocation: locationData.current, date: calendar },
            options: [...unlockedLocations].map((name) => {
              const location = locationMap[name];
              const days = location && travelHelpers.calculateTravelDistance(location);
              return {
                id: name,
                name: location ? t(location.displayName ?? location.name) : name,
                days,
                reachable: days !== undefined,
                current: name === locationData.current,
              };
            }),
            plan: ({ destination, maxDays }) => {
              if (!unlockedLocations.has(destination)) throw new Error('Destination is locked.');
              const location = locationMap[destination];
              const days = location && travelHelpers.calculateTravelDistance(location);
              if (days === undefined)
                throw new Error('No available route within the travel limit.');
              if (days > maxDays) throw new Error(`Travel requires ${days} days.`);
              return {
                summary: { destination, days },
                commit: () => {
                  dispatch(advanceTutorial(travelButton));
                  travelHelpers.doTravel(destination, days);
                  dispatch(setSelectedLocation(undefined));
                  dispatch(setSelectedCharacter(undefined));
                },
              };
            },
          },
        );
  useGameActions(
    month.monthEnd
      ? {}
      : Object.fromEntries(
          [...unlockedLocations].map((name) => [
            name,
            {
              label: t('View location: {name}', { name: locationMap[name]?.displayName ?? name }),
              priority: 0,
              run: () => {
                dispatch(setSelectedLocation(name));
              },
            },
          ]),
        ),
  );
  useEffect(() => {
    travelHelpersRef.current = travelHelpers;
  }, [travelHelpers]);

  // Stable callback: does not depend on `nodes` or `travelHelpers`, so
  // including it in the layout effect's deps does not cause a setNodes loop.
  const handleLocationContextMenu = useCallback(
    (location: GameLocation) => {
      if (!gameSettings.rightClickTravelEnabled) return;
      if (location.name === locationData.current) return;
      if (month.monthEnd) return;

      const helpers = travelHelpersRef.current;
      // calculateTravelDistance enforces the game's 30-day distance limit
      // (returns undefined beyond it) without clamping to the current month.
      const distance = helpers.calculateTravelDistance(location);
      if (distance === undefined) return;

      helpers.doTravel(location.name, distance);
    },
    [gameSettings.rightClickTravelEnabled, locationData.current, month.monthEnd],
  );

  useKeybinding(0, {
    Enter: () => {
      if (!month.monthEnd) {
        dispatch(setSelectedLocation(locationData.current));
      }
    },
  });

  // Pan the world map by the given screen-space delta. Dividing by zoom keeps
  // the on-screen movement constant regardless of zoom level (small step when
  // zoomed in, large step when zoomed out). Mirrors the click+drag panning the
  // user previously had to perform, but driven by arrow keys instead. The
  // binding is namespaced under 'worldMap' so arrow keys here always pan the
  // map regardless of where else they might be used for menu navigation, and
  // the keys are rebindable via ControlsComponent.
  //
  // The scope lives at priority 0 (not higher) on purpose: the KeybindingProvider
  // only consults the highest-priority tier, so a higher priority here would
  // swallow every key for which this scope has no handler, including Enter
  // (open the current node) and Escape (open the player menu). The 'worldMap.'
  // prefix is enough on its own to keep panning from colliding with bare
  // 'ArrowUp/Down/Left/Right' handlers in other scopes at the same priority.
  const PAN_SCREEN_PX = 250;

  const panMap = useCallback(
    (dx: number, dy: number) => {
      if (!reactFlowRef) return;
      const viewport = reactFlowRef.getViewport();
      const flowDx = dx / viewport.zoom;
      const flowDy = dy / viewport.zoom;
      reactFlowRef.setViewport(
        {
          x: viewport.x + flowDx,
          y: viewport.y + flowDy,
          zoom: viewport.zoom,
        },
        { duration: 150 },
      );
    },
    [reactFlowRef],
  );

  useKeybinding(
    0,
    {
      // ReactFlow's viewport is a translation applied to the world content:
      // increasing viewport.x/y shifts the rendered world right/down on screen,
      // which moves the visible region left/up in world space. To pan the
      // camera in the direction the user pressed, the viewport delta must run
      // in the opposite direction of the on-screen movement.
      ArrowUp: () => panMap(0, PAN_SCREEN_PX),
      ArrowDown: () => panMap(0, -PAN_SCREEN_PX),
      ArrowLeft: () => panMap(PAN_SCREEN_PX, 0),
      ArrowRight: () => panMap(-PAN_SCREEN_PX, 0),
    },
    false,
    'worldMap',
  );

  const getLocationCharacters = useLocationCharacters(flags, flagsJSON);

  const getLocationQuests = (location: GameLocation): QuestProgressState[] => {
    const locationCharacters = getLocationCharacters(location);

    return questsWithSteps
      .filter((e) => {
        const currentStep = getQuestCurrentStepFromIndex(e.quest, e.step);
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

  const getCullEnemies = (): string[] => {
    const output: string[] = [];
    for (const quest of questsWithSteps) {
      const currentStep = getQuestCurrentStepFromIndex(quest.quest, quest.step);
      if (currentStep.kind === 'kill') {
        output.push(currentStep.enemy);
      }
    }

    return output;
  };

  useErrorHandlingEffect(() => {
    layoutMapGraph(
      player,
      breakthrough,
      unlockedLocations,
      locationData,
      dispatch,
      unlocked,
      setNetwork,
      flags,
      herbField,
      getLocationQuests,
      getLocationCalendarEvents,
      getMissionHallQuests,
      getCullEnemies(),
      tutorialStep,
      playSfx,
      getLocationCharacters,
      charactersData,
      setNodes,
      setEdges,
      fallenStar,
      research,
      gameSettings.rightClickTravelEnabled ? handleLocationContextMenu : undefined,
    );
  }, [
    locationData.current,
    charactersData,
    flagsJSON,
    player,
    calendar,
    quests,
    tutorial,
    herbField,
    getLocationCharacters,
    fallenStar,
    gameSettings.rightClickTravelEnabled,
    handleLocationContextMenu,
  ]);

  const createSelectedLocationDialog = () => {
    if (!selected) {
      return null;
    }

    return (
      <SelectedLocationDialog
        unlockedLocations={unlockedLocations}
        questsWithSteps={questsWithSteps}
        network={network}
        nodes={nodes}
        getLocationQuests={getLocationQuests}
        getLocationCalendarEvents={getLocationCalendarEvents}
        getMissionHallQuests={getMissionHallQuests}
        cullEnemies={getCullEnemies()}
      />
    );
  };

  // The player's current location plus its immediate neighbours. The fit-view
  // control frames these, changing both pan and zoom. Long-distance hops
  // flagged with `ignoreForZoom` are dropped so a single far-off connection
  // (e.g. Jingdi Rise to Plains of Zaoshu) does not force the camera out far
  // enough to shrink the player and their actual neighbours.
  const playerFitNodes = useMemo(() => {
    const links = network[locationData.current];
    const fittingLinkNames = new Set(
      (links ?? []).filter((u) => !u.ignoreForZoom).map((u) => u.location.name),
    );
    return nodes.filter(
      (e) =>
        e.type === 'location' &&
        (e.data.location.name === locationData.current ||
          fittingLinkNames.has(e.data.location.name)),
    );
  }, [nodes, network, locationData.current]);

  useWorldMapCamera(
    reactFlowRef,
    playerFitNodes,
    locationMap[locationData.current],
    playerFlowPosition,
    controllerActive,
  );

  useEffect(() => {
    if (vfxContext.accessibilityMode) {
      const queuedLocation = takeQueuedWorldMapLocationPan();
      if (queuedLocation) dispatch(setSelectedLocation(queuedLocation));
      return;
    }
    if (!reactFlowRef || nodes.length === 0) return;
    const queuedLocation = takeQueuedWorldMapLocationPan();
    if (queuedLocation) panToLocationOnActiveWorldMap(queuedLocation);
  }, [dispatch, nodes.length, reactFlowRef, vfxContext.accessibilityMode]);

  // Drive the built-in fit-view control via fitViewOptions rather than
  // onFitView. ReactFlow's onFitView is ADDITIVE: the control first runs its
  // default fit-all-nodes (instant, no duration) and only then calls our
  // handler, so the camera snaps out to the whole map before animating back to
  // the player. Supplying fitViewOptions makes that single built-in call frame
  // the player view directly, animating from the current viewport.
  const fitViewOptions = useMemo(
    () => ({ nodes: playerFitNodes, padding: 0.5, duration: 500 }),
    [playerFitNodes],
  );

  // Expose the live ReactFlow instance to the ModAPI so a mod can update the
  // current viewport (not just the cached defaultViewport) while the map is
  // open. Clear on unmount so we never hold a stale reference.
  useEffect(() => {
    return () => {
      setActiveWorldMapReactFlow(null);
    };
  }, []);

  if (vfxContext.accessibilityMode) {
    return (
      <Box
        sx={{
          position: 'relative',
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <BackgroundImage
          image={locationBg}
          screenEffect={locationMap[locationData.current]?.screenEffect}
        />
        <GameDialog id={tutorialContexts.accessibleWorldMap} removePad allowKeybinding>
          <GameFlowBinding flow={travelFlow} />
          <AccessibleWorldMap
            network={network}
            unlockedLocations={unlockedLocations}
            travelHelpers={travelHelpers}
          />
        </GameDialog>
        <Box
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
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
            <PlayerComponent onWorldMapLocationSelect={panToLocationFromPlayer} />
          </Box>
        </Box>
        {createSelectedLocationDialog()}
        {month.monthEnd && <MonthEndDialog />}
        <DemoCompleteDialog />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        position: 'relative',
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <BackgroundImage
        image={locationBg}
        screenEffect={locationMap[locationData.current]?.screenEffect}
      />
      <GameDialog
        id={tutorialContexts.worldMap}
        viewportSized
        removePad
        allowKeybinding
        title={t('Linghe Map')}
        backgroundPaper={
          <OldPaper
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              opacity: 1,
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                width: '100%',
                height: '100%',
                background: '#ddc48dff',
                opacity: 0.2,
              }}
            />
          </OldPaper>
        }
      >
        <GameFlowBinding flow={travelFlow} />
        <Box
          aria-label="World Map"
          data-controller-cursor-map
          className="floatingedges"
          ref={divRef}
          sx={{
            flexGrow: 1,
            position: 'relative',

            '.player-overlay': {
              transition: 'transform 1s',
              pointerEvents: 'none',
            },

            '.react-flow__node-followingCharacter': {
              pointerEvents: 'none',
            },

            '.react-flow__edgelabel-renderer': {
              zIndex: 1000,
            },

            // Pause CSS decoration, including marker pseudo-elements, while
            // panning/zooming. CSS transitions (travel) keep running normally.
            '.react-flow[data-map-camera-moving="true"] *, .react-flow[data-map-camera-moving="true"] *::before, .react-flow[data-map-camera-moving="true"] *::after':
              {
                animationPlayState: 'paused !important',
              },

            '.react-flow__node-location': {
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'scale(1.1)',
                filter: 'drop-shadow(0px 0px 12px rgba(139, 115, 85, 0.8))',
              },
            },

            'html[data-controller-active="true"] & .react-flow__node-location': {
              pointerEvents: 'none',
            },
            // Outline the marker geometry rather than filtering its animated
            // decoration, icon, labels and NPC sprites as one subtree.
            'html[data-controller-active="true"] & .react-flow__node-location[data-controller-map-target="true"] .nodrag':
              {
                outline: '5px solid #ffde80',
                outlineOffset: '6px',
              },

            '.react-flow__controls-button': {
              background: 'rgba(230,220,200,0.6)',
            },
          }}
        >
          <ReactFlow
            nodes={flowNodes}
            edges={edges}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            elementsSelectable={false}
            nodesFocusable={false}
            edgesFocusable={false}
            proOptions={{ hideAttribution: true }}
            connectionLineComponent={FloatingConnectionLine}
            onInit={(instance) => {
              setReactFlowRef(instance);
              setActiveWorldMapReactFlow(instance);
            }}
            minZoom={0.1}
            maxZoom={1.5}
            onlyRenderVisibleElements
            defaultViewport={reduxContext?.store.getState().worldMapViewport.mapViewport}
            onPaneClick={(event) => {
              if (flags['debugCoordinateDisplay'] && divRef.current) {
                const rect = divRef.current.getBoundingClientRect();
                const flowPosition = reactFlowRef?.project({
                  x: event.clientX - rect.left,
                  y: event.clientY - rect.top,
                });
                if (flowPosition) {
                  const x = Math.round(flowPosition.x);
                  const y = Math.round(flowPosition.y);
                  console.log(`Clicked map at flow position: (${x}, ${y})`);
                  window.alert?.(`Clicked map at: (${x}, ${y})`);
                }
              }
            }}
          >
            <MapSpriteOutlineDefs />
            <WorldMapTerrainLayer
              gridCenter={terrainGridCenter}
              quality={vfxContext.quality}
              visibleLocations={unlocked}
            />
            <WorldMapFogLayer
              active={mapActive}
              gridCenter={terrainGridCenter}
              quality={vfxContext.quality}
              visibleEdges={edges}
              visibleLocations={unlocked}
            />
            <WorldMapRouteLayer edges={edges} />
            <PlayerOverlay position={playerFlowPosition} player={player} />
            <FollowingCharactersOverlay nodes={followingCharacterNodes} />
            <MapViewportCacher />
            <WorldMapController
              mapRef={divRef}
              locations={unlocked}
              disabled={month.monthEnd}
              onQuickAccess={() => {
                playSfx('Select');
                setQuickAccessOpen(true);
              }}
            />
            <Controls
              showInteractive={false}
              fitViewOptions={fitViewOptions}
              style={{ padding: '10px', boxShadow: 'none', opacity: hideUI ? 0 : 1 }}
            />
          </ReactFlow>
          <MapLocationSidebar
            nodes={nodes}
            reactFlowRef={reactFlowRef}
            unlockedLocations={unlockedLocations}
            hideUI={hideUI}
          />
          <MapCharacterSidebar
            nodes={nodes}
            reactFlowRef={reactFlowRef}
            unlockedLocations={unlockedLocations}
            hideUI={hideUI}
          />
        </Box>
      </GameDialog>
      <Box
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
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
          <PlayerComponent onWorldMapLocationSelect={panToLocationFromPlayer} />
        </Box>
      </Box>
      {createSelectedLocationDialog()}
      {quickAccessOpen && (
        <MapQuickAccessDialog
          unlockedLocations={unlockedLocations}
          onSelectLocation={panToLocationFromPlayer}
          onClose={() => setQuickAccessOpen(false)}
        />
      )}
      {month.monthEnd && <MonthEndDialog />}
      <DemoCompleteDialog />
    </Box>
  );
};
