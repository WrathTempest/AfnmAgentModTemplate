import { Avatar, Box, Divider, Typography } from '@mui/material';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import Prando from 'prando';
import { useDispatch, useSelector } from 'react-redux';
import { advanceDays } from '../../../store/slices/calendarSlice';
import { addItem, addItemBatch, addRecipe, removeItem } from '../../../store/slices/inventorySlice';
import {
  completeDelve,
  insertDelveSource,
  openRewardBatch,
} from '../../../store/slices/soulShardDelveSlice';
import { unlockMinorAspect } from '../../../store/slices/breakthroughSlice';
import {
  addTechnique,
  addCraftingTechnique,
  increasePhysicalStat,
  increaseSocialStat,
} from '../../../store/slices/playerSlice';
import type { AppDispatch, RootState } from '../../../store';
import {
  SoulShardDelveConfig,
  SoulShardDelveRunState,
  allDelveRewardsCollected,
  getDelveRewardRarity,
} from '../../../types/soulShardDelve';
import { Item } from '../../../types/item';
import { PhysicalStatistic, SocialStatistic, statToName } from '../../../types/stat';
import { Rarity, rarities } from '../../../types/rarity';
import { t } from '../../../util/translation';
import { getFullItem } from '../../../util/getFullItem';
import { getDelveSourceReplacement } from '../../../util/getDelveSourceReplacement';
import { usePlayerCombatEntities } from '../../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../../components/hooks/usePlayerCraftingEntities';
import { worldAspectMap } from '../../../data/life/worldAspects';
import { locationMap } from '../../../data/locations/locations';
import { formatEssenceRate } from '../../../util/formatEssenceRate';
import { techniqueMap } from '../../../data/techniques/techniques';
import { craftingTechniqueMap } from '../../../data/crafting/allActions';
import { PortalComponent } from '../../mysticalRegion/PortalComponent';
import { usePlaySfx } from '../../../components/audio/usePlaySfx';
import { useKeybinding } from '../../../components/hooks/keybinding/useKeybinding';
import { DelveBurst, DelveBurstEntry } from '../DelveBurst';
import { GameButton } from '../../../components/mui/GameButton';
import { GameDialog } from '../../../components/game/GameDialog';
import { GameTooltip } from '../../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../../components/tooltip/GameTooltipBox';
import { ItemTooltip } from '../../../components/tooltip/ItemTooltip';
import { TechniqueTooltip } from '../../../components/tooltip/TechniqueTooltip';
import { CraftingTechniqueTooltip } from '../../../components/tooltip/CraftingTechniqueTooltip';
import {
  defaultProgressState,
  defaultRecipeStats,
} from '../../../components/tooltip/defaultCraftingState';
import ItemComponent from '../../../components/game/ItemComponent';
import { getDelveRewardPool } from '../../../data/soulShardDelve/rewardPools/allDelveRewardPools';
import { essencePoolMap } from '../../../data/soulShardDelve/rewardPools/essencePools';
import { getRemnantGlowColour } from '../remnantGlow';
import { getDelveScatterBounds, getDelveScatterPositions } from '../delveScatterLayout';

import { unbloodiedHand } from '../../../data/items/trophies/unbloodiedHand';
import { saturatedRemnant } from '../../../data/items/trophies/saturatedRemnant';

import rewardPortal from '../../../assets/screens/mysticalRegion/rewardPortal.png';
import stepReward from '../../../assets/screens/soulShard/remnant.png';

interface Props {
  config: SoulShardDelveConfig;
  currentRun: SoulShardDelveRunState;
}

/** Items earned from a single reward pool in a run, surfaced in the results dialog
 *  as one labelled section so the player can tell which drops came from which remnant. */
interface PoolResultGroup {
  poolId: string;
  items: Item[];
}

/** Single group id used in the rewards dialog for every droppable essence (breath,
 *  devotion, elation, growth, marrow, pride, pulse, scar, sorrow). The nine life
 *  essences would otherwise render as nine separate sections, which pushes the
 *  dialog past its scroll height on runs that hit several of them; see issue #6492. */
const ESSENCE_GROUP_ID = 'essence';

function rollChestItems(
  baseRarity: Rarity,
  maxRarity: Rarity,
  poolKey: string,
  difficultyMultiplier: number,
): Array<{ name: string; stacks: number }> {
  const pool = getDelveRewardPool(poolKey);
  if (!pool) return [];

  const baseRarityIndex = rarities.indexOf(baseRarity);
  const capRarityIndex = rarities.indexOf(maxRarity);
  const withinCap = pool.items.filter(
    (item) => rarities.indexOf(item.rarity as Rarity) <= capRarityIndex,
  );
  // Prefer items at or above the base rarity; fall back to the full capped set if
  // the pool has nothing in the raised band so a remnant always yields something.
  const aboveBase = withinCap.filter(
    (item) => rarities.indexOf(item.rarity as Rarity) >= baseRarityIndex,
  );
  const eligible = aboveBase.length > 0 ? aboveBase : withinCap;
  if (eligible.length === 0) return [];

  const count = Math.max(
    1,
    Math.ceil(3 * difficultyMultiplier) + Math.floor(Math.random() * 4) - 1,
  );

  const results: Array<{ name: string; stacks: number }> = [];
  for (let i = 0; i < count; i++) {
    const weighted: typeof eligible = [];
    for (const item of eligible) {
      const weight = rarities.length - rarities.indexOf(item.rarity as Rarity);
      for (let w = 0; w < weight; w += 0.5) {
        weighted.push(item);
      }
    }
    if (weighted.length === 0) break;
    const picked = weighted[Math.floor(Math.random() * weighted.length)];
    results.push({ name: picked.name, stacks: picked.stacks });
  }
  return results;
}

export const DelveCompletionStep: React.FC<Props> = ({ config, currentRun }) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const delveKey = useSelector((state: RootState) => state.soulShardDelve.delveKey);
  const progression = useSelector(
    (state: RootState) => state.soulShardDelve.progression?.[config.key],
  );
  const player = useSelector((state: RootState) => state.player.player);
  const inventoryItems = useSelector((state: RootState) => state.inventory.items);
  const inventoryStorage = useSelector((state: RootState) => state.inventory.storage);

  const [activeBursts, setActiveBursts] = useState<DelveBurstEntry[]>([]);
  const burstIdRef = useRef(0);
  const chestRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const playerTargetRef = useRef<HTMLDivElement>(null);

  const { rewards, openedRewards, failedRun } = currentRun;

  const [opened, setOpened] = useState(false);
  const [resultGroups, setResultGroups] = useState<PoolResultGroup[]>([]);
  const [showResults, setShowResults] = useState(false);
  // Start at the leave portal when there is nothing left to open: either the run had
  // no remnants, or they were all opened on a previous mount of this step (the drops
  // were already granted then). Without this the step strands the player on an Open
  // All button that opens nothing after the screen unmounts and remounts mid-flow.
  const [showLeave, setShowLeave] = useState(allDelveRewardsCollected(rewards, openedRewards));
  const resultsTimerRef = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      if (resultsTimerRef.current !== undefined) window.clearTimeout(resultsTimerRef.current);
    },
    [],
  );

  const thresholdIndex = progression?.thresholdIndex ?? 0;
  const thresholdCount = config.thresholdEvents.length;
  const isVictory = !failedRun;
  const claimedIntensityRewards = progression?.claimedIntensityRewards ?? 0;

  // Threshold (intensity) rewards newly earned this run, mirroring the grant logic in leave().
  const earnedIntensityRewards = isVictory
    ? config.intensityRewards.filter(
        (e, i) => i >= claimedIntensityRewards && currentRun.progressQither >= e.intensity,
      )
    : [];

  const aspectRewards: string[] = [];
  const techniqueRewards: string[] = [];
  const craftingRewards: string[] = [];
  const statRewards: Array<{
    stat: PhysicalStatistic | SocialStatistic;
    amount: number;
  }> = [];
  const intensityItems: Item[] = [];
  for (const entry of earnedIntensityRewards) {
    if ('minorAspectId' in entry) {
      aspectRewards.push(entry.minorAspectId);
    } else if ('unlockTechnique' in entry) {
      techniqueRewards.push(entry.unlockTechnique);
    } else if ('unlockCraftingTechnique' in entry) {
      craftingRewards.push(entry.unlockCraftingTechnique);
    } else if ('physicalStat' in entry) {
      statRewards.push({ stat: entry.physicalStat, amount: entry.amount });
    } else if ('socialStat' in entry) {
      statRewards.push({ stat: entry.socialStat, amount: entry.amount });
    } else {
      intensityItems.push({
        ...getFullItem({ name: entry.reward.name }),
        stacks: 1,
      });
    }
  }

  const ownsItem = (name: string) =>
    inventoryItems.some((i) => i.name === name) ||
    (inventoryStorage ?? []).some((i) => i.name === name);

  // Trophies newly earned this run, surfaced in the rewards screen alongside the
  // other rewards and granted in leave().
  const trophyItems: Item[] = [];
  if (isVictory) {
    // A single run worth 200 qither or more.
    if (currentRun.progressQither >= 200 && !ownsItem(saturatedRemnant.name)) {
      trophyItems.push({
        ...getFullItem({ name: saturatedRemnant.name }),
        stacks: 1,
      });
    }
    // The player's party dealt every point of damage this run. The player
    // entity itself contributed nothing: no techniques, no items, no
    // artefacts, no equipment-driven effects. Party members handle the fight.
    if (
      (currentRun.partyDamageDealt ?? 0) > 0 &&
      (currentRun.playerDamageDealt ?? 0) === 0 &&
      !ownsItem(unbloodiedHand.name)
    ) {
      trophyItems.push({
        ...getFullItem({ name: unbloodiedHand.name }),
        stacks: 1,
      });
    }
  }

  const leave = () => {
    let newClaimedCount = claimedIntensityRewards;
    if (isVictory) {
      for (const trophy of trophyItems) {
        dispatch(addItem({ name: trophy.name, stacks: 1 }));
      }

      for (let i = claimedIntensityRewards; i < config.intensityRewards.length; i++) {
        const entry = config.intensityRewards[i];
        if (currentRun.progressQither >= entry.intensity) {
          if ('minorAspectId' in entry) {
            dispatch(unlockMinorAspect(entry.minorAspectId));
          } else if ('unlockTechnique' in entry) {
            dispatch(addTechnique({ name: entry.unlockTechnique }));
          } else if ('unlockCraftingTechnique' in entry) {
            dispatch(addCraftingTechnique(entry.unlockCraftingTechnique));
          } else if ('physicalStat' in entry) {
            dispatch(
              increasePhysicalStat({
                stat: entry.physicalStat,
                amount: entry.amount,
              }),
            );
          } else if ('socialStat' in entry) {
            dispatch(
              increaseSocialStat({
                stat: entry.socialStat,
                amount: entry.amount,
              }),
            );
          } else {
            // Auto-learn recipe rewards from the delve instead of adding them
            // to inventory (matches the auto-learn behaviour used by event
            // `addItem` steps in handleAddItem.ts).
            const rewardItem = getFullItem({ name: entry.reward.name });
            if (rewardItem?.kind === 'recipe') {
              dispatch(addRecipe(entry.reward.name));
            } else {
              dispatch(addItem({ name: entry.reward.name, stacks: 1 }));
            }
          }
          newClaimedCount = i + 1;
        }
      }
    }
    dispatch(advanceDays(30 + thresholdIndex * 10));
    const key = delveKey ?? config.key;
    // The inserted source is consumed only on a victory, so auto-replace only applies then.
    // Compute the replacement BEFORE completeDelve clears the current source slot.
    const replacement = isVictory
      ? getDelveSourceReplacement({
          consumedSourceItem: progression?.sourceItem,
          inventoryItems,
        })
      : undefined;
    dispatch(
      completeDelve({
        delveKey: key,
        thresholdCount,
        newClaimedIntensityCount: newClaimedCount,
      }),
    );
    if (replacement) {
      dispatch(removeItem({ name: replacement.itemName, stacks: 1 }));
      dispatch(
        insertDelveSource({
          delveKey: key,
          power: replacement.power,
          itemName: replacement.itemName,
        }),
      );
    }
  };

  // Rolls a single chest without dispatching, so the caller can batch every
  // chest's results into one inventory/state update. Returns the rolled drops
  // plus the screen positions used to drive the burst animation.
  const rollChest = useCallback(
    (
      index: number,
    ): {
      rolled: Array<{ name: string; stacks: number }>;
      fromPos: { x: number; y: number };
      toPos: { x: number; y: number };
    } | null => {
      if (openedRewards[index]) return null;

      const reward = rewards[index];
      if (!reward) return null;

      const chestEl = chestRefs.current.get(index);
      const rect = chestEl?.getBoundingClientRect();
      const fromPos = rect
        ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
        : { x: window.innerWidth / 2, y: window.innerHeight / 2 };

      const playerEl = playerTargetRef.current;
      const playerRect = playerEl?.getBoundingClientRect();
      const toPos = playerRect
        ? {
            x: playerRect.left + playerRect.width / 2,
            y: playerRect.top + playerRect.height / 2,
          }
        : { x: 60, y: window.innerHeight - 60 };

      // The remnant carries no rarity of its own; its rarity range is resolved from
      // delve progress (plus the room's increased-rarity flag) at the moment it opens.
      const { base, cap } = getDelveRewardRarity(thresholdIndex, reward.increasedRarity);
      const rolled = rollChestItems(base, cap, reward.pool, currentRun.difficultyMultiplier);

      return { rolled, fromPos, toPos };
    },
    [openedRewards, rewards, currentRun.difficultyMultiplier, thresholdIndex],
  );

  const openAll = useCallback(() => {
    if (opened) return;
    setOpened(true);

    // getFullItem deep-clones the item entry, so cache by name to clone each
    // distinct drop at most once across every chest and the results dialog.
    const itemCache = new Map<string, Item>();
    const getCachedItem = (name: string): Item => {
      const cached = itemCache.get(name);
      if (cached) return cached;
      const full = getFullItem({ name });
      itemCache.set(name, full);
      return full;
    };

    const allDrops: Array<{ name: string; stacks: number }> = [];
    const openedIndices: number[] = [];
    const newBursts: DelveBurstEntry[] = [];
    // Per-pool aggregated stacks so the results dialog can show a labelled section
    // for each reward pool (e.g. Soul Viscera, Crystalline Shell, Absorber Shard) and
    // let the player tell which drops came from which remnant. Essence pools are
    // collapsed into a single 'Essence' group so runs that hit several essence types
    // don't overflow the dialog with one section per essence.
    const poolStacks = new Map<string, Map<string, number>>();
    const essencePoolIds = new Set(Object.values(essencePoolMap).map((p) => p.id));

    rewards.forEach((_, i) => {
      const result = rollChest(i);
      if (!result) return;
      const { rolled, fromPos, toPos } = result;
      openedIndices.push(i);

      const poolId = rewards[i]?.pool ?? 'unknown';
      const groupId = essencePoolIds.has(poolId) ? ESSENCE_GROUP_ID : poolId;
      if (!poolStacks.has(groupId)) poolStacks.set(groupId, new Map());
      const poolMap = poolStacks.get(groupId)!;

      for (const drop of rolled) {
        allDrops.push(drop);
        poolMap.set(drop.name, (poolMap.get(drop.name) ?? 0) + drop.stacks);
      }

      const burstItems = rolled.map((drop) => ({
        item: getCachedItem(drop.name),
        fromPosition: fromPos,
      }));
      newBursts.push({
        id: String(burstIdRef.current++),
        items:
          burstItems.length > 0
            ? burstItems
            : [{ item: getFullItem(undefined), fromPosition: fromPos }],
        toPosition: toPos,
      });
    });

    // Nothing left to open (every remnant was already opened on a prior mount). The
    // drops were granted then, so fall through to the leave portal rather than ending
    // on a dead screen.
    if (openedIndices.length === 0) {
      setShowLeave(true);
      return;
    }

    // Collapse what used to be one dispatch per drop into single batched updates,
    // so the main thread is free for the burst shader to animate immediately.
    dispatch(addItemBatch(allDrops));
    dispatch(openRewardBatch(openedIndices));
    setActiveBursts((prev) => [...prev, ...newBursts]);
    playSfx('TakeItem');

    // Build a group per pool that actually dropped something. The order matches the
    // order pools first appeared in the reward list, so a single-pool run shows the
    // player's chosen remnant at the top and any merge-combined pools beneath it.
    const groups: PoolResultGroup[] = [];
    for (const [poolId, stacks] of poolStacks) {
      if (stacks.size === 0) continue;
      const items = Array.from(stacks.entries()).map(([name, stacks]) => ({
        ...getCachedItem(name),
        stacks,
      }));
      groups.push({ poolId, items });
    }
    setResultGroups(groups);

    resultsTimerRef.current = window.setTimeout(() => setShowResults(true), 1000);
  }, [opened, rewards, rollChest, dispatch, playSfx]);

  // Space is routed through the Enter action by the keybinding provider, matching
  // the other delve prompts. Keep the binding active only while the button is shown.
  useKeybinding(1, !showLeave && !opened && rewards.length > 0 ? { Enter: openAll } : undefined);

  const N = rewards.length;
  const CHEST_SIZE = 110;

  const portalRng = new Prando(currentRun.currentRoomIndex + currentRun.currentStageIndex);

  const positions = getDelveScatterPositions(N);
  const { width: CONTAINER_W, height: CONTAINER_H } = getDelveScatterBounds(positions, CHEST_SIZE);

  if (showLeave) {
    return (
      <Box
        sx={{
          position: 'absolute',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          inset: 0,
        }}
      >
        <PortalComponent
          img={rewardPortal}
          rng={portalRng}
          ariaLabel={t('Leave the delve')}
          onClick={leave}
          footer={
            <Typography sx={{ color: 'white', textAlign: 'center', alignSelf: 'center' }}>
              {t('Leave')}
            </Typography>
          }
        />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        position: 'absolute',
        inset: 0,
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          inset: 0,
          pointerEvents: 'none',
        }}
      >
        <Box
          style={{
            width: `${CONTAINER_W}px`,
            height: `${CONTAINER_H}px`,
          }}
          sx={{
            position: 'relative',
            pointerEvents: 'none',
          }}
        >
          {rewards.map((reward, i) => {
            const [cx, cy] = positions[i] ?? [0, 0];
            const isOpened = openedRewards[i];
            const color = getRemnantGlowColour(reward.increasedRarity);
            const pool = getDelveRewardPool(reward.pool);
            const floatDuration = portalRng.next(5, 12);
            const floatDelay = portalRng.next(0, 30);

            return (
              <Box
                key={i}
                aria-label={
                  pool ? t('{pool} Remnant', { pool: t(pool.displayName) }) : t('Remnant')
                }
                style={{
                  left: `${CONTAINER_W / 2 + cx}px`,
                  top: `${CONTAINER_H / 2 + cy}px`,
                }}
                sx={{
                  position: 'absolute',
                  width: `${CHEST_SIZE}px`,
                  height: `${CHEST_SIZE + 24}px`,
                  transform: 'translate(-50%, -50%)',
                  pointerEvents: 'none',
                }}
              >
                <Box
                  ref={(el: HTMLDivElement | null) => {
                    if (el) chestRefs.current.set(i, el);
                    else chestRefs.current.delete(i);
                  }}
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    pointerEvents: 'none',
                  }}
                />
                {isOpened &&
                  [0, 1].map((ri) => (
                    <Box
                      key={ri}
                      style={{
                        boxShadow: `0 0 ${ri === 0 ? 16 : 8}px ${ri === 0 ? 3 : 1}px ${color}`,
                        animationDelay: `${ri * 0.1}s`,
                      }}
                      sx={{
                        position: 'absolute',
                        top: '10px',
                        left: '10px',
                        right: '10px',
                        bottom: '24px',
                        borderRadius: '50%',
                        animation: 'delveBurstRing 0.6s ease-out forwards',

                        '@keyframes delveBurstRing': {
                          '0%': { transform: 'scale(0.5)', opacity: 1 },
                          '100%': { transform: 'scale(2)', opacity: 0 },
                        },

                        pointerEvents: 'none',
                      }}
                    />
                  ))}
                <Box
                  className="chest-img-inner"
                  sx={{
                    transition: 'transform 0.15s ease',
                    '@keyframes delveChestBurst': {
                      '0%': {
                        transform: 'scale(1)',
                        opacity: 1,
                        filter: 'brightness(1)',
                      },
                      '25%': {
                        transform: 'scale(1.35)',
                        opacity: 1,
                        filter: 'brightness(2.5) saturate(2)',
                      },
                      '100%': {
                        transform: 'scale(0.7)',
                        opacity: 0,
                        filter: 'brightness(0)',
                      },
                    },
                    '@keyframes delveChestFloat': {
                      '0%, 100%': { transform: 'translate3d(0,0,0)' },
                      '50%': { transform: 'translate3d(0,-6px,0)' },
                    },
                  }}
                  style={{
                    width: `${CHEST_SIZE}px`,
                    height: `${CHEST_SIZE}px`,
                    animation: isOpened
                      ? 'delveChestBurst 0.45s ease-out forwards'
                      : `delveChestFloat ${floatDuration}s linear infinite`,
                    animationDelay: isOpened ? undefined : `-${floatDelay}s`,
                  }}
                >
                  <Box
                    component="img"
                    src={stepReward}
                    alt=""
                    style={{
                      filter: `drop-shadow(0 0 12px ${color})`,
                    }}
                    sx={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                    }}
                  />
                </Box>
              </Box>
            );
          })}
        </Box>
      </Box>
      <Box
        ref={playerTargetRef}
        sx={{
          position: 'absolute',
          left: 32,
          bottom: 32,
          width: 40,
          height: 40,
          pointerEvents: 'none',
          opacity: 0,
        }}
      />
      {!opened && rewards.length > 0 && (
        <Box
          sx={{
            position: 'absolute',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            inset: 0,
            pointerEvents: 'none',
          }}
        >
          <Box sx={{ pointerEvents: 'auto', zIndex: 1 }}>
            <GameButton onClick={openAll}>{t('Open All')}</GameButton>
          </Box>
        </Box>
      )}
      <DelveBurst
        bursts={activeBursts}
        onComplete={(id) => setActiveBursts((prev) => prev.filter((b) => b.id !== id))}
      />
      {showResults && (
        <GameDialog
          id="delve-rewards-results"
          title={t('Remnants Opened')}
          showBackdrop
          width="sm"
          height="60vh"
          removePad
          closeSfx="BuildingLeave"
          onClose={() => {
            setShowResults(false);
            setShowLeave(true);
          }}
        >
          {(() => {
            const isEmpty =
              resultGroups.length === 0 &&
              intensityItems.length === 0 &&
              trophyItems.length === 0 &&
              aspectRewards.length === 0 &&
              techniqueRewards.length === 0 &&
              statRewards.length === 0;
            return (
              <Box
                sx={{
                  m: 2,
                  flexGrow: 1,
                  flexBasis: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                  alignItems: 'center',
                  overflowY: 'auto',
                  justifyContent: 'safe center',
                  pt: 2,
                }}
              >
                {isEmpty && (
                  <Typography
                    sx={{
                      textAlign: 'center',
                      py: 4,
                    }}
                  >
                    {t('The remnants held nothing of worth.')}
                  </Typography>
                )}
                {resultGroups.map((group, gi) => {
                  const poolLabel =
                    group.poolId === ESSENCE_GROUP_ID
                      ? t('Essence')
                      : (() => {
                          const pool = getDelveRewardPool(group.poolId);
                          return pool ? t(pool.displayName) : t('Remnant');
                        })();
                  const sortedItems = group.items
                    .slice()
                    .sort((a, b) => rarities.indexOf(b.rarity) - rarities.indexOf(a.rarity));
                  return (
                    <Box
                      key={group.poolId}
                      sx={{
                        width: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                      }}
                    >
                      {gi > 0 && <Divider flexItem sx={{ mb: 1 }} />}
                      <Typography
                        sx={{
                          fontSize: '115%',
                          fontWeight: 600,
                          textAlign: 'center',
                          mb: 1,
                        }}
                      >
                        {poolLabel}
                      </Typography>
                      <Box
                        sx={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          justifyContent: 'center',
                          gap: 1,
                        }}
                      >
                        {sortedItems.map((item, i) => (
                          <GameTooltip
                            key={i}
                            provider={() => (
                              <ItemTooltip
                                item={item}
                                equipped={undefined}
                                entity={getPlayerCombatEntity()}
                                craftingEntity={getPlayerCraftingEntity()}
                                player={player}
                              />
                            )}
                          >
                            <Box>
                              <ItemComponent item={item} equipped={false} />
                            </Box>
                          </GameTooltip>
                        ))}
                      </Box>
                    </Box>
                  );
                })}
                {intensityItems.length > 0 && (
                  <Box
                    sx={{
                      width: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                    }}
                  >
                    <Divider flexItem sx={{ mb: 1 }} />
                    <Typography
                      sx={{
                        fontSize: '115%',
                        fontWeight: 600,
                        textAlign: 'center',
                        mb: 1,
                      }}
                    >
                      {t('Intensity Rewards')}
                    </Typography>
                    <Box
                      sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'center',
                        gap: 1,
                      }}
                    >
                      {intensityItems
                        .slice()
                        .sort((a, b) => rarities.indexOf(b.rarity) - rarities.indexOf(a.rarity))
                        .map((item, i) => (
                          <GameTooltip
                            key={i}
                            provider={() => (
                              <ItemTooltip
                                item={item}
                                equipped={undefined}
                                entity={getPlayerCombatEntity()}
                                craftingEntity={getPlayerCraftingEntity()}
                                player={player}
                              />
                            )}
                          >
                            <Box>
                              <ItemComponent item={item} equipped={false} />
                            </Box>
                          </GameTooltip>
                        ))}
                    </Box>
                  </Box>
                )}
                {trophyItems.length > 0 && (
                  <Box
                    sx={{
                      width: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                    }}
                  >
                    <Divider flexItem sx={{ mb: 1 }} />
                    <Typography
                      sx={{
                        fontSize: '115%',
                        fontWeight: 600,
                        textAlign: 'center',
                        mb: 1,
                      }}
                    >
                      {t('Trophies Earned')}
                    </Typography>
                    <Box
                      sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'center',
                        gap: 1,
                      }}
                    >
                      {trophyItems
                        .slice()
                        .sort((a, b) => rarities.indexOf(b.rarity) - rarities.indexOf(a.rarity))
                        .map((item, i) => (
                          <GameTooltip
                            key={i}
                            provider={() => (
                              <ItemTooltip
                                item={item}
                                equipped={undefined}
                                entity={getPlayerCombatEntity()}
                                craftingEntity={getPlayerCraftingEntity()}
                                player={player}
                              />
                            )}
                          >
                            <Box>
                              <ItemComponent item={item} equipped={false} />
                            </Box>
                          </GameTooltip>
                        ))}
                    </Box>
                  </Box>
                )}
                {techniqueRewards.length > 0 && (
                  <Box
                    sx={{
                      width: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                    }}
                  >
                    <Divider flexItem sx={{ mb: 1 }} />
                    <Typography
                      sx={{
                        fontSize: '115%',
                        fontWeight: 600,
                        textAlign: 'center',
                        mb: 1,
                      }}
                    >
                      {t('Techniques Learned')}
                    </Typography>
                    <Box
                      sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'center',
                        gap: 2,
                      }}
                    >
                      {techniqueRewards.map((name, i) => {
                        const technique = techniqueMap[name];
                        return (
                          <GameTooltip
                            key={i}
                            provider={() =>
                              technique ? (
                                <TechniqueTooltip
                                  technique={technique}
                                  entity={getPlayerCombatEntity()}
                                  opponent={undefined}
                                />
                              ) : (
                                <GameTooltipBox>
                                  <Typography>{t(name)}</Typography>
                                </GameTooltipBox>
                              )
                            }
                          >
                            <Box
                              sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: 0.5,
                                width: 90,
                              }}
                            >
                              <Avatar
                                src={technique?.icon}
                                variant="rounded"
                                sx={{
                                  width: 56,
                                  height: 56,
                                  border: '2px outset gold',
                                }}
                              />
                              <Typography
                                sx={{
                                  fontSize: '90%',
                                  textAlign: 'center',
                                }}
                              >
                                {technique ? t(technique.displayName ?? technique.name) : name}
                              </Typography>
                            </Box>
                          </GameTooltip>
                        );
                      })}
                    </Box>
                  </Box>
                )}
                {craftingRewards.length > 0 && (
                  <Box
                    sx={{
                      width: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                    }}
                  >
                    <Divider flexItem sx={{ mb: 1 }} />
                    <Typography
                      sx={{
                        fontSize: '115%',
                        fontWeight: 600,
                        textAlign: 'center',
                        mb: 1,
                      }}
                    >
                      {t('Crafting Techniques Learned')}
                    </Typography>
                    <Box
                      sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'center',
                        gap: 2,
                      }}
                    >
                      {craftingRewards.map((name, i) => {
                        const crafting = craftingTechniqueMap[name];
                        return (
                          <GameTooltip
                            key={i}
                            provider={() =>
                              crafting ? (
                                <CraftingTechniqueTooltip
                                  technique={crafting}
                                  entity={getPlayerCraftingEntity()}
                                  recipe={defaultRecipeStats}
                                  progressState={defaultProgressState}
                                />
                              ) : (
                                <GameTooltipBox>
                                  <Typography>{t(name)}</Typography>
                                </GameTooltipBox>
                              )
                            }
                          >
                            <Box
                              sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: 0.5,
                                width: 90,
                              }}
                            >
                              <Avatar
                                src={crafting?.icon}
                                variant="rounded"
                                sx={{
                                  width: 56,
                                  height: 56,
                                  border: '2px outset gold',
                                }}
                              />
                              <Typography
                                sx={{
                                  fontSize: '90%',
                                  textAlign: 'center',
                                }}
                              >
                                {crafting ? t(crafting.displayName ?? crafting.name) : name}
                              </Typography>
                            </Box>
                          </GameTooltip>
                        );
                      })}
                    </Box>
                  </Box>
                )}
                {aspectRewards.length > 0 && (
                  <Box
                    sx={{
                      width: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                    }}
                  >
                    <Divider flexItem sx={{ mb: 1 }} />
                    <Typography
                      sx={{
                        fontSize: '115%',
                        fontWeight: 600,
                        textAlign: 'center',
                        mb: 1,
                      }}
                    >
                      {t('Aspects Awakened')}
                    </Typography>
                    <Box
                      sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'center',
                        gap: 2,
                      }}
                    >
                      {aspectRewards.map((id, i) => {
                        const aspect = worldAspectMap[id];
                        const location = aspect ? locationMap[aspect.location] : undefined;
                        return (
                          <Box
                            key={i}
                            sx={{
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              gap: 0.5,
                              width: 90,
                            }}
                          >
                            <GameTooltip
                              provider={() => (
                                <GameTooltipBox>
                                  <Typography
                                    sx={{
                                      fontSize: '130%',
                                      fontFamily: 'fancyFont',
                                      color: '#f3e3b8',
                                    }}
                                  >
                                    {aspect ? t(aspect.displayName) : id}
                                  </Typography>
                                  {aspect?.essenceGeneration.map((g) => (
                                    <Typography
                                      key={g.essence}
                                      sx={{
                                        fontSize: '100%',
                                      }}
                                    >
                                      {formatEssenceRate(g)}
                                    </Typography>
                                  ))}
                                </GameTooltipBox>
                              )}
                            >
                              <Avatar
                                src={location?.icon}
                                sx={{
                                  width: 56,
                                  height: 56,
                                  border: '2px outset gold',
                                }}
                              />
                            </GameTooltip>
                            <Typography
                              sx={{
                                fontSize: '90%',
                                textAlign: 'center',
                              }}
                            >
                              {aspect ? t(aspect.displayName) : id}
                            </Typography>
                          </Box>
                        );
                      })}
                    </Box>
                  </Box>
                )}
                {statRewards.length > 0 && (
                  <Box
                    sx={{
                      width: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                    }}
                  >
                    <Divider flexItem sx={{ mb: 1 }} />
                    <Typography
                      sx={{
                        fontSize: '115%',
                        fontWeight: 600,
                        textAlign: 'center',
                        mb: 1,
                      }}
                    >
                      {t('Cultivation Strengthened')}
                    </Typography>
                    {statRewards.map((s, i) => (
                      <Typography
                        key={i}
                        sx={{
                          textAlign: 'center',
                        }}
                      >
                        {t('{stat} increased by {amount}', {
                          stat: t(statToName[s.stat], {}, 'physicalStat'),
                          amount: s.amount,
                        })}
                      </Typography>
                    ))}
                  </Box>
                )}
              </Box>
            );
          })()}
        </GameDialog>
      )}
    </Box>
  );
};
