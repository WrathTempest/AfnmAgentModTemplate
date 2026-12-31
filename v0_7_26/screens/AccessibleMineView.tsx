import React, { useMemo } from 'react';
import { Box, Typography, List, ListItem, Button } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../store';
import { advanceDays } from '../store/slices/calendarSlice';
import { removeItem } from '../store/slices/inventorySlice';
import { recordFlaresSpent } from '../store/slices/monthSlice';
import { startEvent } from '../store/slices/event/eventSlice';
import { setFlag } from '../store/slices/gameDataSlice';
import { usePlaySfx } from '../components/audio/usePlaySfx';
import ItemComponent from '../components/game/ItemComponent';
import { flare } from '../data/items/flares/flares';
import {
  MineChamber,
  MineChamberPoint,
  MineTile,
  Point,
  directionPoint,
  directionOpposite,
} from '../types/mine';
import { getMineChamber, getMineStratumAt } from '../types/mineConfig';
import { getActiveMineConfig } from '../util/getActiveMineConfig';
import type { PerMineState } from '../types/reduxState';
import { realmToName, realmToTier, realms, Realm, RealmProgress } from '../types/realm';
import { getMineFlareCost } from '../util/getMineFlareCost';
import { getMineDepth } from '../util/getMineDepth';
import { EnemyEntity } from '../types/entity';
import { GameEvent, EventStep } from '../types/event';
import { rarities } from '../types/rarity';
import { ItemDesc } from '../types/item';
import { getFullItem } from '../util/getFullItem';
import { getItemCost } from '../util/getItemCost';
import { randomInt } from '../util/randomInt';
import Prando from 'prando';
import { useAnalytics } from '../components/hooks/analytics/AnalyticsContext';
import { t } from '../util/translation';
import { meetsMineEntryRequirement } from '../util/meetsMineEntryRequirement';

type NetworkLink = { key: string };
type MineNetwork = {
  [key: string]: NetworkLink[];
};

interface ChamberNameGroup {
  name: string;
  chambers: ChamberInfo[];
}

interface ChamberRealmGroup {
  realm: Realm;
  chamberGroups: ChamberNameGroup[];
}

const groupChambersByName = (
  chambers: ChamberInfo[],
  availableChamberKeys: Set<string>,
): ChamberNameGroup[] => {
  const nameGroups = new Map<string, ChamberInfo[]>();

  chambers.forEach((chamber) => {
    const name = t(chamber.chamber?.displayName ?? chamber.chamber?.name ?? 'Unknown Chamber');
    const namedChambers = nameGroups.get(name) ?? [];
    namedChambers.push(chamber);
    nameGroups.set(name, namedChambers);
  });

  return Array.from(nameGroups.entries())
    .map(([name, namedChambers]) => ({
      name,
      chambers: namedChambers.sort(
        (a, b) => a.truePoint.y - b.truePoint.y || a.truePoint.x - b.truePoint.x,
      ),
    }))
    .sort((a, b) => {
      const availableA = a.chambers.filter((chamber) => availableChamberKeys.has(chamber.key));
      const availableB = b.chambers.filter((chamber) => availableChamberKeys.has(chamber.key));
      const deepestA = availableA[availableA.length - 1] ?? a.chambers[a.chambers.length - 1];
      const deepestB = availableB[availableB.length - 1] ?? b.chambers[b.chambers.length - 1];
      return deepestA.truePoint.y - deepestB.truePoint.y || a.name.localeCompare(b.name);
    });
};

const groupChambersByRealm = (
  chambers: ChamberInfo[],
  availableChamberKeys: Set<string>,
): ChamberRealmGroup[] => {
  const realmGroups = new Map<Realm, ChamberInfo[]>();

  chambers.forEach((chamber) => {
    const realmChambers = realmGroups.get(chamber.realm) ?? [];
    realmChambers.push(chamber);
    realmGroups.set(chamber.realm, realmChambers);
  });

  return Array.from(realmGroups.entries())
    .sort(([realmA], [realmB]) => realms.indexOf(realmA) - realms.indexOf(realmB))
    .map(([realm, realmChambers]) => ({
      realm,
      chamberGroups: groupChambersByName(realmChambers, availableChamberKeys),
    }));
};

interface ChamberInfo {
  chamberPoint: MineChamberPoint;
  chamber: MineChamber | undefined;
  key: string;
  truePoint: Point;
  reached: boolean;
  /**
   * Whether the chamber is reachable on the map. Vein-revealed chambers are
   * visible because an ore vein upstream exposed them, but they cannot be
   * embarked on until the vein is cleared.
   */
  isVisible?: boolean;
  realm: Realm;
  realmProgress: RealmProgress;
  exploreCost: number;
  distance?: number;
}

export const AccessibleMineView: React.FC<React.PropsWithChildren> = ({ children }) => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const analytics = useAnalytics();

  const locationData = useSelector((state: RootState) => state.location);
  const config = getActiveMineConfig(locationData.current);
  const mineId = config?.id ?? '';
  const flareItem = config?.flareItem ?? flare;
  const emptyMineState: PerMineState = {
    tiles: {},
    reached: [],
    lastReached: undefined,
  };
  const mine = useSelector(
    (state: RootState): PerMineState => state.mine.mines[mineId] ?? emptyMineState,
  );
  const player = useSelector((state: RootState) => state.player);
  const inventory = useSelector((state: RootState) => state.inventory);
  const gameData = useSelector((state: RootState) => state.gameData);
  const calendar = useSelector((state: RootState) => state.calendar);
  const playtime = useSelector((state: RootState) => state.newGame.playtime);
  const activeGameEvent = useSelector((state: RootState) => state.gameEvent.gameEvent);

  const flares = inventory.items
    .filter((e) => e.name === flareItem.name)
    .reduce((total, item) => total + item.stacks, 0);

  const { chambers, network } = useMemo(() => {
    const allChambers: Map<string, ChamberInfo> = new Map();
    const mineNetwork: MineNetwork = {};

    // Build the chamber map and connections
    Object.values(mine.tiles).forEach((tile: MineTile) => {
      tile.chambers.forEach((chamber) => {
        const key = tile.x + ',' + tile.y + ' ' + chamber.x + ',' + chamber.y;
        const truePoint = { x: tile.x * 9 + chamber.x, y: tile.y * 9 + chamber.y };
        const tier = (config && getMineStratumAt(config, truePoint.y)) ?? {
          realm: chamber.chamber.realm,
          progress: chamber.chamber.realmProgress,
        };

        const definition = config && getMineChamber(config, chamber.chamber);

        const chamberInfo: ChamberInfo = {
          chamberPoint: chamber,
          chamber: definition,
          key,
          truePoint,
          reached: mine.reached.includes(key),
          realm: tier.realm,
          realmProgress: tier.progress,
          exploreCost: getMineFlareCost(tier.realm, tier.progress),
        };

        allChambers.set(key, chamberInfo);
        mineNetwork[key] = [];
      });

      // Build connections within tile
      tile.chamberConnections.forEach((conn) => {
        const tileKey = tile.x + ',' + tile.y + ' ';
        const srcKey = tileKey + conn.src;
        const dstKey = tileKey + conn.dst;

        if (!mineNetwork[srcKey]) mineNetwork[srcKey] = [];
        if (!mineNetwork[dstKey]) mineNetwork[dstKey] = [];

        mineNetwork[srcKey].push({ key: dstKey });
        mineNetwork[dstKey].push({ key: srcKey });
      });
    });

    // Vaults occupy neighbouring tiles, so include the passages across tile boundaries.
    Object.values(mine.tiles).forEach((tile) => {
      tile.edgeConnections.forEach((connection) => {
        const offset = directionPoint[connection.direction];
        const neighbour = mine.tiles[`${tile.x + offset.x},${tile.y + offset.y}`];
        if (!neighbour) return;
        const opposite = directionOpposite[connection.direction];
        const index = tile.edges[connection.direction].findIndex(
          (edge) => connection.edge === `${edge.x},${edge.y}`,
        );
        const edge = neighbour.edges[opposite][index];
        if (!edge) return;
        const neighbourConnection = neighbour.edgeConnections.find(
          (candidate) => candidate.direction === opposite && candidate.edge === `${edge.x},${edge.y}`,
        );
        if (!neighbourConnection) return;
        const src = `${tile.x},${tile.y} ${connection.chamber}`;
        const dst = `${neighbour.x},${neighbour.y} ${neighbourConnection.chamber}`;
        if (mineNetwork[src] && mineNetwork[dst]) mineNetwork[src].push({ key: dst });
      });
    });

    // BFS visibility: a chamber is visible if reachable from a reached chamber
    // by traversing through reached nodes and vein chambers. Other chamber
    // kinds only become visible but do not expand the visibility further.
    const isVeinChamber = (info: ChamberInfo | undefined): boolean =>
      info?.chamber?.kind === 'vein';

    const visibleSet = new Set<string>(mine.reached);
    const queue: string[] = [...mine.reached];

    while (queue.length > 0) {
      const current = queue.shift()!;
      const currentInfo = allChambers.get(current);
      if (!mine.reached.includes(current) && !isVeinChamber(currentInfo)) continue;

      for (const neighbor of mineNetwork[current] ?? []) {
        if (visibleSet.has(neighbor.key)) continue;
        visibleSet.add(neighbor.key);
        queue.push(neighbor.key);
      }
    }

    // Calculate distances from reached chambers
    const reachedChambers = Array.from(allChambers.values()).filter((c) => c.reached);
    const unreachedChambers = Array.from(allChambers.values()).filter((c) => !c.reached);

    unreachedChambers.forEach((chamber) => {
      let minDistance = Infinity;

      reachedChambers.forEach((reachedChamber) => {
        const dist = Math.max(
          Math.abs(chamber.truePoint.x - reachedChamber.truePoint.x),
          Math.abs(chamber.truePoint.y - reachedChamber.truePoint.y),
        );
        minDistance = Math.min(minDistance, Math.ceil(dist / 2));
      });

      chamber.distance = minDistance;
      chamber.isVisible = visibleSet.has(chamber.key);
    });

    return {
      chambers: Array.from(allChambers.values()),
      network: mineNetwork,
    };
  }, [mine.tiles, mine.reached]);

  const directExplorableChambers = chambers
    .filter((c) => {
      if (c.reached) return false;

      // Check if any neighbor is reached - these are directly embarkable.
      const neighbors = network[c.key] || [];
      return neighbors.some((n) => mine.reached.includes(n.key));
    })
    .sort((a, b) => {
      // Sort by realm tier first, then distance
      const tierA = realms.indexOf(a.realm);
      const tierB = realms.indexOf(b.realm);
      if (tierA !== tierB) return tierA - tierB;
      return (a.distance || 0) - (b.distance || 0);
    });

  // Chambers exposed by traversing through a vein upstream but not directly
  // adjacent to a reached chamber - shown so the player knows what lies past
  // a vein, but not embarkable until the vein is cleared.
  const veinRevealedChambers = chambers
    .filter((c) => {
      if (c.reached) return false;
      if (!c.isVisible) return false;
      const neighbors = network[c.key] || [];
      if (neighbors.some((n) => mine.reached.includes(n.key))) return false;
      return true;
    })
    .sort((a, b) => {
      const tierA = realms.indexOf(a.realm);
      const tierB = realms.indexOf(b.realm);
      if (tierA !== tierB) return tierA - tierB;
      return (a.distance || 0) - (b.distance || 0);
    });

  const createChamberEventSteps = (chamber: MineChamber): EventStep[] => {
    // Same logic as in MineScreen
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
            existing.stacks = (existing.stacks || 1) + 1;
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
              amount: '' + (e.stacks || 1),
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
              amount: '' + (e.stacks || 1),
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
        const enemy = { ...monsterPool[rng.nextInt(0, monsterPool.length - 1)] };
        enemy.realmProgress = realmProgress;
        enemies.push(enemy);
      }
    }

    const steps: EventStep[] = [
      {
        kind: 'location',
        location: config?.locationName ?? locationData.current,
      },
    ];
    if (!isVault && config?.combatIntroText) {
      steps.push({ kind: 'text', text: t(config.combatIntroText) });
    }
    if (enemies.length > 0) {
      steps.push({
        kind: 'combat',
        enemies,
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
          { kind: 'exit' },
        ],
      });
    }
    if (chamber.kind === 'vein') {
      // Reaching the vein offers the choice to install an extractor; the chamber
      // is only marked complete once one is installed (handled in the step), so
      // refusing leaves it available to attempt again.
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

  const handleExplore = (chamber: ChamberInfo) => {
    if (!chamber.chamber || !chamber.distance || !config) return;
    if (!meetsMineEntryRequirement(chamber, mine, gameData.flags)) return;

    if (flares < chamber.exploreCost) return;

    // Bail before anything is spent if an event is already running, otherwise
    // the flares and days are consumed while the chamber event is dropped.
    if (activeGameEvent) {
      return;
    }

    const mineDepth = getMineDepth(chamber.realm, chamber.realmProgress);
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

    dispatch(removeItem({ name: flareItem.name, stacks: chamber.exploreCost }));
    dispatch(recordFlaresSpent(chamber.exploreCost));
    dispatch(advanceDays(chamber.distance));

    const event = createChamberEvent(
      chamber.chamber,
      chamber.chamberPoint.chamber.realm,
      chamber.chamberPoint.chamber.realmProgress,
      chamber.distance,
      Boolean(chamber.chamberPoint.chamber.vaultId),
    );
    const sicknessStacks = config.sicknessStacks
      ? config.sicknessStacks(
          chamber.chamberPoint.chamber.realm,
          chamber.chamberPoint.chamber.realmProgress,
        )
      : 0;
    const sickness =
      sicknessStacks > 0 && config.sicknessBuff
        ? [{ ...config.sicknessBuff, stacks: sicknessStacks }]
        : undefined;

    if (sickness) {
      const sicknessFlag = config.sicknessFlag;
      if (sicknessFlag && (gameData.flags[sicknessFlag] ?? 0) < sicknessStacks) {
        dispatch(setFlag({ flag: sicknessFlag, value: sicknessStacks }));
      }
    }

    dispatch(
      startEvent({
        player: player.player,
        gameEvent: event,
        quest: undefined,
        chamber: chamber.key,
        eventBuffs: sickness,
      }),
    );

  };

  const availableChamberKeys = new Set(directExplorableChambers.map((chamber) => chamber.key));
  const veinRevealedChamberKeys = new Set(veinRevealedChambers.map((chamber) => chamber.key));
  const visibleChambers = [...directExplorableChambers, ...veinRevealedChambers];
  const visibleChamberGroups = groupChambersByRealm(visibleChambers, availableChamberKeys);

  const renderChamberGroups = (groups: ChamberRealmGroup[]) =>
    groups.map((realmGroup) => (
      <Box
        key={realmGroup.realm}
        component="section"
        aria-label={`${realmToName[realmGroup.realm]} (${realmToTier[realmGroup.realm]})`}
        sx={{ mb: 2 }}
      >
        <Typography variant="h5" component="h3" gutterBottom>
          {t(`${realmToName[realmGroup.realm]} (${realmToTier[realmGroup.realm]})`)}
        </Typography>
        <List
          component="ul"
          disablePadding
          tabIndex={0}
          aria-label={t('{realm}: one entry per chamber name, ordered by deepest available instance', {
            realm: t(`${realmToName[realmGroup.realm]} (${realmToTier[realmGroup.realm]})`),
          })}
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 1,
            mb: 1.5,
            pb: 0.5,
            '&:focus-visible': { outline: '2px solid #c58b50', outlineOffset: 1 },
          }}
        >
          {realmGroup.chamberGroups.map((nameGroup) => {
            const availableChambers = nameGroup.chambers.filter((chamber) =>
              availableChamberKeys.has(chamber.key),
            );
            const beyondVeinCount = nameGroup.chambers.filter((chamber) =>
              veinRevealedChamberKeys.has(chamber.key),
            ).length;
            const deepestAvailableChamber = availableChambers[availableChambers.length - 1];
            const deepestVisibleChamber = nameGroup.chambers[nameGroup.chambers.length - 1];
            const target = deepestAvailableChamber ?? deepestVisibleChamber;
            const entryRequirement = target.chamber?.entryRequirement;
            const entryBlocked = !meetsMineEntryRequirement(target, mine, gameData.flags);
            const chamberDetails = [
              ...(availableChambers.length > 0
                ? [t('{count} available', { count: availableChambers.length })]
                : []),
              ...(beyondVeinCount > 0
                ? [t('{count} beyond vein', { count: beyondVeinCount })]
                : []),
              ...(deepestAvailableChamber
                ? [
                    t('{progress} · Y{y} · {distance}d · {cost}f', {
                      progress: t(deepestAvailableChamber.realmProgress),
                      distance: deepestAvailableChamber.distance ?? 0,
                      cost: deepestAvailableChamber.exploreCost,
                      y: deepestAvailableChamber.truePoint.y,
                    }),
                  ]
                : beyondVeinCount > 0
                  ? [
                      t('{progress} · Y{y}', {
                        progress: t(deepestVisibleChamber.realmProgress),
                        y: deepestVisibleChamber.truePoint.y,
                      }),
                    ]
                  : []),
            ].join(' · ');
            const chamberAriaLabel = deepestAvailableChamber
              ? t('{chamber}: {available} available, {blocked} beyond an ore vein. Activate to explore the deepest currently reachable instance at depth {y}; {progress}, distance {distance} days, cost {cost} flares, position ({x}, {y})', {
                      chamber: nameGroup.name,
                      available: availableChambers.length,
                      blocked: beyondVeinCount,
                      progress: t(deepestAvailableChamber.realmProgress),
                      distance: deepestAvailableChamber.distance ?? 0,
                      cost: deepestAvailableChamber.exploreCost,
                      x: deepestAvailableChamber.truePoint.x,
                      y: deepestAvailableChamber.truePoint.y,
                    })
              : t('{chamber}: 0 available, {blocked} beyond an ore vein', {
                  chamber: nameGroup.name,
                  blocked: beyondVeinCount,
                });
            const chamberContent = (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'stretch',
                  width: '100%',
                  minWidth: 0,
                  whiteSpace: 'nowrap',
                }}
              >
                <Typography
                  variant="caption"
                  noWrap
                  sx={{
                    fontWeight: 600,
                    minWidth: 0,
                    textAlign: 'left'
                  }}>
                  {nameGroup.name}
                </Typography>
                <Typography variant="caption" noWrap sx={{
                  color: "text.secondary"
                }}>
                  {chamberDetails}
                </Typography>
              </Box>
            );

            return (
              <ListItem
                key={nameGroup.name}
                component="li"
                disablePadding
                sx={{ display: 'block', flex: '0 1 220px', width: 220, maxWidth: '100%' }}
              >
                {deepestAvailableChamber ? (
                  <Button
                    fullWidth
                    variant="outlined"
                    aria-label={
                      entryBlocked && entryRequirement
                        ? `${nameGroup.name}: ${t(entryRequirement.description)}`
                        : chamberAriaLabel
                    }
                    disabled={
                      entryBlocked ||
                      flares < deepestAvailableChamber.exploreCost ||
                      player.player.injured ||
                      player.player.stances.length === 0 ||
                      Boolean(activeGameEvent)
                    }
                    onClick={() => handleExplore(deepestAvailableChamber)}
                    sx={{
                      justifyContent: 'flex-start',
                      textAlign: 'left',
                      minHeight: 44,
                      height: '100%',
                      overflow: 'hidden',
                      px: 1,
                      py: 0.5,
                    }}
                  >
                    {chamberContent}
                  </Button>
                ) : (
                  <Box
                    aria-label={chamberAriaLabel}
                    sx={{
                      border: 1,
                      borderColor: 'divider',
                      borderRadius: 1,
                      minHeight: 44,
                      overflow: 'hidden',
                      px: 1,
                      py: 0.5,
                    }}
                  >
                    {chamberContent}
                  </Box>
                )}
                {entryBlocked && entryRequirement && (
                  <Typography variant="caption" component="p">
                    {t(entryRequirement.description)}
                  </Typography>
                )}
              </ListItem>
            );
          })}
        </List>
      </Box>
    ));

  return (
    <Box
      role="region"
      aria-label={t('Mine Chart Contents')}
      tabIndex={0}
      sx={{
        padding: 2,
        height: '100%',
        minHeight: 0,
        minWidth: 0,
        flex: '1 1 0%',
        overflowY: 'auto',
        overscrollBehaviorY: 'contain',
        scrollbarWidth: 'thin',
        scrollbarColor: '#a35e2d #38271d',
        '&::-webkit-scrollbar': { width: 12 },
        '&::-webkit-scrollbar-track': { backgroundColor: '#38271d' },
        '&::-webkit-scrollbar-thumb': {
          backgroundColor: '#a35e2d',
          border: '2px solid #38271d',
          borderRadius: 6,
        },
        '&::-webkit-scrollbar-thumb:hover': { backgroundColor: '#c58b50' },
      }}
    >
      <Typography variant="h4" gutterBottom>
        {t(config?.chartTitle ?? 'Mine Chart')}
      </Typography>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          mb: 2
        }}>
        <ItemComponent item={flareItem} equipped={false} size="40px" borderThickness="3px" />
        <Typography variant="h6" sx={{
          ml: 1
        }}>
          {t('Flares: {count}', { count: flares })}
        </Typography>
      </Box>
      <Box sx={{ mt: 3 }}>
        <Typography variant="h5" gutterBottom>
          {t('Mine Chambers')}
        </Typography>
        <Typography
          variant="body2"
          sx={{
            color: "text.secondary",
            mb: 1
          }}>
          {t('Chambers are grouped by realm and name. Counts show available instances and those beyond an ore vein. Choose an available name to explore its deepest reachable instance.')}
        </Typography>
        {visibleChambers.length === 0 ? (
          <Typography>{t('No chambers are currently available')}</Typography>
        ) : (
          renderChamberGroups(visibleChamberGroups)
        )}
      </Box>
      {children}
    </Box>
  );
};
