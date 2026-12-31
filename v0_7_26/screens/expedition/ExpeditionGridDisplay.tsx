import { tutorialContexts } from '../../data/tutorial/tutorialContexts';
import { Box, Divider, Typography } from '@mui/material';
import ReactFlow, {
  Controls,
  Edge,
  Node,
  ReactFlowInstance,
  ReactFlowProvider,
  XYPosition,
} from 'reactflow';
import { useContext, useEffect, useMemo, useState, useRef } from 'react';
import { ControllerContext } from '../../components/controller/ControllerContext';
import { controllerPanOffset } from '../../components/controller/controllerDom';
import { Character, EnemyEntity } from '../../types';
import { t } from '../../util/translation';
import {
  ExpeditionFloatingEdge,
  FloatingConnectionLine,
} from '../../components/mui/graph/GraphFloatingEdges';
import { AppDispatch, RootState } from '../../store';
import { useDispatch, useSelector } from 'react-redux';
import { tilesByExpeditionMap } from '../../data/locations/expeditions/tilesByExpedition';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { advanceTutorial } from '../../store/slices/tutorialSlice';
import { GameDialog } from '../../components/game/GameDialog';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { GameButton } from '../../components/mui/GameButton';
import { advanceDays } from '../../store/slices/calendarSlice';
import { startEvent } from '../../store/slices/event/eventSlice';
import { tileMonsterMap } from '../../data/expedition/tileMonsters';
import Prando from 'prando';
import { getRoleEffectiveness } from './getRoleEffectiveness';
import { createTileEventSteps } from './createTileEventSteps';
import { TileNode, TileNodeProps } from './TileNode';
import { useControllerMapZoom } from '../../components/controller/useControllerMapZoom';
import { locations } from '../../data/locations/locations';
import { generateDungeon } from './generateDungeon';
import { setCurrent } from '../../store/slices/expeditionSlice';
import { PlayerNode } from '../worldMap/PlayerNode';
import { FollowingCharacterNode } from '../worldMap/FollowingCharacterNode';
import { MapSpriteOutlineDefs } from '../worldMap/MapSpriteOutlineDefs';
import { dijkstra } from '../../util/dijkstra';
import { expeditionPCMembers } from '../../data/characters/expeditionMembers';
import ExpeditionBackground from './ExpeditionBackground';
import { getBarColor } from './mixRgbValues';
import {
  ambushDescription,
  closeSelectedTile,
  expeditionExploreButton,
  expeditionTileDescription,
  unseenExpeditionNode,
} from '../../data/tutorial/tutorialIds';
import { randomInt } from '../../util/randomInt';
import { ExitDirectionIndicator } from './ExitDirectionIndicator';
import { characterMap } from '../../data/characters/characters';
import { getCharacterMount } from '../../util/getCharacterMount';
import { getActiveFollowDef } from '../../util/partySlots';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { z } from 'zod';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { defineGameFlow } from '../../mcp/gameFlows';

const nodeTypes = {
  tile: TileNode,
  player: PlayerNode,
  followingCharacter: FollowingCharacterNode,
};

const edgeTypes = {
  path: ExpeditionFloatingEdge,
};

type NetworkLink = { key: string };
type ExpeditionNetwork = {
  [key: string]: NetworkLink[];
};

const tileSize = 400;

const ExpeditionGridContent: React.FC = () => {
  const controllerActive = useContext(ControllerContext).active;
  const expedition = useSelector((state: RootState) => state.expedition);
  const tutorial = useSelector((state: RootState) => state.tutorial);
  const playerState = useSelector((state: RootState) => state.player);
  const charactersData = useSelector((state: RootState) => state.characters);
  const activeGameEvent = useSelector((state: RootState) => state.gameEvent.gameEvent);
  const player = playerState.player;
  const expeditionLocation = locations.find((e) => e.name === expedition.name);
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();

  const roleBoon: Record<string, number> = {};

  const expeditionTeam = expedition.team;
  const startDate = expedition.startDate;

  for (const member of expeditionTeam) {
    const role = member.role;
    if (roleBoon[role.role]) {
      roleBoon[role.role] += getRoleEffectiveness(role);
    } else {
      roleBoon[role.role] = getRoleEffectiveness(role);
    }
  }

  const expeditionEnemies = tileMonsterMap[expedition.name ?? ''];
  let combatEnemies: EnemyEntity[] = [];
  let bossEnemies: EnemyEntity[] = [];
  let challengeEnemies: EnemyEntity[] = [];
  if (expeditionEnemies) {
    combatEnemies = expeditionEnemies.combat ?? [];
    bossEnemies = expeditionEnemies.boss ?? [];
    challengeEnemies = expeditionEnemies.challenge ?? [];
  }

  // Mirrors the world map (layoutMapGraph.tsx): a companion with a
  // DynamicMountDefinition (e.g. Pi Lip's `kind: 'dynamic'` mount at
  // Pillar Creation) needs `getCharacterMount` to evaluate the conditions
  // before the renderer sees it. Reading the raw `def.mount` and passing
  // the dynamic object to the renderer triggers `getFullItem`'s unknown
  // item fallback, which has no `customTransform` and gets rotated by
  // `FollowingCharacterNode`'s 0.65turn default, producing the "tilted
  // coffin" sprite reported in issue #9121.
  const { flags } = useGameFlags();

  const [flowTiles, setFlowTiles] = useState<TileNodeProps[]>([]);
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [network, setNetwork] = useState<ExpeditionNetwork>({});
  const [fitViewNodeIds, setFitViewNodeIds] = useState<string[]>([]);
  const [exitNodePosition, setExitNodePosition] = useState<XYPosition | null>(null);

  const reactFlowRef = useRef<ReactFlowInstance<object, object> | null>(null);
  const controllerMapRef = useRef<HTMLDivElement>(null);
  useControllerMapZoom(controllerMapRef, () => reactFlowRef.current, 0.07, 1.5);

  const [enemy, setEnemy] = useState<EnemyEntity>();
  const [selected, setSelected] = useState<TileNodeProps | undefined>(undefined);

  // Keep the generated dungeon stable while the player node moves. Traveling
  // updates `expedition.current` before the movement animation completes, so
  // generating the dungeon in the map effect would rebuild the layout at that
  // moment. Regenerate only when the expedition itself or its explored tiles
  // change.
  const dungeon = useMemo(() => {
    if (!expedition.name || !startDate) {
      return undefined;
    }

    const rng = new Prando(
      startDate.year +
        expedition.name +
        startDate.month +
        expedition.playerShare +
        startDate.day,
    );

    return generateDungeon(expedition.name, rng, expedition.explored);
  }, [expedition.name, expedition.playerShare, expedition.explored, startDate]);

  function chooseEnemy(enemies: EnemyEntity[]) {
    const index = randomInt(0, enemies.length - 1);

    setEnemy(enemies[index]);
  }

  useEffect(() => {
    // Bail if the expedition slice is not fully initialized. A pre-expedition
    // save (no `name`), an Alt-F4 mid-dispatch (no `current`), or a save
    // loaded before `initExpedition` (no `startDate`) would otherwise throw
    // inside `generateDungeon` / `tilesByExpeditionMap[undefined]`, the same
    // black-screen failure mode reported in #7507.
    if (!expedition.name || !expedition.current || !startDate || !dungeon) {
      return;
    }
    const { nodes, connections, exitConnectedToExplored } = dungeon;

    const graphNodes: Node[] = [];
    const availableTiles: TileNodeProps[] = [];
    const selectableTiles: TileNodeProps[] = [];
    const edges: Edge[] = [];
    const network: ExpeditionNetwork = {};

    const companionScatter = [
      { x: -50, y: -15 },
      { x: 50, y: -15 },
      { x: 0, y: -45 },
      { x: -75, y: -30 },
      { x: 75, y: -30 },
    ];

    let challengeNodeKey: string;
    let currentPosition: XYPosition = { x: 0, y: 0 };

    nodes.forEach((e) => {
      let regionTiles = tilesByExpeditionMap[expedition.name!];
      if (e.actualTile.kind === 'challenge' && expedition.instability < 100) {
        challengeNodeKey = e.coordAsKey;
        return;
      } else if (e.actualTile.kind === 'challenge') {
        challengeNodeKey = e.coordAsKey;
      }

      const explored = expedition.explored.includes(e.coordAsKey);
      const data: TileNodeProps = {
        tilePoint: e.tilePoint,
        tile: regionTiles.find((c) => e.actualTile.name === c.name),
        truePoint: e.exactCoord,
        key: e.coordAsKey,
        explored: explored,
        instability: expedition.instability / 100,
        onClick: () => {},
        showTutorial:
          !explored &&
          tutorial.currentTutorial?.steps[tutorial.currentStep]?.elementId ===
            `${unseenExpeditionNode}`,
        playSfx,
      };

      const tilePosition = { x: e.exactCoord.x * tileSize, y: e.exactCoord.y * tileSize };
      if (!explored && e.actualTile.kind !== 'exit') availableTiles.push(data);

      if (e.coordAsKey === expedition.current?.key) {
        currentPosition = tilePosition;
      }

      data.onClick = () => {
        // Prevent selecting exit tile unless it's connected to an explored tile
        const isUnselectableExit = e.actualTile.kind === 'exit' && !exitConnectedToExplored;
        if (!explored && !isUnselectableExit) {
          setSelected({ ...data });
          if (data.tile?.kind === 'boss') {
            chooseEnemy(bossEnemies);
          } else if (data.tile?.kind === 'challenge') {
            chooseEnemy(challengeEnemies);
          } else {
            chooseEnemy(combatEnemies);
          }

          if (
            tutorial.currentTutorial?.steps[tutorial.currentStep]?.elementId ===
            `${unseenExpeditionNode}`
          ) {
            dispatch(advanceTutorial(`${unseenExpeditionNode}`));
          }

          playSfx('ChangeTab');
        }
      };

      if (!explored && (e.actualTile.kind !== 'exit' || exitConnectedToExplored)) selectableTiles.push(data);
      if (e.actualTile.kind === 'exit') {
        setExitNodePosition(tilePosition);
      }

      graphNodes.push({
        id: e.coordAsKey,
        type: 'tile',
        data,
        position: tilePosition,
      });

      network[e.coordAsKey] = [];
    });

    const nextTile = availableTiles.reduce<TileNodeProps | undefined>((nearest, tile) => {
      const distance = (entry: TileNodeProps) =>
        Math.hypot(
          entry.truePoint.x * tileSize - currentPosition.x,
          entry.truePoint.y * tileSize - currentPosition.y,
        );
      return !nearest || distance(tile) < distance(nearest) ? tile : nearest;
    }, undefined);
    if (nextTile) nextTile.controllerDefault = true;

    connections.forEach((e) => {
      if (
        challengeNodeKey &&
        (e.dstKey == challengeNodeKey || e.srcKey == challengeNodeKey) &&
        expedition.instability < 100
      ) {
        return;
      }
      edges.push({
        id: e.srcKey + '->' + e.dstKey,
        source: e.srcKey,
        target: e.dstKey,
        type: 'path',
        data: {
          color: getBarColor(expedition.instability / 100),
        },
      });

      if (!network[e.srcKey]) network[e.srcKey] = [];
      if (!network[e.dstKey]) network[e.dstKey] = [];

      network[e.srcKey].push({ key: e.dstKey });
      network[e.dstKey].push({ key: e.srcKey });
    });

    for (const [index, member] of expeditionTeam.entries()) {
      const defaultMember = expeditionPCMembers.filter((e) => e.name === member.name);
      // Mirrors the same fallback chain used by BuffAndRoleDisplay / TeamMembersDisplay:
      // try the index-th matching PC, then the NPC characterMap, then the first
      // PC as a last resort. Without this chain, hires past the first matching
      // index leave `character` undefined and the next line throws on `.name`.
      const character: Character | undefined =
        defaultMember[index] ?? characterMap[member.name] ?? expeditionPCMembers[0];

      const data = character ? charactersData.characterData[character.name] : undefined;
      if (!character || !data) {
        // Skip rendering a companion whose character record or characterData
        // entry is missing. Crashing here traps the player in the same black
        // screen reported in issue #7507, so silently skipping one follower
        // is far less harmful than breaking the entire expedition map.
        continue;
      }

      graphNodes.push({
        id: `teamCharacter_${index}`,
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
          return { x: currentPosition.x + off.x, y: currentPosition.y + off.y };
        })(),
        // higher y (less negative = closer to front) gets higher zIndex
        zIndex: companionScatter[index % companionScatter.length].y + 100,
        style: { transition: `transform ${1.3 + (index % 4) * 0.1}s` },
        selectable: false,
        draggable: false,
      });
    }

    graphNodes.push({
      id: 'player',
      type: 'player',
      position: currentPosition,
      data: player,
      zIndex: 200,
      selectable: false,
      draggable: false,
    });

    // Limit the auto-fit to the tiles connected to the sub-tree the player is
    // currently standing on. Detached nodes (e.g. the exit tile, which is always
    // shown but only links through still-unexplored tiles) are excluded from the
    // fit so they don't drag the view out until the player has actually explored
    // far enough to connect them.
    const visibleTileIds = new Set(graphNodes.filter((n) => n.type === 'tile').map((n) => n.id));
    const startKey = expedition.current?.key ?? '0,0';
    const reachable: string[] = [];
    const seen = new Set<string>();
    const queue: string[] = [startKey];
    while (queue.length) {
      const key = queue.shift()!;
      if (seen.has(key) || !visibleTileIds.has(key)) continue;
      seen.add(key);
      reachable.push(key);
      for (const link of network[key] ?? []) {
        if (!seen.has(link.key)) queue.push(link.key);
      }
    }

    setNodes(graphNodes);
    setFlowTiles(selectableTiles);
    setEdges(edges);
    setNetwork(network);
    setFitViewNodeIds(reachable);
  }, [dungeon, expedition.name, expedition.explored, tutorial, expedition.instability, expedition.current]);

  // All hooks above are now unconditional; the render-path guard below skips
  // the rest of the component if expedition.name / expedition.current is
  // missing, mirroring the previous `if (!expedition.current) return;` and
  // keeping the same black-screen-prevention behaviour as the guards inside
  // the useEffect body.
  if (!expedition.name || !expedition.current) {
    return;
  }

  const dijkstraPathing = (
    network: ExpeditionNetwork,
    selectedTile: TileNodeProps,
  ): number | undefined => {
    const path = dijkstra<string>(
      expedition.current.key,
      selectedTile.key,
      (e) => e,
      (node) => network[node]?.map((e) => ({ node: e.key, distance: 1 })) ?? [],
    );

    if (path.success) {
      return path.cost;
    }
  };

  const isAmbush = (selected: TileNodeProps) => {
    const surveyorBoon = roleBoon['surveyor'];
    const stabilizerBoon = roleBoon['stabilizer'];
    let rng = new Prando();
    rng = new Prando(rng.next(0, 999999));
    const stabReduction = 1 - Math.min(stabilizerBoon ?? 0, 100) / 100;
    let rawChance = expedition.instability
      ? Math.pow(expedition.instability, 1.05) * 0.01 * stabReduction
      : 0;
    const distance = dijkstraPathing(network, selected);
    const distancePenalty = distance ? (distance > 1 ? Math.pow(distance, 1.5) * 0.03 : 0) : 0;
    let finalChance =
      (rawChance + distancePenalty > 1 ? 1 : rawChance + distancePenalty) -
      (surveyorBoon ? surveyorBoon / 100 : 0);

    if (finalChance < 0) {
      finalChance = 0;
    } else if (finalChance > 100) {
      finalChance = 1;
    }
    const ambush = rng.next(0, 1) < finalChance;

    return {
      ambush: distance == undefined || distance == 0 ? false : ambush,
      rawChance: rawChance + distancePenalty,
      finalChance,
    };
  };

  const doExplore = (selected: TileNodeProps, actualDist: number, ambush: boolean) => {
    // Bail before the travel days are spent if an event is already running,
    // otherwise the tile event is dropped but the time is gone.
    if (activeGameEvent) {
      return;
    }

    playSfx('Fly');

    setSelected(undefined);

    dispatch(advanceDays(actualDist));

    let event = createTileEventSteps(
      selected.tile!,
      expedition.instability,
      expeditionLocation!.name,
      enemy!,
      roleBoon,
      expeditionTeam,
      [...combatEnemies, ...bossEnemies],
      ambush,
    );

    if (
      selected.tile &&
      (selected.tile.kind === 'combat' ||
        selected.tile.kind === 'boss' ||
        selected.tile.kind === 'challenge')
    ) {
      event = createTileEventSteps(
        selected.tile!,
        expedition.instability,
        expeditionLocation!.name,
        enemy!,
        roleBoon,
        expeditionTeam,
      );
    }

    roleBoon['instability'] = expedition.instability;

    dispatch(
      startEvent({
        player: player,
        gameEvent: event,
        quest: undefined,
        expeditionTile: selected.key,
        eventFlags: roleBoon,
      }),
    );

    setEnemy(undefined);
  };

  const createSelectedExpeditionTileDialog = () => {
    if (!selected || !selected.tile) {
      return null;
    }

    let distance = dijkstraPathing(network, selected);
    if (!distance) {
      distance = 0;
    }

    // Surveyors (scouts) plot faster routes, reducing the days spent travelling
    // between tiles by their combined effectiveness, down to a 10 day minimum.
    const surveyorBoon = roleBoon['surveyor'] ?? 0;
    const baseDays = Math.floor(distance * 30);
    const actualDays =
      baseDays > 0 ? Math.max(10, Math.round(baseDays * (1 - surveyorBoon / 100))) : 0;

    let ambush = isAmbush(selected);
    const exploreSelected = () => {
                  const selectedCopy = selected;
                  playSfx('ChangeTab');
                  const isCurrentTile = expedition.current?.key === selected.key;
                  if (!isCurrentTile) {
                    dispatch(setCurrent({ name: selected.tile!.name, key: selected.key }));
                  }
                  setSelected(undefined);
                  if (isCurrentTile) {
                    doExplore(selectedCopy, actualDays, ambush.ambush);
                  } else {
                    setTimeout(() => {
                      doExplore(selectedCopy, actualDays, ambush.ambush);
                    }, 500);
                  }
    };
    return (
      <GameDialog
        onClose={() => {
          (setSelected(undefined), setEnemy(undefined));
        }}
        width="xs"
        height="45vh"
        showBackdrop
        aria-label={t('Selected Expedition Tile Details')}
        aria-live="assertive"
        title={t('Explore')}
        id={tutorialContexts.expeditionTile}
        closeElementId={closeSelectedTile}
      >
        <GameFlowBinding flow={() => defineGameFlow(z.object({ maxDays: z.number().int().nonnegative() }).strict(), {
          name: 'explore_expedition_tile', description: 'Explore the inspected tile with a day-cost ceiling. Stops for the normal encounter and event choices.', priority: 0,
          state: { tile: selected.key, name: selected.tile?.name, days: actualDays, ambushChance: ambush.finalChance, instability: expedition.instability, enemy: enemy?.name }, options: [],
          plan: ({ maxDays }) => {
            if (activeGameEvent || (!tutorial.currentTutorial && player.stances.length === 0)) throw new Error('Exploration unavailable.');
            if (dijkstraPathing(network, selected) === undefined || actualDays > maxDays) throw new Error('Destination unreachable or exceeds maxDays.');
            return { summary: { tile: selected.key, days: actualDays }, commit: exploreSelected };
          },
        })} />
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            height: "100%"
          }}>
          <Typography
            sx={{
              textAlign: "center",
              fontSize: "200%",
              fontWeight: 600,
              mt: 2,
              whiteSpace: "nowrap"
            }}>
            {t('{name}', { name: selected.tile.name })}
          </Typography>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              overflowY: 'auto'
            }}>
            <TutorialWrapper elementId={expeditionTileDescription}>
              <Typography
                sx={{
                  fontSize: "120%",
                  textAlign: "center",
                  m: 3
                }}>
                {t(selected.tile.description)}
              </Typography>
            </TutorialWrapper>
            <Box sx={{
              flexGrow: 1
            }} />
            <Divider sx={{ mt: 3 }} />
            {selected.tile.kind !== 'combat' &&
              selected.tile.kind !== 'boss' &&
              selected.tile.kind !== 'challenge' && (
                <TutorialWrapper elementId={ambushDescription}>
                  <Typography
                    sx={{
                      alignSelf: "center",
                      alignContent: "center",
                      textAlign: "center",
                      mt: 3
                    }}>
                    {distance != 0 &&
                      t('Ambush Chance: {raw}', {
                        raw: `${Math.min(Math.round(ambush.rawChance * 100), 100)}%`,
                      })}
                    <br />
                    {distance != 0 &&
                      Math.min(ambush.rawChance, 1) != Math.min(ambush.finalChance, 1) &&
                      t('Team Adjusted Chance: {adjusted}', {
                        adjusted: `${Math.min(Math.round(ambush.finalChance * 100))}%`,
                      })}
                  </Typography>
                </TutorialWrapper>
              )}
          </Box>
          <Box
            sx={{
              display: "flex",
              mt: "auto",
              pb: "20px",
              gap: 2
            }}>
            <TutorialWrapper elementId={expeditionExploreButton}>
              <GameButton
                keybinding="Enter"
                disabled={!tutorial.currentTutorial && player.stances.length === 0}
                sx={{ flexGrow: 1 }}
                onClick={exploreSelected}
              >
                {t('Explore {status}', {
                  status:
                    player.stances.length === 0
                      ? t('No Stances')
                      : actualDays === 0
                        ? ''
                        : '(' +
                          t('{count} [[{count} | 1 : day | days]]', { count: actualDays }) +
                          ')',
                })}
              </GameButton>
            </TutorialWrapper>
          </Box>
        </Box>
      </GameDialog>
    );
  };

  return (
    <Box
      sx={{
        position: "relative",
        width: "100%",
        height: "100%",
        borderRadius: "16px",
        overflow: "hidden"
      }}>
      <GameFlowBinding flow={() => defineGameFlow(z.object({ tile: z.string() }).strict(), {
        name: 'inspect_expedition_destination', description: 'Search selectable expedition destinations and open the normal encounter preview by tile ID. No travel time is spent until exploration is confirmed.', priority: 0,
        state: { current: expedition.current?.key, instability: expedition.instability, busy: !!activeGameEvent },
        options: flowTiles.map((tile) => ({ id: tile.key, name: tile.tile?.name, kind: tile.tile?.kind, distance: dijkstraPathing(network, tile) })),
        optionDetails: (option) => { const tile = flowTiles.find((entry) => entry.key === option.id); return { description: tile?.tile ? t(tile.tile.description) : undefined }; },
        plan: ({ tile }) => {
          const target = flowTiles.find((entry) => entry.key === tile);
          if (!target || activeGameEvent || dijkstraPathing(network, target) === undefined) throw new Error('Destination unavailable.');
          return { summary: { tile }, commit: target.onClick };
        },
      })} />
      <ExpeditionBackground />
      <Box
        id="Map-Square"
        ref={controllerMapRef}
        data-controller-region="expedition-map"
        data-controller-layout="spatial"
        sx={{
          position: "absolute",
          height: "100%",
          width: "100%",
          top: 0,
          left: 0
        }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            height: "100%",
            zIndex: 1,

            '.react-flow__node-player': {
              transition: 'transform 1s',
              pointerEvents: 'none',
            },

            '.react-flow__node-followingCharacter': {
              pointerEvents: 'none',
            },

            '.react-flow__node-location': {
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'scale(1.1)',
                filter: 'drop-shadow(0px 0px 12px rgba(139, 115, 85, 0.8))',
              },
            },

            '.react-flow__controls-button': {
              background: 'rgba(50,50,50,0.6)',
              borderBottom: '1px solid black',
              color: 'white',
              fill: 'gold',
              '&:hover': {
                background: 'rgba(70,70,70,0.9)',
              },
            }
          }}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            connectionLineComponent={FloatingConnectionLine}
            proOptions={{ hideAttribution: true }}
            minZoom={0.07}
            maxZoom={1.5}
            onlyRenderVisibleElements={!controllerActive}
            onFocusCapture={(event) => {
              if (!controllerActive) return;
              const wrapper = event.target.closest<HTMLElement>('.react-flow__node');
              const node = wrapper && nodes.find((entry) => entry.id === wrapper.dataset.id);
              const shift = wrapper && controllerPanOffset(wrapper);
              const flow = reactFlowRef.current;
              if (flow && node && shift && (shift.x || shift.y))
                flow.setCenter(
                  node.position.x + (node.width ?? 512) / 2,
                  node.position.y + (node.height ?? 512) / 2,
                  { zoom: flow.getZoom(), duration: 0 },
                );
            }}
            fitView
            fitViewOptions={{ nodes: fitViewNodeIds.map((id) => ({ id })), padding: 1 }}
            onInit={(instance) => {
              reactFlowRef.current = instance;
            }}
            elementsSelectable={false}
            edgesFocusable={false}
            edgesUpdatable={false}
            nodesDraggable={false}
            nodesFocusable={false}
            contentEditable={false}
            aria-label={t('Expedition Map')}
          >
            <MapSpriteOutlineDefs />
            <Controls showZoom={!controllerActive} showFitView={!controllerActive} showInteractive={false} style={{ padding: '10px' }} />
          </ReactFlow>
          {exitNodePosition && <ExitDirectionIndicator exitPosition={exitNodePosition} />}
        </Box>
        {createSelectedExpeditionTileDialog()}
      </Box>
    </Box>
  );
};

export const ExpeditionGridDisplay: React.FC = () => {
  return (
    <ReactFlowProvider>
      <ExpeditionGridContent />
    </ReactFlowProvider>
  );
};
