import { tutorialContexts } from '../data/tutorial/tutorialContexts';
import { Box, Divider, Typography, styled } from '@mui/material';
import Prando from 'prando';
import { useContext, useEffect, useRef, useState } from 'react';
import { z } from 'zod';
import { GameFlowBinding } from '../mcp/GameFlowBinding';
import { defineGameFlow } from '../mcp/gameFlows';
import { VfxContext } from '../components/contexts/vfx/vfxContext';
import { ControllerContext } from '../components/controller/ControllerContext';
import { OreExtractorPickerDialog } from './mine/OreExtractorPickerDialog';
import { AccessibleMineView } from './AccessibleMineView';
import { useDispatch, useSelector } from 'react-redux';
import { GameDialog } from '../components/game/GameDialog';
import PlayerComponent from '../components/game/PlayerComponent';
import { locationMap } from '../data/locations/locations';
import type { AppDispatch, RootState } from '../store';
import {
  collectMineExtractors,
  initFirstTile,
  loadLockedChambers,
  lockedChamber,
  markReached,
  markChamberExtracting,
} from '../store/slices/mineSlice';
import { getMineChamber, getMineStratumAt } from '../types/mineConfig';
import { meetsMineEntryRequirement } from '../util/meetsMineEntryRequirement';
import { getActiveMineConfig } from '../util/getActiveMineConfig';
import type { PerMineState } from '../types/reduxState';
import { navigate } from '../store/slices/screenSlice';
import { MineChamber, MineChamberPoint, Point } from '../types/mine';

import { usePlaySfx } from '../components/audio/usePlaySfx';
import ItemComponent from '../components/game/ItemComponent';
import BackgroundImage from '../components/mui/BackgroundImage';
import { GameButton } from '../components/mui/GameButton';
import { GameTooltip } from '../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../components/tooltip/GameTooltipBox';
import { ItemTooltip } from '../components/tooltip/ItemTooltip';
import TutorialWrapper from '../components/tutorial/TutorialWrapper';
import { flare } from '../data/items/flares/flares';
import { FlareItem } from '../types/item';
import {
  flareIndicator,
  mineNodeCost,
  mineNodeDescription,
  mineNodeDistance,
  mineNodeEmbarkButton,
  unseenMineNode,
} from '../data/tutorial/tutorialIds';
import { advanceDays } from '../store/slices/calendarSlice';
import { startEvent } from '../store/slices/event/eventSlice';
import { setFlag } from '../store/slices/gameDataSlice';
import { addItemBatch, removeItem } from '../store/slices/inventorySlice';
import { updateMineViewport } from '../store/slices/mineViewportSlice';
import { advanceTutorial } from '../store/slices/tutorialSlice';
import { EnemyEntity } from '../types/entity';
import { EventStep, GameEvent } from '../types/event';
import { rarities } from '../types/rarity';
import { Realm, RealmProgress, realms, realmToName, realmToTier } from '../types/realm';
import { getMineDepth } from '../util/getMineDepth';
import { t } from '../util/translation';
import { useDiscordPresence } from '../components/hooks/useDiscordPresence';
import { useKeybinding } from '../components/hooks/keybinding/useKeybinding';

import entrance from '../assets/screens/mine/entrance.png';
import { useAnalytics } from '../components/hooks/analytics/AnalyticsContext';
import { recordFlaresSpent } from '../store/slices/monthSlice';
import { Item, ItemDesc } from '../types/item';
import { getFullItem } from '../util/getFullItem';
import { HarvestBurst } from './herbGarden/HarvestBurst';
import { getItemCost } from '../util/getItemCost';
import { getEventChamberRewards } from '../util/mineEventRewards';
import { getMineFlareCost } from '../util/getMineFlareCost';
import { formatNumber } from '../util/formatNumber';
import { getMineVeinSignals } from '../util/getMineVeinSignals';
import { MonthEndDialog } from '../components/game/MonthEndDialog';
import { SoundEffectName } from '../types/audio';
import { veinFindingBell } from '../data/items/misc/veinFindingBell';

import { randomInt } from '../util/randomInt';
import { evalExp } from '../util/evalExpNoFloor';
import { useCallback, useMemo } from 'react';
import { MineCanvas } from './mine/MineCanvas';
import { discoverMineGraph, getMineUniqueSignals } from './mine/mineGraph';
import type { MineCanvasEdge, MineCanvasHandle, MineCanvasNode } from './mine/MineCanvasTypes';
import { buildPinnedIngredientMap } from '../util/buildPinnedIngredientMap';
import PinnedIngredientBadge from '../components/game/PinnedIngredientBadge';
import { usePlayerCombatEntities } from '../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../components/hooks/usePlayerCraftingEntities';
import { EXTRACTOR_STORAGE_MONTHS } from '../data/items/oreExtractor/oreExtractors';
import { MineExtractorPanel, ExtractorSummaryEntry } from './mine/MineExtractorPanel';

const PulsingDot = styled(Box)(() => ({
  position: 'absolute',
  border: '4px solid gold',
  borderRadius: '50%',
  content: '""',
  pointerEvents: 'none',
  animation: 'expand 1.2s infinite ease-in-out',
  '@media (prefers-reduced-motion: reduce)': {
    animation: 'none',
  },
  '@keyframes expand': {
    '0%': {
      transform: 'scale3d(3.5,3.5,1)',
      opacity: 1,
    },
    '100%': {
      transform: 'scale3d(0.8,0.8,1)',
      opacity: 0,
    },
  },
}));

interface MineGraphNode {
  id: string;
  position: Point;
  data: ChamberNodeProps;
}

type NetworkLink = { key: string };
type MineNetwork = {
  [key: string]: NetworkLink[];
};

const tileSize = 75;
const emptyMineState: PerMineState = {
  tiles: {},
  reached: [],
  lastReached: undefined,
};

export const MineScreen: React.FC = () => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const analytics = useAnalytics();
  const vfxContext = useContext(VfxContext);
  const controllerActive = useContext(ControllerContext).active;

  const locationData = useSelector((state: RootState) => state.location);
  const config = getActiveMineConfig(locationData.current);
  const mineId = config?.id ?? '';
  const flareItem = config?.flareItem ?? flare;
  const mine = useSelector(
    (state: RootState): PerMineState => state.mine.mines[mineId] ?? emptyMineState,
  );
  const mineViewport = useSelector((state: RootState) => state.mineViewport.viewports[mineId]);
  const player = useSelector((state: RootState) => state.player);
  const month = useSelector((state: RootState) => state.month);
  const inventory = useSelector((state: RootState) => state.inventory);
  const tutorial = useSelector((state: RootState) => state.tutorial);
  const gameData = useSelector((state: RootState) => state.gameData);
  const calendar = useSelector((state: RootState) => state.calendar);
  const playtime = useSelector((state: RootState) => state.newGame.playtime);
  const activeGameEvent = useSelector((state: RootState) => state.gameEvent.gameEvent);
  const pinnedRecipes = useSelector(
    (state: RootState) => state.characterUiPreferences.recipeFilters.pinnedRecipes,
  );
  const pinnedReforgeItems =
    useSelector((state: RootState) => state.characterUiPreferences.pinnedReforgeItems) ?? [];

  const pinnedIngredientMap = useMemo(
    () => buildPinnedIngredientMap(pinnedRecipes, pinnedReforgeItems, gameData.flags),
    [pinnedRecipes, pinnedReforgeItems, gameData.flags],
  );

  const [nodes, setNodes] = useState<MineGraphNode[]>([]);
  const [graphMineId, setGraphMineId] = useState('');
  const reachedKeys = useMemo(() => new Set(mine.reached), [mine.reached]);
  const [edges, setEdges] = useState<MineCanvasEdge[]>([]);
  const [veinSignalNodes, setVeinSignalNodes] = useState<MineCanvasNode[]>([]);
  const renderedNodes = useMemo<MineCanvasNode[]>(
    () =>
      graphMineId !== mineId
        ? []
        : [
            ...nodes.map(({ id, position, data }) => ({
              id,
              position,
              name: data.chamber?.name ?? data.chamberPoint.chamber.name,
              kind: data.chamber?.kind ?? 'locked',
              icon:
                data.chamber?.icon ||
                (data.chamberPoint.chamber.name === 'Mine Entrance'
                  ? (data.entranceImage ?? entrance)
                  : ''),
              rarity: data.chamber?.rarity ?? 'mundane',
              size: 55 * (data.chamberPoint.size ?? 1),
              reached: data.reached,
              unique: Boolean(data.chamber?.isUnique),
              extracting: data.isExtracting,
              prompt: data.showPrompt,
            })),
            ...veinSignalNodes,
          ],
    [nodes, veinSignalNodes, graphMineId, mineId],
  );
  const nodeDataById = useMemo(() => new Map(nodes.map((node) => [node.id, node.data])), [nodes]);
  const renderChamber = useCallback(
    (node: MineCanvasNode) => {
      const data = nodeDataById.get(node.id);
      return data ? <ChamberNode data={data} /> : null;
    },
    [nodeDataById],
  );
  const activateChamber = useCallback(
    (node: MineCanvasNode) => nodeDataById.get(node.id)?.onClick(),
    [nodeDataById],
  );
  const uniqueSignals = useMemo(() => getMineUniqueSignals(mine, config), [mine, config]);
  const visibleVaults = useMemo(() => {
    if (graphMineId !== mineId) return [];
    const visibleTiles = new Set(nodes.map((node) => node.id.split(' ')[0]));
    return Object.values(mine.tiles).flatMap((tile) => {
      const vault = config?.vaults?.find((candidate) => candidate.id === tile.vaultId);
      const key = `${tile.x},${tile.y}`;
      return vault && visibleTiles.has(key)
        ? [{ key, x: tile.x, y: tile.y, image: vault.background }]
        : [];
    });
  }, [nodes, mine.tiles, config, graphMineId, mineId]);
  const [network, setNetwork] = useState<MineNetwork>({});

  const divRef = useRef<HTMLDivElement>(null);
  const playerComponentRef = useRef<HTMLDivElement>(null);

  const [canvasMap, setCanvasMap] = useState<MineCanvasHandle | undefined>(undefined);

  const location = locationMap[locationData.current];

  useKeybinding(0.1, {
    Escape: () => {
      dispatch(navigate('location'));
      playSfx('BuildingLeave');
    },
  });

  const [selected, setSelected] = useState<ChamberNodeProps | undefined>(undefined);

  const [extractAnimations, setExtractAnimations] = useState<
    Array<{
      id: string;
      items: Array<{ item: Item; fromPosition: { x: number; y: number } }>;
      toPosition: { x: number; y: number };
    }>
  >([]);
  const nextExtractAnimationId = useRef<number>(0);

  const handleExtractAnimationComplete = (id: string) => {
    setExtractAnimations((prev) => prev.filter((anim) => anim.id !== id));
  };

  const extractors = mine.extractors ?? {};

  const flares = inventory.items
    .filter((e) => e.name === flareItem.name)
    .reduce((total, item) => total + item.stacks, 0);
  const hasVeinFindingBell = inventory.items.some(
    (item) => item.name === veinFindingBell.name && item.stacks > 0,
  );
  const pendingExtractTotal = Object.values(extractors).reduce(
    (sum, e) => sum + Math.floor(e.accumulated),
    0,
  );

  // Group installed extractors by ore for the extractor panel: each entry sums
  // the monthly extraction rate, stored amount, storage capacity and extractor
  // count across every extractor mining that ore.
  const extractorSummary: ExtractorSummaryEntry[] = (() => {
    const byOre: Record<string, ExtractorSummaryEntry> = {};
    Object.values(extractors).forEach((ext) => {
      // Floor stored and capacity per extractor, then sum. Only whole ores are
      // collectable, so an extractor holding 19.5 stores 19 collectable ore out
      // of a 19 collectable cap. Flooring one side after summing while flooring
      // the other before would leave stored unable to reach capacity (e.g. two
      // extractors reading 38/39 and never showing full, or 1/39 after a
      // collect once each keeps a 0.5 remainder).
      const stored = Math.floor(ext.accumulated);
      const capacity = Math.floor(ext.ratePerMonth * EXTRACTOR_STORAGE_MONTHS);
      const existing = byOre[ext.ore];
      if (existing) {
        existing.rate += ext.ratePerMonth;
        existing.stored += stored;
        existing.capacity += capacity;
        existing.count += 1;
      } else {
        byOre[ext.ore] = {
          ore: ext.ore,
          rate: ext.ratePerMonth,
          stored,
          capacity,
          count: 1,
        };
      }
    });
    // Highest extraction rate first so the panel surfaces the most productive
    // veins; the rest are reachable through the full-list dialog.
    return Object.values(byOre).sort((a, b) => b.rate - a.rate);
  })();

  const handleExtract = () => {
    const playerComponent = playerComponentRef.current;
    if (!playerComponent || !canvasMap) return;

    const playerRect = playerComponent.getBoundingClientRect();
    const playerCenterX = playerRect.left + 100;
    const playerCenterY = playerRect.top + 100;

    const burstItems: Array<{
      item: Item;
      fromPosition: { x: number; y: number };
    }> = [];
    const batches: Array<{ name: string; stacks: number }> = [];

    Object.entries(extractors).forEach(([key, ext]) => {
      const amount = Math.floor(ext.accumulated);
      if (amount <= 0) return;

      const fullItem = getFullItem({ name: ext.ore });

      // Chamber keys are "tileX,tileY localX,localY"; recover the absolute grid
      // point so the ore streaks out from the vein's on-screen node.
      const [tilePart, pointPart] = key.split(' ');
      const [tx, ty] = tilePart.split(',').map((e) => parseInt(e));
      const [lx, ly] = pointPart.split(',').map(Number);
      const fromPosition = canvasMap.flowToScreenPosition({
        x: (tx * 9 + lx) * tileSize,
        y: (ty * 9 + ly) * tileSize,
      });

      for (let i = 0; i < amount; i++) {
        burstItems.push({ item: fullItem, fromPosition });
      }

      const existing = batches.find((b) => b.name === ext.ore);
      if (existing) {
        existing.stacks += amount;
      } else {
        batches.push({ name: ext.ore, stacks: amount });
      }
    });

    if (burstItems.length === 0) return;

    const id = `extract-${nextExtractAnimationId.current++}`;
    setExtractAnimations((prev) => [
      ...prev,
      {
        id,
        items: burstItems,
        toPosition: { x: playerCenterX, y: playerCenterY },
      },
    ]);
    dispatch(addItemBatch(batches));
    dispatch(collectMineExtractors(mineId));
    playSfx('Collect');
  };

  useDiscordPresence(
    t('Exploring the {name}', {
      name: config?.locationName ?? locationData.current,
    }),
  );

  useEffect(() => {
    if (!mineId) return;
    dispatch(initFirstTile({ mineId, hasVeinFindingBell }));
    dispatch(loadLockedChambers({ mineId, hasVeinFindingBell }));
  }, [mineId, hasVeinFindingBell]);

  /** Check if a chamber is complete for pathing purposes (reached AND completeFlag satisfied) */
  const isChamberComplete = (key: string, chamberInfo: MineChamberPoint['chamber']): boolean => {
    if (!reachedKeys.has(key)) return false;
    if (!config) return true;
    const chamber = getMineChamber(config, chamberInfo);
    if (!chamber) return true;
    if (chamber.completeFlag) {
      return evalExp(chamber.completeFlag, gameData.flags) > 0;
    }
    return true;
  };

  const discoveredGraph = useMemo(
    () => discoverMineGraph({ tiles: mine.tiles, reached: mine.reached }, config),
    [mine.tiles, mine.reached, config],
  );

  useEffect(() => {
    const { nodes, connections } = discoveredGraph;

    // Build a map from key to chamber info for quick lookup
    const chamberInfoMap = new Map(
      nodes.map((n): [string, { name: string; realm: Realm; realmProgress: RealmProgress }] => [
        n.key,
        n.chamber.chamber,
      ]),
    );

    const graphNodes: MineGraphNode[] = [];
    const edges: MineCanvasEdge[] = [];
    const network: MineNetwork = {};
    nodes.forEach((e) => {
      const tier = (config && getMineStratumAt(config, e.truePoint.y)) ?? {
        realm: e.chamber.chamber.realm,
        progress: e.chamber.chamber.realmProgress,
      };

      const chamber =
        (config && getMineChamber(config, e.chamber.chamber)) ??
        (e.chamber.chamber.name === 'locked' ? lockedChamber : undefined);

      const reached = isChamberComplete(e.key, e.chamber.chamber);

      const data: ChamberNodeProps = {
        chamberPoint: e.chamber,
        chamber,
        truePoint: e.truePoint,
        key: e.key,
        reached: reached,
        onClick: () => {},
        totalFlares: flares,
        realm: tier.realm,
        realmProgress: tier.progress,
        exploreCost: getMineFlareCost(tier.realm, tier.progress),
        showPrompt:
          !reached &&
          tutorial.currentTutorial?.steps[tutorial.currentStep]?.elementId === unseenMineNode,
        playSfx,
        flareItem,
        entranceImage: config?.entranceImage,
        isExtracting: mine.extractors?.[e.key] !== undefined,
        extractor: mine.extractors?.[e.key],
      };

      data.onClick = () => {
        if (data.isExtracting) {
          setSelected(data);
          playSfx('ChangeTab');
        } else if (!reached) {
          setSelected(data);

          if (tutorial.currentTutorial?.steps[tutorial.currentStep]?.elementId === unseenMineNode) {
            dispatch(advanceTutorial(unseenMineNode));
          }

          playSfx('ChangeTab');
        }
      };

      graphNodes.push({
        id: e.key,
        data,
        position: {
          x: e.truePoint.x * tileSize - (55 * ((e.chamber.size ?? 1) - 1)) / 2,
          y: e.truePoint.y * tileSize - (55 * ((e.chamber.size ?? 1) - 1)) / 2,
        },
      });

      network[e.key] = [];
    });

    connections.forEach((e) => {
      const source = chamberInfoMap.get(e.srcKey);
      const target = chamberInfoMap.get(e.dstKey);
      edges.push({
        id: e.srcKey + '->' + e.dstKey,
        source: e.srcKey,
        target: e.dstKey,
        waypoints: e.waypoints?.map((point) => ({
          x: point.x * tileSize + 27.5,
          y: point.y * tileSize + 27.5,
        })),
        reached: Boolean(
          source &&
          target &&
          isChamberComplete(e.srcKey, source) &&
          isChamberComplete(e.dstKey, target),
        ),
      });

      network[e.srcKey].push({ key: e.dstKey });
      network[e.dstKey].push({ key: e.srcKey });
    });

    let nextVeinSignalNodes: MineCanvasNode[] = [];
    if (hasVeinFindingBell && config) {
      const visibleNodeKeys = new Set(graphNodes.map((node) => node.id));
      nextVeinSignalNodes = getMineVeinSignals(mine, config)
        .filter((signal) => !visibleNodeKeys.has(signal.key))
        .map((signal) => ({
          id: `bell-signal:${signal.key}`,
          position: { x: signal.position.x * tileSize, y: signal.position.y * tileSize },
          name: signal.kind === 'vein' ? 'Vein' : 'Goldwalker',
          kind: signal.kind,
          icon: '',
          rarity: 'mundane',
          size: 55,
          reached: false,
          unique: false,
          signal: true,
        }));
    }

    setNodes(graphNodes);
    setVeinSignalNodes(nextVeinSignalNodes);
    setEdges(edges);
    setNetwork(network);
    setGraphMineId(mineId);
  }, [
    discoveredGraph,
    mineId,
    config,
    mine.reached,
    mine.tiles,
    mine.extractors,
    flares,
    hasVeinFindingBell,
    tutorial,
    gameData.flags,
  ]);

  // Only recentre when a brand-new node is unlocked, and only by panning (the
  // current zoom is preserved). Other node rebuilds (extracting, flares, etc.)
  // leave the viewport untouched.
  const lastPannedReachedRef = useRef<{ mineId: string; key: string } | undefined>(undefined);
  useEffect(() => {
    if (!canvasMap || !mine.lastReached || graphMineId !== mineId) return;
    if (
      lastPannedReachedRef.current?.mineId === mineId &&
      lastPannedReachedRef.current.key === mine.lastReached
    )
      return;

    const links = network[mine.lastReached];
    const found = nodes.filter(
      (node) =>
        node.data.key === mine.lastReached || links?.find((link) => link.key === node.data.key),
    );
    if (found.length === 0) return;

    const cx = found.reduce((sum, n) => sum + n.position.x, 0) / found.length + tileSize / 2;
    const cy = found.reduce((sum, n) => sum + n.position.y, 0) / found.length + tileSize / 2;
    const zoom = canvasMap.getViewport().zoom;

    const reached = mine.lastReached;
    const timer = setTimeout(() => {
      lastPannedReachedRef.current = { mineId, key: reached };
      canvasMap.setCenter(cx, cy, { zoom, duration: 500 });
    }, 100);
    return () => clearTimeout(timer);
  }, [canvasMap, nodes, network, mine.lastReached, graphMineId, mineId]);

  const createChamberEventSteps = (chamber: MineChamber): EventStep[] => {
    switch (chamber.kind) {
      case 'ore':
        const weightedOres: string[] = [];
        chamber.ores.forEach((ore) => {
          const weight = rarities.length - rarities.indexOf(ore.rarity);
          for (let i = 0; i < weight; i++) {
            weightedOres.push(ore.item);
          }
        });

        const quantityMultiplier =
          chamber.realmProgress === 'Late' ? 2 : chamber.realmProgress === 'Middle' ? 1.5 : 1;
        const chosenOres: ItemDesc[] = [];
        for (let i = 0; i < Math.floor(chamber.quantity * quantityMultiplier); i++) {
          const item = weightedOres[randomInt(0, weightedOres.length - 1)];
          const existing = chosenOres.find((e) => e.name === item);
          if (existing) {
            existing.stacks! += 1;
          } else {
            chosenOres.push({ name: item, stacks: 1 });
          }
        }

        chosenOres.sort((a, b) => getItemCost(getFullItem(a)) - getItemCost(getFullItem(b)));

        return [
          {
            kind: 'text',
            text: t(
              "Eventually, the corridor opens out to a small cavern, glittering veins of ore twisting along its shadowed walls. There's no sign of any threats, but you know that will not last. With a sense of urgency, you set about harvesting what you can from the walls.",
            ),
          },
          {
            kind: 'addMultipleItem',
            items: chosenOres.map((e) => ({
              item: e,
              amount: '' + e.stacks,
            })),
          },
          {
            kind: 'text',
            text: t('When the last vein is finally depleted, you leave the cavern behind.'),
          },
        ];
      case 'spiritStone':
        return [
          {
            kind: 'text',
            text: t(
              "Eventually, the corridor opens out to a small cavern, glittering veins of raw Spirit Stones twisting along its shadowed walls. There's no sign of any threats, but you know that will not last. With a sense of urgency, you set about harvesting what you can from the walls.",
            ),
          },
          {
            kind: 'money',
            amount: chamber.amount,
          },
          {
            kind: 'text',
            text: t('When the last vein is finally depleted, you leave the cavern behind.'),
          },
        ];
      case 'event':
        return chamber.event;
      case 'random':
        const weightedItems: ItemDesc[] = [];
        chamber.items.forEach((item) => {
          const weight = rarities.length - rarities.indexOf(item.rarity);
          for (let i = 0; i < weight; i++) {
            weightedItems.push(item.item);
          }
        });

        const chosenItems: ItemDesc[] = [];
        for (let i = 0; i < chamber.quantity; i++) {
          const item = weightedItems[randomInt(0, weightedItems.length - 1)];
          const existing = chosenItems.find((e) => e.name === item.name);
          if (existing) {
            existing.stacks = (existing.stacks ?? 1) + (item.stacks ?? 1);
          } else {
            chosenItems.push({ ...item, stacks: item.stacks ?? 1 });
          }
        }

        chosenItems.sort((a, b) => getItemCost(getFullItem(a)) - getItemCost(getFullItem(b)));

        return [
          {
            kind: 'text',
            text: chamber.intro,
          },
          {
            kind: 'addMultipleItem',
            items: chosenItems.map((e) => ({
              item: e,
              amount: '' + e.stacks,
            })),
          },
          {
            kind: 'text',
            text: chamber.outro,
          },
        ];
      case 'vein':
        // Vein chambers build their own steps in createChamberEvent so they can
        // include the realm; nothing extra is added here.
        return [];
      case 'locked':
        return [];
    }
  };

  const createChamberEvent = (
    chamber: MineChamber,
    realm: Realm,
    realmProgress: RealmProgress,
    dist: number,
    isVault: boolean,
  ): GameEvent => {
    const monsterPool: EnemyEntity[] = isVault ? [] : (config?.pathingMonsters[realm] ?? []);

    const rng = new Prando();

    const enemies: EnemyEntity[] = [];
    if (monsterPool.length > 0) {
      for (let i = 0; i < dist; i++) {
        const enemy = {
          ...monsterPool[rng.nextInt(0, monsterPool.length - 1)],
        };
        enemy.realmProgress = realmProgress;
        enemies.push(enemy);
      }
    }

    const combatStep: EventStep | undefined =
      enemies.length > 0
        ? {
            kind: 'combat',
            enemies: enemies,
            victory: [
              {
                kind: 'text',
                text: t(
                  config?.combatVictoryText ??
                    'The last of the creatures dissipates before you, leaving you free to complete your exploration.',
                ),
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: t(
                  config?.combatDefeatText ??
                    'The creatures prove too much for you, and you are forced to flee back the way you came.',
                ),
              },
              {
                kind: 'exit',
              },
            ],
          }
        : undefined;

    const steps: EventStep[] = [
      {
        kind: 'location',
        location: config?.locationName ?? locationData.current,
      },
    ];
    if (!isVault && config?.combatIntroText) {
      steps.push({ kind: 'text', text: t(config.combatIntroText) });
    }
    if (combatStep) {
      steps.push(combatStep);
    }
    if (chamber.kind === 'vein') {
      // The vein offers the choice to install an extractor. The chamber is only
      // marked complete (reached) if the player installs one, handled inside the
      // oreExtractor step, so refusing leaves it available to try again.
      steps.push({ kind: 'oreExtractor', ore: chamber.ore, realm });
    } else {
      steps.push(...createChamberEventSteps(chamber));
      steps.push({
        kind: 'flag',
        flag: 'complete',
        value: '1',
        global: false,
      });
    }

    const event: GameEvent = {
      location: locationData.current,
      steps,
    };

    return event;
  };

  const doEmbark = (selected: ChamberNodeProps, actualDist: number, bypass: boolean) => {
    if (!config || (bypass && selected.chamberPoint.chamber.vaultId)) return;
    if (!meetsMineEntryRequirement(selected, mine, gameData.flags)) return;

    const flareCost = selected.exploreCost * (bypass ? 3 : 1);
    if (flares < flareCost) return;

    // Bail before anything is spent if an event is already running, otherwise
    // the flares and days are consumed while the chamber event is dropped.
    if (!bypass && activeGameEvent) {
      return;
    }

    const mineDepth = getMineDepth(selected.realm, selected.realmProgress);
    const depthFlag = config.depthFlag;
    if ((gameData.flags[depthFlag] ?? 0) < mineDepth) {
      dispatch(setFlag({ flag: depthFlag, value: mineDepth }));
      analytics.addProgressionEvent(
        [depthFlag, player.player.realm, player.player.realmProgress],
        player.player.socialStats.age + calendar.month / 12,
        playtime,
      );
    }

    playSfx('Dig');

    dispatch(
      removeItem({
        name: flareItem.name,
        stacks: bypass ? selected.exploreCost * 3 : selected.exploreCost,
      }),
    );
    setSelected(undefined);

    dispatch(recordFlaresSpent(bypass ? selected.exploreCost * 3 : selected.exploreCost));

    dispatch(advanceDays(actualDist));

    if (bypass) {
      dispatch(
        markReached({
          mineId: config.id,
          key: selected.key,
          hasVeinFindingBell,
        }),
      );
    } else {
      const event = createChamberEvent(
        selected.chamber!,
        selected.chamberPoint.chamber.realm,
        selected.chamberPoint.chamber.realmProgress,
        actualDist,
        Boolean(selected.chamberPoint.chamber.vaultId),
      );
      const sicknessStacks = config.sicknessStacks
        ? config.sicknessStacks(
            selected.chamberPoint.chamber.realm,
            selected.chamberPoint.chamber.realmProgress,
          )
        : 0;
      const sickness =
        sicknessStacks > 0 && config.sicknessBuff
          ? [{ ...config.sicknessBuff, stacks: sicknessStacks }]
          : undefined;

      if (sickness) {
        const sicknessFlag = config.sicknessFlag;
        if (
          sicknessFlag &&
          (!gameData.flags[sicknessFlag] || (gameData.flags[sicknessFlag] ?? 0) < sicknessStacks)
        ) {
          dispatch(setFlag({ flag: sicknessFlag, value: sicknessStacks }));
        }
      }

      dispatch(
        startEvent({
          player: player.player,
          gameEvent: event,
          quest: undefined,
          chamber: selected.key,
          eventBuffs: sickness,
        }),
      );
    }
  };

  const getChamberTravelDays = (selected: ChamberNodeProps) => {
    // Corridor length between two chambers, measured in grid tiles.
    const chebyshev = (a: Point, b: Point) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

    const nodeDataByKey = new Map(
      nodes.map((n): [string, ChamberNodeProps] => [n.data.key, n.data]),
    );

    // Shortest path through the visible network from the selected chamber to the
    // nearest completed chamber, weighted by corridor length. For a directly
    // reachable chamber this is just the corridor to an adjacent completed room.
    // For a chamber revealed past an ore vein, the only completed rooms sit
    // behind the vein, so the path threads back through it: the total covers
    // selected -> vein -> nearest completed chamber.
    const shortestGraphDist = (): number => {
      const dist = new Map<string, number>([[selected.key, 0]]);
      const visited = new Set<string>();

      for (;;) {
        let currentKey: string | undefined;
        let currentDist = Infinity;
        for (const [key, d] of dist) {
          if (!visited.has(key) && d < currentDist) {
            currentDist = d;
            currentKey = key;
          }
        }
        if (currentKey === undefined) break;
        visited.add(currentKey);

        const currentData = nodeDataByKey.get(currentKey);
        if (!currentData) continue;

        if (
          currentKey !== selected.key &&
          isChamberComplete(currentKey, currentData.chamberPoint.chamber)
        ) {
          return currentDist;
        }

        for (const link of network[currentKey] ?? []) {
          const neighborData = nodeDataByKey.get(link.key);
          if (!neighborData) continue;
          const next = currentDist + chebyshev(currentData.truePoint, neighborData.truePoint);
          if (next < (dist.get(link.key) ?? Infinity)) {
            dist.set(link.key, next);
          }
        }
      }

      return Infinity;
    };

    const shortestDist = shortestGraphDist();
    return Number.isFinite(shortestDist) ? Math.ceil(shortestDist / 2) : undefined;
  };

  const createSelectedChamberDialog = () => {
    if (!selected || selected.chamberPoint.chamber.name === 'locked' || !selected.chamber) {
      return null;
    }

    const installed = mine.extractors?.[selected.key];
    if (installed) {
      return (
        <OreExtractorPickerDialog
          ore={installed.ore}
          realm={selected.chamberPoint.chamber.realm}
          installed={installed}
          onClose={() => setSelected(undefined)}
          onInstall={(item) => {
            const held = inventory.items.find(
              (entry) => entry.name === item.name && entry.stacks > 0,
            );
            if (!held) return;
            dispatch(removeItem({ ...held, stacks: 1 }));
            const stored = Math.floor(installed.accumulated);
            if (stored > 0) dispatch(addItemBatch([{ name: installed.ore, stacks: stored }]));
            dispatch(
              markChamberExtracting({
                mineId,
                key: selected.key,
                ore: installed.ore,
                ratePerMonth: item.extractionSpeed,
                extractorName: item.name,
              }),
            );
            playSfx('Dig');
            setSelected(undefined);
          }}
        />
      );
    }

    const entryRequirement = selected.chamber.entryRequirement;
    const entryBlocked = !meetsMineEntryRequirement(selected, mine, gameData.flags);

    const eligibleExtractors = new Map<string, number>();
    if (selected.chamber.kind === 'vein') {
      inventory.items.forEach((item) => {
        const extractor = getFullItem(item);
        if (
          extractor.kind === 'ore_extractor' &&
          realms.findIndex((realm) => realm === extractor.realm) >= realms.indexOf(selected.realm)
        ) {
          eligibleExtractors.set(
            extractor.name,
            (eligibleExtractors.get(extractor.name) ?? 0) + item.stacks,
          );
        }
      });
    }
    const eligibleExtractorCount = Array.from(eligibleExtractors.values()).reduce(
      (total, count) => total + count,
      0,
    );

    const actualDist = getChamberTravelDays(selected) ?? 0;

    return (
      <GameDialog
        id={tutorialContexts.mineEmbark}
        onClose={() => setSelected(undefined)}
        width="sm"
        height="55vh"
        showBackdrop
        aria-label={t('Selected Chamber Details')}
        aria-live="assertive"
        title={t('Embark')}
      >
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
          }}
        >
          <Typography
            sx={{
              textAlign: 'center',
              fontSize: '200%',
              fontWeight: 600,
              mt: 2,
              whiteSpace: 'nowrap',
            }}
          >
            {t(selected.chamber.displayName ?? selected.chamber.name)}
          </Typography>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              flexGrow: 1,
              flexBasis: 0,
              mt: '-10px',
              overflowY: 'auto',
            }}
          >
            <Typography
              sx={{
                textAlign: 'center',
                fontSize: '90%',
                opacity: 0.8,
              }}
            >
              {t(
                `${realmToName[selected.realm]} (${realmToTier[selected.realm]}) ${selected.realmProgress}`,
              )}
            </Typography>
            <TutorialWrapper elementId={mineNodeDescription}>
              <Typography
                sx={{
                  textAlign: 'center',
                  mt: 3,
                }}
              >
                {t(selected.chamber.description)}
              </Typography>
            </TutorialWrapper>
            {(selected.chamber.kind === 'ore' ||
              selected.chamber.kind === 'random' ||
              selected.chamber.kind === 'vein' ||
              selected.chamber.kind === 'event') &&
              (() => {
                const chamber = selected.chamber;
                let possibleItems: Item[] = [];
                if (chamber.kind === 'ore') {
                  possibleItems = Array.from(new Set(chamber.ores.map((o) => o.item))).map((name) =>
                    getFullItem({ name, stacks: 1 }),
                  );
                } else if (chamber.kind === 'vein') {
                  possibleItems = [getFullItem({ name: chamber.ore, stacks: 1 })];
                } else if (chamber.kind === 'random') {
                  possibleItems = Array.from(
                    new Map(chamber.items.map((i) => [i.item.name, i.item])).values(),
                  ).map((desc) => getFullItem({ ...desc, stacks: 1 }));
                } else if (chamber.kind === 'event') {
                  possibleItems = getEventChamberRewards(chamber).map((desc) =>
                    getFullItem({ ...desc, stacks: 1 }),
                  );
                }

                const hasPinnedItem = possibleItems.some((item) =>
                  pinnedIngredientMap.has(item.name),
                );

                if (possibleItems.length === 0) return null;

                return (
                  <Box
                    sx={{
                      mt: 2,
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                      }}
                    >
                      <Divider sx={{ flexGrow: 1, alignSelf: 'center' }} />
                      <Typography
                        style={{
                          opacity: hasPinnedItem ? 1 : 0.6,
                          color: hasPinnedItem ? '#9fed3a' : undefined,
                        }}
                        sx={{
                          mx: 2,
                          fontSize: '90%',
                        }}
                      >
                        {t('Possible Rewards')}
                      </Typography>
                      <Divider sx={{ flexGrow: 1, alignSelf: 'center' }} />
                    </Box>
                    <Box
                      sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'center',
                        gap: 1,
                        mt: 1,
                      }}
                    >
                      {possibleItems.map((item) => (
                        <GameTooltip
                          key={item.name}
                          provider={() => (
                            <ItemTooltip
                              item={item}
                              equipped={undefined}
                              entity={getPlayerCombatEntity()}
                              craftingEntity={getPlayerCraftingEntity()}
                              player={player.player}
                            />
                          )}
                        >
                          <Box
                            sx={{
                              position: 'relative',
                            }}
                          >
                            <ItemComponent
                              item={item}
                              equipped={false}
                              size="36px"
                              borderThickness="2px"
                            />
                            <PinnedIngredientBadge
                              itemName={item.name}
                              pinnedIngredientMap={pinnedIngredientMap}
                              inventoryItems={inventory.items}
                              inventoryStorage={inventory.storage ?? []}
                            />
                          </Box>
                        </GameTooltip>
                      ))}
                    </Box>
                  </Box>
                );
              })()}
            {selected.chamber.kind === 'vein' && (
              <Box
                sx={{
                  mt: 2,
                  textAlign: 'center',
                }}
              >
                <Typography sx={{ fontWeight: 600 }}>
                  {t('Requires a Tier {tier} or higher ore extractor', {
                    tier: realmToTier[selected.realm],
                  })}
                </Typography>
                <Typography
                  role="status"
                  sx={{
                    mt: 0.5,
                    color: eligibleExtractorCount > 0 ? 'success.main' : 'warning.main',
                  }}
                >
                  {eligibleExtractorCount > 0
                    ? t('Eligible extractors held: {extractors}', {
                        extractors: Array.from(eligibleExtractors.entries())
                          .map(([name, count]) => `${t(name)} (${count})`)
                          .join(', '),
                      })
                    : t('No qualifying ore extractor held.')}
                </Typography>
              </Box>
            )}
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            <>
              <Box
                sx={{
                  display: 'flex',
                }}
              >
                <Divider sx={{ mt: 3, flexGrow: 1, alignSelf: 'center' }} />
                <Typography
                  sx={{
                    mx: 2,
                  }}
                >
                  {t('Cost')}
                </Typography>
                <Divider sx={{ mt: 3, flexGrow: 1, alignSelf: 'center' }} />
              </Box>

              <TutorialWrapper elementId={mineNodeDistance}>
                <Typography
                  sx={{
                    alignSelf: 'center',
                    mt: 1,
                  }}
                >
                  {t('{distance} {days}', {
                    distance: actualDist,
                    days: actualDist > 1 ? t('days') : t('day'),
                  })}
                </Typography>
              </TutorialWrapper>
              <TutorialWrapper elementId={mineNodeCost}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    mt: 0.5,
                  }}
                >
                  <Typography
                    sx={{
                      alignSelf: 'center',
                    }}
                  >
                    {selected.exploreCost}
                  </Typography>
                  <Box
                    sx={{
                      mx: 0.5,
                    }}
                  >
                    <ItemComponent
                      item={flareItem}
                      equipped={false}
                      size="30px"
                      borderThickness="3px"
                    />
                  </Box>
                  <Typography
                    sx={{
                      alignSelf: 'center',
                    }}
                  >
                    {t('{itemName} ({count} held)', {
                      itemName: flareItem.name,
                      count: flares,
                    })}
                  </Typography>
                </Box>
              </TutorialWrapper>
            </>
          </Box>
          <Box
            sx={{
              display: 'flex',
              mt: 3,
              gap: 2,
              flexWrap: entryBlocked ? 'wrap' : undefined,
            }}
          >
            {entryBlocked && entryRequirement && (
              <Box
                role="status"
                sx={{
                  flexBasis: '100%',
                  pl: 1.5,
                  py: 0.5,
                  borderLeft: '2px solid #dba553',
                  color: '#ffe2a8',
                }}
              >
                <Typography>{t(entryRequirement.description)}</Typography>
              </Box>
            )}
            {/* Keep the numbered shortcut contextual while Confirm stays remappable. */}
            <TutorialWrapper elementId={mineNodeEmbarkButton}>
              <GameButton
                keybinding={['dialog.1', 'Enter']}
                disabled={
                  entryBlocked ||
                  selected.totalFlares < selected.exploreCost ||
                  (!tutorial.currentTutorial &&
                    (player.player.injured || player.player.stances.length === 0))
                }
                sx={{ flexGrow: 1 }}
                onClick={() => {
                  doEmbark(selected, actualDist, false);
                }}
              >
                {t('Embark ({status})', {
                  status: entryBlocked
                    ? t('Missing requirement')
                    : selected.totalFlares < selected.exploreCost
                      ? t('Not enough flares')
                      : !tutorial.currentTutorial && player.player.injured
                        ? t('Injured')
                        : !tutorial.currentTutorial && player.player.stances.length === 0
                          ? t('No Stances')
                          : t('{count} [[{count} | 1 : day | days]]', {
                              count: actualDist,
                            }),
                })}
              </GameButton>
            </TutorialWrapper>
            {!(
              selected.chamberPoint.chamber.vaultId ||
              selected.chamber.isUnique ||
              selected.chamber.completeFlag ||
              selected.chamber.kind === 'vein'
            ) && (
              <GameButton
                keybinding="2"
                keyContext="dialog"
                disabled={entryBlocked || flares < selected.exploreCost * 3}
                sx={{ flexGrow: 1 }}
                onClick={() => {
                  doEmbark(selected, actualDist * 3, true);
                }}
              >
                {t('Bypass (x3 cost)')}
              </GameButton>
            )}
          </Box>
        </Box>
      </GameDialog>
    );
  };

  const flowChambers = nodes
    .map((node) => node.data)
    .filter((node) => !node.reached && node.chamber && node.chamberPoint.chamber.name !== 'locked');
  const mineFlow = () =>
    defineGameFlow(
      z
        .object({
          chamber: z.string().min(1),
          bypass: z.boolean().default(false),
          maxDays: z.number().int().min(0),
          maxFlares: z.number().int().min(0),
        })
        .strict(),
      {
        name: 'mine_expedition',
        description:
          'Choose a revealed chamber and embark directly, or bypass an eligible chamber at triple cost. Read route days, flare cost and requirements first. Hidden chambers are not exposed.',
        priority: 1,
        state: { flares, injured: player.player.injured, stances: player.player.stances.length },
        options: flowChambers.map((node) => ({
          id: node.key,
          name: node.chamber ? t(node.chamber.displayName ?? node.chamber.name) : undefined,
          kind: node.chamber?.kind,
          realm: node.realm,
          progress: node.realmProgress,
          days: getChamberTravelDays(node),
          flares: node.exploreCost,
          requirement: node.chamber?.entryRequirement
            ? t(node.chamber.entryRequirement.description)
            : undefined,
          requirementMet: meetsMineEntryRequirement(node, mine, gameData.flags),
          canBypass: !(
            node.chamberPoint.chamber.vaultId ||
            node.chamber?.isUnique ||
            node.chamber?.completeFlag ||
            node.chamber?.kind === 'vein'
          ),
        })),
        plan: (input) => {
          if (!config || activeGameEvent) throw new Error('Finish the current event first.');
          const node = flowChambers.find((entry) => entry.key === input.chamber);
          if (!node?.chamber) throw new Error('Chamber unavailable.');
          if (
            node.chamber.entryRequirement &&
            !meetsMineEntryRequirement(node, mine, gameData.flags)
          )
            throw new Error(t(node.chamber.entryRequirement.description));
          if (
            input.bypass &&
            (node.chamberPoint.chamber.vaultId ||
              node.chamber.isUnique ||
              node.chamber.completeFlag ||
              node.chamber.kind === 'vein')
          )
            throw new Error('This chamber cannot be bypassed.');
          if (
            !input.bypass &&
            !tutorial.currentTutorial &&
            (player.player.injured || !player.player.stances.length)
          )
            throw new Error('Recover from injury and configure a combat stance first.');
          const routeDays = getChamberTravelDays(node);
          if (routeDays === undefined) throw new Error('No reachable route.');
          const multiplier = input.bypass ? 3 : 1;
          const days = routeDays * multiplier;
          const cost = node.exploreCost * multiplier;
          if (cost > flares || cost > input.maxFlares || days > input.maxDays)
            throw new Error(`Requires ${cost} flares and ${days} days.`);
          return {
            summary: { chamber: input.chamber, days, flares: cost, bypass: input.bypass },
            commit: () => doEmbark(node, days, input.bypass),
          };
        },
      },
    );

  if (vfxContext.accessibilityMode) {
    return (
      <Box
        role="region"
        aria-label={t('Mine Exploration Screen')}
        sx={{
          position: 'relative',
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <BackgroundImage image={location.image} screenEffect={location.screenEffect} />
        <GameDialog
          id={tutorialContexts.accessibleMine}
          onClose={() => dispatch(navigate('location'))}
          removePad
          allowKeybinding
          closeSfx="BuildingLeave"
          aria-label={t('Mine Exploration Interface')}
        >
          <GameFlowBinding flow={mineFlow} />
          <AccessibleMineView>
            {nodes
              .filter(({ data }) => data.isExtracting)
              .map(({ id, data }) => (
                <GameButton key={id} onClick={data.onClick}>
                  {t('Replace extractor at {chamber} ({x}, {y})', {
                    chamber: t(data.chamber?.displayName ?? data.chamberPoint.chamber.name),
                    x: data.truePoint.x,
                    y: data.truePoint.y,
                  })}
                </GameButton>
              ))}
          </AccessibleMineView>
        </GameDialog>
        {createSelectedChamberDialog()}
        <Box
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            pointerEvents: 'none',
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
            <PlayerComponent />
          </Box>
        </Box>
        {month.monthEnd && <MonthEndDialog />}
      </Box>
    );
  }

  return (
    <Box
      role="region"
      aria-label={t('Mine Exploration Screen')}
      sx={{
        position: 'relative',
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <BackgroundImage image={location.image} screenEffect={location.screenEffect} />
      <GameDialog
        id={tutorialContexts.mine}
        viewportSized
        onClose={() => dispatch(navigate('location'))}
        removePad
        allowKeybinding
        closeSfx="BuildingLeave"
        aria-label={t('Mine Exploration Interface')}
        title={t(config?.chartTitle ?? 'Mine Chart')}
      >
        <GameFlowBinding flow={mineFlow} />
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box
            ref={divRef}
            data-controller-region="mine-map"
            data-controller-layout="spatial"
            sx={{
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
              background: 'rgba(0,0,0,0.9)',
              position: 'relative',
              minHeight: 0,
            }}
          >
            <MineCanvas
              key={mineId}
              mineId={mineId}
              nodes={renderedNodes}
              uniqueSignals={uniqueSignals}
              edges={edges}
              vaults={visibleVaults}
              strata={config?.depthStrata ?? []}
              defaultViewport={mineViewport}
              quality={vfxContext.quality}
              controllerActive={controllerActive}
              paused={Boolean(selected || activeGameEvent || month.monthEnd)}
              onReady={setCanvasMap}
              onViewportChange={(viewport) => {
                if (mineId) dispatch(updateMineViewport({ mineId, viewport }));
              }}
              renderNode={renderChamber}
              onNodeActivate={activateChamber}
            />
            <GameTooltip
              provider={() => (
                <ItemTooltip
                  item={flareItem}
                  equipped={undefined}
                  entity={undefined}
                  craftingEntity={undefined}
                  player={undefined}
                />
              )}
            >
              <TutorialWrapper elementId={flareIndicator}>
                <Box
                  role="status"
                  aria-label={t('Flare Count')}
                  data-mine-occluder
                  sx={{
                    position: 'absolute',
                    top: '70px',
                    right: '10px',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <ItemComponent
                    item={flareItem}
                    equipped={false}
                    size="40px"
                    borderThickness="3px"
                  />
                  <Typography
                    sx={{
                      color: 'white',
                      textAlign: 'center',
                      fontSize: '150%',
                      fontWeight: 600,

                      textShadow:
                        '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                    }}
                  >
                    {formatNumber(flares)}
                  </Typography>
                </Box>
              </TutorialWrapper>
            </GameTooltip>
            <MineExtractorPanel
              summary={extractorSummary}
              pendingTotal={pendingExtractTotal}
              onExtract={handleExtract}
            />
          </Box>
        </Box>
      </GameDialog>
      {createSelectedChamberDialog()}
      <Box
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          pointerEvents: 'none',
        }}
      >
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
        <Box
          ref={playerComponentRef}
          sx={{
            display: 'flex',
          }}
        >
          <PlayerComponent />
        </Box>
      </Box>
      <HarvestBurst
        animations={extractAnimations}
        onComplete={handleExtractAnimationComplete}
        clusterAtCenter
      />
      {month.monthEnd && <MonthEndDialog />}
    </Box>
  );
};

interface ChamberNodeProps {
  chamberPoint: MineChamberPoint;
  chamber: MineChamber | undefined;
  key: string;
  truePoint: Point;
  reached: boolean;
  totalFlares: number;
  exploreCost: number;
  realm: Realm;
  realmProgress: RealmProgress;
  onClick: () => void;
  showPrompt: boolean;
  playSfx: (sfx: SoundEffectName) => void;
  flareItem: FlareItem;
  entranceImage?: string;
  isExtracting: boolean;
  extractor?: {
    ore: string;
    ratePerMonth: number;
    accumulated: number;
    extractorName?: string;
  };
}

function ChamberNode({ data }: { data: ChamberNodeProps }) {
  const interactive = !data.reached || data.isExtracting;
  return (
    <Box
      onClick={data.onClick}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          data.onClick();
        }
      }}
      className="mine-chamber"
      tabIndex={interactive ? 0 : -1}
      role="button"
      data-controller-default={interactive ? 'true' : undefined}
      aria-label={
        interactive ? t(data.chamber?.displayName ?? data.chamberPoint.chamber.name) : undefined
      }
      aria-hidden={!interactive}
      sx={{
        position: 'relative',
        pointerEvents: 'all',
        '&:focus-visible': {
          outline: '2px solid #e3c78d',
          outlineOffset: '4px',
          borderRadius: '50%',
        },
      }}
      style={{
        cursor: interactive ? 'pointer' : undefined,
      }}
    >
      {data.showPrompt && (
        <PulsingDot
          aria-hidden="true"
          sx={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: '100%',
            height: '100%',
          }}
        />
      )}
      <GameTooltip
        provider={() => (
          <GameTooltipBox>
            <Box role="tooltip">
              <Typography
                sx={{
                  fontSize: '150%',
                  fontWeight: 600,
                }}
              >
                {t(data.chamber?.displayName ?? data.chamberPoint.chamber.name ?? '???')}
              </Typography>
              <Typography
                sx={{
                  fontSize: '90%',
                  mt: '-10px',
                  opacity: 0.8,
                }}
              >
                {t(`${realmToName[data.realm]} (${realmToTier[data.realm]}) ${data.realmProgress}`)}
              </Typography>
              {data.extractor ? (
                <ExtractorDetails
                  extractor={data.extractor}
                  description={data.chamber?.description}
                />
              ) : data.reached ? (
                <Typography>{t('Completed')}</Typography>
              ) : (
                <>
                  <Typography
                    sx={{
                      mt: 0.5,
                    }}
                  >
                    {data.chamber?.description
                      ? t(data.chamber?.description)
                      : t('Chamber unavailable in this game version')}
                  </Typography>
                  <Box sx={{ py: 1.5 }}>
                    <Divider sx={{ mx: 1 }} />
                  </Box>
                  <Box
                    sx={{
                      display: 'flex',
                    }}
                  >
                    <Typography
                      sx={{
                        alignSelf: 'center',
                      }}
                    >
                      {t('Cost: {cost}', { cost: data.exploreCost })}
                    </Typography>
                    <Box
                      sx={{
                        mx: 0.5,
                      }}
                    >
                      <ItemComponent
                        item={data.flareItem}
                        equipped={false}
                        size="30px"
                        borderThickness="3px"
                      />
                    </Box>
                    <Typography
                      sx={{
                        alignSelf: 'center',
                      }}
                    >
                      {t('{itemName} ({count} held)', {
                        itemName: data.flareItem.name,
                        count: data.totalFlares,
                      })}
                    </Typography>
                  </Box>
                </>
              )}
            </Box>
          </GameTooltipBox>
        )}
      >
        <Box
          sx={{
            width: 55 * (data.chamberPoint.size ?? 1),
            height: 55 * (data.chamberPoint.size ?? 1),
            borderRadius: '50%',
            position: 'relative',
            background: 'transparent',
          }}
          onMouseEnter={() => data.playSfx('Hover')}
          aria-hidden="true"
        >
          {data.extractor && (
            <Box
              component="img"
              src={
                data.extractor.extractorName
                  ? getFullItem({ name: data.extractor.extractorName }).icon
                  : getFullItem({ name: data.extractor.ore }).icon
              }
              aria-hidden="true"
              sx={{
                position: 'absolute',
                bottom: '-4px',
                right: '-4px',
                width: '28px',
                height: '28px',
                objectFit: 'contain',
                borderRadius: '50%',
                background: 'rgba(0,0,0,0.85)',
                border: '2px solid gold',
              }}
            />
          )}
        </Box>
      </GameTooltip>
    </Box>
  );
}

function ExtractorDetails({
  extractor,
  description,
}: {
  extractor: NonNullable<ChamberNodeProps['extractor']>;
  description?: MineChamber['description'];
}) {
  const item = extractor.extractorName ? getFullItem({ name: extractor.extractorName }) : undefined;
  const ore = getFullItem({ name: extractor.ore });
  const capacity = extractor.ratePerMonth * EXTRACTOR_STORAGE_MONTHS;
  return (
    <>
      {description && <Typography sx={{ mt: 0.5 }}>{t(description)}</Typography>}
      <Box sx={{ py: 1.5 }}>
        <Divider />
      </Box>
      <Typography sx={{ fontSize: '130%', fontWeight: 600 }}>
        {item ? t(item.displayName ?? item.name) : t('Ore Extractor', undefined, 'itemKind')}
      </Typography>
      <Typography>
        {t('Mines {rate} {ore} per month', {
          rate: extractor.ratePerMonth,
          ore: t(ore.displayName ?? ore.name),
        })}
      </Typography>
      <Typography sx={{ opacity: 0.85 }}>
        {t('Stored {stored}/{capacity}', {
          stored: Math.floor(extractor.accumulated),
          capacity: Math.floor(capacity),
        })}
      </Typography>
      {extractor.accumulated >= capacity && (
        <Typography sx={{ color: 'warning.main' }}>{t('Storage full, return to drain')}</Typography>
      )}
    </>
  );
}
