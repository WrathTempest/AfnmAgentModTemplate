import { inlineDimension } from '../../util/inlineStyles';
import { Box, Typography, useTheme } from '@mui/material';
import { Diamond } from '@mui/icons-material';
import Prando from 'prando';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import type { AppDispatch, RootState } from '../../store';
import { batchEditInventory } from '../../store/slices/inventorySlice';
import { itemMap } from '../../data/items/items';
import { uncutStones } from '../../data/items/uncutStones';
import { rarities, Rarity, rarityToColour } from '../../types/rarity';
import { Realm } from '../../types/realm';
import { Item } from '../../types/item';
import { JadeCutterBuilding } from '../../types/location';
import { InventoryItemState } from '../../types/reduxState';
import { t } from '../../util/translation';
import { getFullItem } from '../../util/getFullItem';
import { usePlayerCombatEntities } from '../hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../hooks/usePlayerCraftingEntities';
import { getReputationDiscount } from '../../util/getReputationDiscount';
import { getReputationTierName } from '../../util/getReputationTierName';
import { reputationTierToName } from '../../types/stat';
import { getNumericReward } from '../../util/getNumericReward';
import { formatNumber } from '../../util/formatNumber';
import { getIconStroke } from '../../util/getIconStroke';

import { GameDialog } from './GameDialog';
import { GameButton } from '../mui/GameButton';
import { GameTooltip } from '../tooltip/GameTooltip';
import { ItemTooltip } from '../tooltip/ItemTooltip';
import ItemComponent from './ItemComponent';
import { NumericField } from '../mui/NumericField';
import { usePlaySfx } from '../audio/usePlaySfx';
import JadeCutBurst from './JadeCutBurst';
import {
  INITIAL_SHOW_MS,
  SHARD_REVEAL_MS,
  COLLECT_MS,
  PARTICLE_COUNT,
  CRACK_SFX_CAP,
  DOM_MAX_SHARDS,
  revealDelayMs,
  collectDelayMs,
  revealEndMs,
  revealWindowMs,
  totalDurationMs,
  computeScatterPositions,
} from './jadeCutterAnim';

const RARITY_MIN_MULT = 0.5;
const RARITY_MAX_MULT = 0.75;

const rarityCostMultiplier = (rarity: Rarity): number => {
  const idx = rarities.indexOf(rarity);
  const t = rarities.length <= 1 ? 0 : idx / (rarities.length - 1);
  return RARITY_MIN_MULT + (RARITY_MAX_MULT - RARITY_MIN_MULT) * t;
};

const baseShardCost = (realm: Realm, rarity: Rarity): number => {
  return Math.floor(getNumericReward(2000, realm, 'Late') * rarityCostMultiplier(rarity));
};

const UNCUT_PREFIX = 'uncutYuMaiShard_';

interface OwnedShard {
  state: InventoryItemState;
  item: Item;
  realm: Realm;
  rarity: Rarity;
  unitCost: number;
}

interface JadeCutterDialogProps {
  building: JadeCutterBuilding;
  onClose: () => void;
}

interface CuttingOverlayProps {
  pairs: { shard: Item; drop: Item }[];
  onPlayCrack: () => void;
  onCollectStart: () => void;
  onComplete: () => void;
  player: RootState['player']['player'];
  breakthrough: RootState['breakthrough'];
}

const CuttingShard: React.FC<{
  shard: Item;
  drop: Item;
  delayMs: number;
  player: RootState['player']['player'];
  breakthrough: RootState['breakthrough'];
}> = ({ shard, drop, delayMs, player }) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const cellSize = '110px';
  const fullDrop = getFullItem(drop);
  const splitDelay = `${INITIAL_SHOW_MS + delayMs}ms`;

  return (
    <Box
      sx={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      style={{
        width: cellSize,
        height: cellSize,
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          opacity: 0,
        }}
        style={{
          animation: `shardEntrance ${INITIAL_SHOW_MS}ms cubic-bezier(0.34, 1.56, 0.64, 1) forwards`,
        }}
      >
        <GameTooltip
          provider={() => (
            <ItemTooltip
              item={fullDrop}
              equipped={undefined}
              entity={getPlayerCombatEntity()}
              craftingEntity={getPlayerCraftingEntity()}
              player={player}
            />
          )}
        >
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: 0,
            }}
            style={{
              animation: `dropReveal ${SHARD_REVEAL_MS}ms cubic-bezier(0.34, 1.4, 0.6, 1) forwards`,
              animationDelay: splitDelay,
            }}
          >
            <ItemComponent item={fullDrop} equipped={false} />
          </Box>
        </GameTooltip>

        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            inset: 0,
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center',
            clipPath: 'polygon(0 0, 100% 0, 100% 35%, 0 65%)',
            pointerEvents: 'none',
          }}
          style={{
            animation: `shardTopSplit ${SHARD_REVEAL_MS}ms cubic-bezier(0.85, 0, 1, 0.5) forwards`,
            backgroundImage: `url(${shard.icon})`,
            animationDelay: splitDelay,
          }}
        />
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            inset: 0,
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center',
            clipPath: 'polygon(0 65%, 100% 35%, 100% 100%, 0 100%)',
            pointerEvents: 'none',
          }}
          style={{
            animation: `shardBottomSplit ${SHARD_REVEAL_MS}ms cubic-bezier(0.85, 0, 1, 0.5) forwards`,
            backgroundImage: `url(${shard.icon})`,
            animationDelay: splitDelay,
          }}
        />
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            inset: '15%',
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(255,248,176,1) 0%, rgba(80,200,160,0.6) 45%, rgba(0,0,0,0) 100%)',
            opacity: 0,
            pointerEvents: 'none',
          }}
          style={{
            animation: `crackFlash ${SHARD_REVEAL_MS}ms cubic-bezier(0.1, 0.9, 0.3, 1) forwards`,
            animationDelay: splitDelay,
          }}
        />
        {Array.from({ length: PARTICLE_COUNT }).map((_, i) => {
          const angleDeg = (i / PARTICLE_COUNT) * 360;
          const ring = i % 2;
          return (
            <Box
              key={i}
              aria-hidden
              sx={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
              }}
              style={{
                transform: `rotate(${angleDeg}deg)`,
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  borderRadius: '50%',
                  opacity: 0,
                }}
                style={{
                  width: inlineDimension(ring === 0 ? 8 : 5),
                  height: inlineDimension(ring === 0 ? 8 : 5),
                  background: ring === 0 ? 'rgba(255, 248, 176, 1)' : 'rgba(150, 230, 200, 1)',
                  boxShadow:
                    ring === 0
                      ? '0 0 10px rgba(255, 248, 176, 0.9), 0 0 4px rgba(255, 220, 100, 0.8)'
                      : '0 0 8px rgba(150, 230, 200, 0.9)',
                  animation: `particleBurst${ring} ${SHARD_REVEAL_MS}ms cubic-bezier(0.15, 0.85, 0.35, 1) forwards`,
                  animationDelay: splitDelay,
                }}
              />
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

const CuttingOverlay: React.FC<CuttingOverlayProps> = ({
  pairs,
  onPlayCrack,
  onCollectStart,
  onComplete,
  player,
  breakthrough,
}) => {
  const [stage, setStage] = useState<'reveal' | 'collect'>('reveal');
  const count = pairs.length;
  const useWebGL = count > DOM_MAX_SHARDS;

  // Only the DOM path needs per-shard positions; the WebGL path lays them out
  // itself from the same scatter.
  const scatterPositions = useMemo(
    () => (useWebGL ? [] : computeScatterPositions(count)),
    [useWebGL, count],
  );

  useEffect(() => {
    const sfxCount = Math.min(count, CRACK_SFX_CAP);
    const sfxTimers: ReturnType<typeof setTimeout>[] = [];
    const sfxWindow = revealWindowMs(count);
    for (let i = 0; i < sfxCount; i++) {
      const delay = INITIAL_SHOW_MS + (sfxCount <= 1 ? 0 : (i / sfxCount) * sfxWindow);
      sfxTimers.push(setTimeout(onPlayCrack, delay));
    }
    const revealEnd = revealEndMs(count);
    const collectTimer = setTimeout(() => {
      setStage('collect');
      onCollectStart();
    }, revealEnd);
    const doneTimer = setTimeout(onComplete, totalDurationMs(count));
    return () => {
      sfxTimers.forEach(clearTimeout);
      clearTimeout(collectTimer);
      clearTimeout(doneTimer);
    };
  }, [count, onPlayCrack, onCollectStart, onComplete]);

  return (
    <Box
      sx={{
        position: 'fixed',
        inset: 0,
        zIndex: 5000,
        '@keyframes shardEntrance': {
          '0%': {
            transform: 'scale(0.2) rotate(-20deg)',
            opacity: 0,
            filter: 'brightness(0.4)',
          },
          '70%': {
            transform: 'scale(1.18) rotate(4deg)',
            opacity: 1,
            filter: 'brightness(1.4)',
          },
          '100%': {
            transform: 'scale(1) rotate(0deg)',
            opacity: 1,
            filter: 'brightness(1)',
          },
        },
        '@keyframes shardTopSplit': {
          '0%': { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
          '8%': { transform: 'translate(-2%, -3%) rotate(-2deg)', opacity: 1 },
          '100%': {
            transform: 'translate(-55%, -110%) rotate(-45deg)',
            opacity: 0,
          },
        },
        '@keyframes shardBottomSplit': {
          '0%': { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
          '8%': { transform: 'translate(2%, 3%) rotate(2deg)', opacity: 1 },
          '100%': {
            transform: 'translate(55%, 110%) rotate(45deg)',
            opacity: 0,
          },
        },
        '@keyframes dropReveal': {
          '0%': { transform: 'scale(0)', opacity: 0, filter: 'brightness(3)' },
          '20%': { opacity: 0 },
          '45%': {
            transform: 'scale(1.4)',
            opacity: 1,
            filter: 'brightness(2)',
          },
          '70%': { transform: 'scale(0.92)', filter: 'brightness(1.2)' },
          '100%': {
            transform: 'scale(1)',
            opacity: 1,
            filter: 'brightness(1)',
          },
        },
        '@keyframes crackFlash': {
          '0%': { opacity: 0, transform: 'scale(0.3)' },
          '5%': { opacity: 1, transform: 'scale(1.8)' },
          '25%': { opacity: 0.5, transform: 'scale(2.6)' },
          '100%': { opacity: 0, transform: 'scale(3.4)' },
        },
        '@keyframes screenFlash': {
          '0%': { opacity: 0 },
          '3%': { opacity: 0.55 },
          '40%': { opacity: 0 },
          '100%': { opacity: 0 },
        },
        '@keyframes overlayShake': {
          '0%, 100%': { transform: 'translate(0, 0)' },
          '20%': { transform: 'translate(-3px, 2px)' },
          '40%': { transform: 'translate(4px, -2px)' },
          '60%': { transform: 'translate(-2px, -3px)' },
          '80%': { transform: 'translate(2px, 3px)' },
        },
        '@keyframes particleBurst0': {
          '0%': {
            transform: 'translate(-50%, -50%) translateY(0)',
            opacity: 0,
          },
          '4%': {
            transform: 'translate(-50%, -50%) translateY(-4px)',
            opacity: 1,
          },
          '100%': {
            transform: 'translate(-50%, -50%) translateY(-110px)',
            opacity: 0,
          },
        },
        '@keyframes particleBurst1': {
          '0%': {
            transform: 'translate(-50%, -50%) translateY(0)',
            opacity: 0,
          },
          '4%': {
            transform: 'translate(-50%, -50%) translateY(-3px)',
            opacity: 1,
          },
          '100%': {
            transform: 'translate(-50%, -50%) translateY(-75px)',
            opacity: 0,
          },
        },
      }}
      style={{
        transition: `background ${COLLECT_MS * 0.6}ms ease-out`,
        background: stage === 'collect' ? 'rgba(0, 0, 0, 0)' : 'rgba(0, 0, 0, 0.75)',
        pointerEvents: stage === 'collect' ? 'none' : 'all',
      }}
    >
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          background: 'white',
          mixBlendMode: 'screen',
          pointerEvents: 'none',
          opacity: 0,
          animation: `screenFlash 320ms ease-out forwards`,
        }}
        style={{
          animationDelay: `${INITIAL_SHOW_MS + 40}ms`,
        }}
      />
      {useWebGL ? (
        <JadeCutBurst pairs={pairs} />
      ) : (
        pairs.map((p, idx) => {
          const pos = scatterPositions[idx];
          const collecting = stage === 'collect';
          const delayCollect = `${collectDelayMs(idx, count)}ms`;
          return (
            <Box
              key={idx}
              sx={{
                position: 'absolute',
              }}
              style={{
                left: `calc(50% + ${pos.x}vh)`,
                top: `calc(50% + ${pos.y}vh)`,
                transition: `transform ${COLLECT_MS}ms cubic-bezier(0.45, 0, 0.55, 0.2) ${delayCollect}, opacity ${COLLECT_MS}ms ease-in ${delayCollect}`,
                transform: collecting
                  ? `translate(-50%, -50%) translate(calc(-50vw + 6vh - ${pos.x}vh), calc(50vh - 6vh - ${pos.y}vh)) scale(0.35)`
                  : 'translate(-50%, -50%)',
                opacity: collecting ? 0 : 1,
              }}
            >
              <CuttingShard
                shard={p.shard}
                drop={p.drop}
                delayMs={revealDelayMs(idx, count)}
                player={player}
                breakthrough={breakthrough}
              />
            </Box>
          );
        })
      )}
    </Box>
  );
};

const aggregateDrops = (pairs: { shard: Item; drop: Item }[]): { item: Item; count: number }[] => {
  const map = new Map<string, { item: Item; count: number }>();
  for (const p of pairs) {
    const existing = map.get(p.drop.name);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(p.drop.name, { item: p.drop, count: 1 });
    }
  }
  return Array.from(map.values());
};

const rollDropForShard = (rng: Prando, realm: Realm, rarity: Rarity): Item | undefined => {
  const pool = uncutStones[realm];
  if (!pool) {
    return undefined;
  }
  let source: Item[] = [];
  for (let idx = rarities.indexOf(rarity); idx >= 0; idx--) {
    const target = rarities[idx];
    const eligible = pool.items.filter((it) => (it.rarity ?? 'mundane') === target);
    if (eligible.length > 0) {
      source = eligible;
      break;
    }
  }
  if (source.length === 0) {
    source = pool.fallback;
  }
  if (source.length === 0) {
    return undefined;
  }
  return source[rng.nextInt(0, source.length - 1)];
};

export const JadeCutterDialog: React.FC<JadeCutterDialogProps> = ({ building, onClose }) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const theme = useTheme();
  const inventory = useSelector((state: RootState) => state.inventory);
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);

  const reputation = player.reputation?.[building.reputationName] ?? 0;
  const reputationDiscount = getReputationDiscount(reputation);
  const reputationTier = getReputationTierName(reputation);
  const discountMultiplier = 1 - reputationDiscount;

  const ownedShards: OwnedShard[] = useMemo(() => {
    const result: OwnedShard[] = [];
    for (const state of inventory.items) {
      if (!state.name?.startsWith(UNCUT_PREFIX)) {
        continue;
      }
      const item = itemMap[state.name];
      if (!item || !item.realm || item.realm === 'any' || !item.rarity) {
        continue;
      }
      const baseCost = baseShardCost(item.realm, item.rarity);
      result.push({
        state,
        item,
        realm: item.realm,
        rarity: item.rarity,
        unitCost: Math.ceil(baseCost * discountMultiplier),
      });
    }
    return result.sort((a, b) => {
      const realmDiff = a.realm.localeCompare(b.realm);
      if (realmDiff !== 0) {
        return realmDiff;
      }
      return rarities.indexOf(a.rarity) - rarities.indexOf(b.rarity);
    });
  }, [inventory.items, discountMultiplier]);

  const [selection, setSelection] = useState<Record<string, number>>({});
  const [phase, setPhase] = useState<'select' | 'cutting' | 'results'>('select');
  const [overlayMounted, setOverlayMounted] = useState<boolean>(false);
  const [cutPairs, setCutPairs] = useState<{ shard: Item; drop: Item }[]>([]);
  // Pending inventory changes for the current cut. Stored locally so the
  // shards are only consumed once the reveal animation has actually played;
  // closing the dialog before the reveal finishes leaves the shards in place.
  const [pendingCut, setPendingCut] = useState<{
    removed: InventoryItemState[];
    aggregated: { item: Item; count: number }[];
    cost: number;
  } | null>(null);
  // Guards against the CuttingOverlay's effect re-firing onCollectStart
  // (its callbacks are recreated each parent render) and re-applying the cut.
  const cutCommittedRef = useRef<boolean>(false);

  const totalCost = useMemo(
    () => ownedShards.reduce((sum, s) => sum + (selection[s.state.name] ?? 0) * s.unitCost, 0),
    [ownedShards, selection],
  );
  const totalSelected = useMemo(
    () => ownedShards.reduce((sum, s) => sum + (selection[s.state.name] ?? 0), 0),
    [ownedShards, selection],
  );

  const canAfford = inventory.money >= totalCost;
  const cutDisabled = totalSelected === 0 || !canAfford;

  const setCount = (name: string, count: number) => {
    setSelection((prev) => ({ ...prev, [name]: count }));
  };

  // Round-robin distributes the player's spirit stones across every owned shard
  // until no more can be afforded: walk the shards in order, add 1 to each that
  // still has stacks and costs <= the remaining budget, then repeat the pass
  // until a full pass adds nothing. Keeps the cut roughly balanced across
  // rarities/realms instead of dumping every stone into the cheapest shard.
  const distributeMaxAffordable = (): Record<string, number> => {
    const next: Record<string, number> = {};
    let remaining = inventory.money;
    let progress = true;
    while (progress) {
      progress = false;
      for (const s of ownedShards) {
        const current = next[s.state.name] ?? 0;
        if (current < s.state.stacks && s.unitCost <= remaining) {
          next[s.state.name] = current + 1;
          remaining -= s.unitCost;
          progress = true;
        }
      }
    }
    return next;
  };

  // Per-shard Max: cap this shard alone at the most the player can pay for it
  // (inventory.money / unitCost, floored and clamped to owned stacks). Other
  // rows are left untouched so the player can build up a selection one shard
  // at a time. The canAfford check in the footer still flags selections whose
  // total exceeds the budget.
  const maxAffordableForShard = (unitCost: number, stacks: number): number => {
    if (unitCost <= 0) {
      return stacks;
    }
    return Math.min(stacks, Math.floor(inventory.money / unitCost));
  };

  const selectAll = () => {
    // Spread the player's spirit stones roughly equally across every shard
    // (round-robin: add 1 of each until no more can be afforded) instead of
    // dumping the whole budget into one row. The original "set every shard to
    // its full stacks" was unusable when money was the limiting factor.
    setSelection(distributeMaxAffordable());
  };

  const deselectAll = () => {
    setSelection({});
  };

  const cut = () => {
    const removed: InventoryItemState[] = [];
    const rng = new Prando(`${Date.now()}-${Math.random()}`);
    const pairs: { shard: Item; drop: Item }[] = [];

    for (const s of ownedShards) {
      const count = selection[s.state.name] ?? 0;
      if (count <= 0) {
        continue;
      }
      removed.push({ name: s.state.name, stacks: count });
      for (let i = 0; i < count; i++) {
        const drop = rollDropForShard(rng, s.realm, s.rarity);
        if (drop) {
          pairs.push({ shard: s.item, drop });
        }
      }
    }

    if (removed.length === 0) {
      return;
    }

    const aggregated = aggregateDrops(pairs);

    // Defer inventory mutations until the reveal animation has played; if the
    // dialog is closed before that, the cut is cancelled and the shards stay.
    cutCommittedRef.current = false;
    setPendingCut({ removed, aggregated, cost: totalCost });
    setCutPairs(pairs);
    setPhase('cutting');
    setOverlayMounted(true);
  };

  const handleCollectStart = () => {
    setPhase('results');
  };

  // Commit the whole cut as a single atomic state change when the results dialog
  // shows. Deferred to here (not applied during the burst) so closing before the
  // reveal finishes leaves the shards untouched, and dispatched once so money,
  // shard removal and drop addition land together rather than incrementally.
  useEffect(() => {
    if (phase !== 'results' || cutCommittedRef.current || !pendingCut) {
      return;
    }
    cutCommittedRef.current = true;
    dispatch(
      batchEditInventory({
        money: -pendingCut.cost,
        removeItems: pendingCut.removed,
        addItems: pendingCut.aggregated.map((d) => ({
          name: d.item.name,
          stacks: d.count,
        })),
      }),
    );
    setPendingCut(null);
  }, [phase, pendingCut, dispatch]);

  const aggregatedDrops = useMemo(() => aggregateDrops(cutPairs), [cutPairs]);

  if (phase === 'cutting' || phase === 'results') {
    return (
      <>
        {overlayMounted && (
          <CuttingOverlay
            pairs={cutPairs}
            onPlayCrack={() => playSfx('CrystalCrackOpen')}
            onCollectStart={handleCollectStart}
            onComplete={() => setOverlayMounted(false)}
            player={player}
            breakthrough={breakthrough}
          />
        )}
        {phase === 'results' && (
          <GameDialog
            id="jade-cutter-results"
            width="sm"
            height="50vh"
            showBackdrop
            title={t('Cutting Complete')}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                flexGrow: 1,
                p: 2,
                gap: 2,
                minHeight: 0,
              }}
            >
              <Box
                sx={{
                  flexGrow: 1,
                  minHeight: 0,
                  overflowY: 'auto',
                  display: 'flex',
                  justifyContent: 'center',
                }}
              >
                {aggregatedDrops.length > 0 ? (
                  <Box
                    sx={{
                      m: 'auto',
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'center',
                      gap: 1,
                      p: 1,
                    }}
                  >
                    {aggregatedDrops
                      .map((e) => ({ ...getFullItem(e.item), stacks: e.count }))
                      .sort(
                        (a, b) =>
                          rarities.indexOf(b.rarity) - rarities.indexOf(a.rarity) ||
                          a.name.localeCompare(b.name),
                      )
                      .map((d, idx) => {
                        return (
                          <GameTooltip
                            key={idx}
                            provider={() => (
                              <ItemTooltip
                                item={d}
                                equipped={undefined}
                                entity={getPlayerCombatEntity()}
                                craftingEntity={getPlayerCraftingEntity()}
                                player={player}
                              />
                            )}
                          >
                            <Box>
                              <ItemComponent item={d} equipped={false} />
                            </Box>
                          </GameTooltip>
                        );
                      })}
                  </Box>
                ) : (
                  <Typography
                    sx={{
                      textAlign: 'center',
                      m: 'auto',
                    }}
                  >
                    <i>{t('No drops')}</i>
                  </Typography>
                )}
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <GameButton keybinding="Enter" onClick={onClose}>
                  {t('Return')}
                </GameButton>
              </Box>
            </Box>
          </GameDialog>
        )}
      </>
    );
  }

  return (
    <GameDialog
      id="jade-cutter-select"
      width="md"
      height="80vh"
      showBackdrop
      onClose={onClose}
      title={t('Jade Cutter', undefined, 'jadeCutter')}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          gap: 1.5,
          p: 2,
          minHeight: 0,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Typography sx={{ color: 'lightgrey', fontStyle: 'italic', fontSize: '95%' }}>
            {t('Select uncut shards to cut. Each shard yields a treasure of its own rarity.')}
          </Typography>
          <Box
            sx={{
              display: 'flex',
              gap: 1,
              flexShrink: 0,
            }}
          >
            <GameButton onClick={selectAll} disabled={ownedShards.length === 0}>
              {t('Select All')}
            </GameButton>
            <GameButton onClick={deselectAll} disabled={totalSelected === 0}>
              {t('Deselect All')}
            </GameButton>
          </Box>
        </Box>

        {reputationDiscount > 0 && (
          <Box
            sx={{
              alignSelf: 'flex-start',
              px: 1.5,
              py: 0.5,
              border: '1px solid rgba(144, 238, 144, 0.5)',
              borderRadius: '4px',
              background: 'rgba(60, 120, 60, 0.15)',
            }}
          >
            <Typography
              sx={{
                color: '#90EE90',
                fontSize: '95%',
              }}
            >
              {t('{tier} with {name}: {pct}% off', {
                tier: t(reputationTierToName[reputationTier], {}, 'reputationTier'),
                name: t(building.reputationName),
                pct: Math.round(reputationDiscount * 100),
              })}
            </Typography>
          </Box>
        )}

        <Box
          sx={{
            flexGrow: 1,
            minHeight: 0,
            overflowY: 'auto',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'flex-start',
            alignContent: 'flex-start',
            gap: 1.5,
            p: 1,
          }}
        >
          {ownedShards.length === 0 ? (
            <Typography
              sx={{
                textAlign: 'center',
                m: 'auto',
              }}
            >
              <i>{t('You have no uncut shards.')}</i>
            </Typography>
          ) : (
            ownedShards.map((s) => {
              const count = selection[s.state.name] ?? 0;
              const isSelected = count > 0;
              const rowCost = count * s.unitCost;
              const rowAfford = inventory.money >= rowCost;
              return (
                <Box
                  key={s.state.name}
                  sx={{
                    width: '180px',
                    borderRadius: '4px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 0.5,
                    p: 1,
                  }}
                  style={{
                    background: isSelected ? 'rgba(0,0,0,0.25)' : 'rgba(0,0,0,0.1)',
                    border: isSelected
                      ? `2px outset ${rarityToColour[s.rarity]}`
                      : '2px solid transparent',
                  }}
                >
                  <Typography
                    style={{
                      color: rarityToColour[s.rarity],
                    }}
                    sx={{
                      fontWeight: 600,
                      fontSize: '95%',
                      textAlign: 'center',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      lineHeight: 1.2,
                      minHeight: '2.4em',
                    }}
                  >
                    {t(s.item.displayName ?? s.item.name)}
                  </Typography>

                  <ItemComponent item={{ ...s.item, stacks: s.state.stacks }} equipped={false} />

                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 0.5,
                      mt: 0.5,
                    }}
                  >
                    <Diamond
                      sx={{
                        strokeWidth: '1px',
                        fontSize: '110%',
                      }}
                      style={{
                        color: rowAfford || !isSelected ? 'gold' : '#ff8080',
                        stroke: getIconStroke(theme),
                      }}
                    />
                    <Typography
                      style={{
                        color: rowAfford || !isSelected ? 'white' : '#ff8080',
                      }}
                      sx={{
                        fontWeight: 600,
                      }}
                    >
                      {formatNumber(s.unitCost)}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 0.5,
                      mt: 0.5,
                      width: '100%',
                    }}
                  >
                    <GameButton
                      onClick={() => setCount(s.state.name, Math.max(0, count - 1))}
                      disabled={count <= 0}
                      sx={{ minWidth: '32px', py: 0 }}
                    >
                      -
                    </GameButton>
                    <NumericField
                      currentValue={'' + count}
                      onNumericChange={(value) => {
                        const parsed = parseInt(value, 10);
                        if (isNaN(parsed)) {
                          return;
                        }
                        setCount(s.state.name, Math.min(s.state.stacks, Math.max(0, parsed)));
                      }}
                      numericType="integer"
                      variant="standard"
                      slotProps={{
                        htmlInput: {
                          style: {
                            textAlign: 'center',
                            fontWeight: 600,
                            fontSize: '115%',
                            padding: 0,
                            color: isSelected ? 'gold' : 'lightgrey',
                            minWidth: '24px',
                          },
                          inputMode: 'numeric',
                        },
                      }}
                      sx={{
                        minWidth: '40px',
                        '& .MuiInput-underline:before': {
                          borderBottomColor: 'transparent',
                        },
                        '& .MuiInput-underline:hover:before': {
                          borderBottomColor: 'transparent',
                        },
                      }}
                      onClick={(e) => e.stopPropagation()}
                      onFocus={(e) => e.target.select()}
                    />
                    <GameButton
                      onClick={() => setCount(s.state.name, Math.min(s.state.stacks, count + 1))}
                      disabled={count >= s.state.stacks}
                      sx={{ minWidth: '32px', py: 0 }}
                    >
                      +
                    </GameButton>
                  </Box>
                  <GameButton
                    onClick={() => {
                      // Per-shard Max sets ONLY this row to the most the
                      // player can pay for, leaving every other shard's
                      // selection alone. For a balanced cut across every
                      // shard, use Select All above, which runs the
                      // round-robin distributor. Clear (count == stacks)
                      // still zeroes just this row.
                      if (count >= s.state.stacks) {
                        setCount(s.state.name, 0);
                      } else {
                        setCount(s.state.name, maxAffordableForShard(s.unitCost, s.state.stacks));
                      }
                    }}
                    sx={{ py: 0, width: '100%' }}
                  >
                    {count >= s.state.stacks ? t('Clear') : t('Max')}
                  </GameButton>
                </Box>
              );
            })
          )}
        </Box>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
            flexShrink: 0,
            borderTop: '1px solid rgba(255,255,255,0.15)',
            pt: 1.5,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 0.25,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <Typography
                sx={{
                  fontWeight: 600,
                }}
              >
                {t('Selected:')}
              </Typography>
              <Typography sx={{ color: 'gold', fontWeight: 600 }}>{totalSelected}</Typography>
            </Box>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
              }}
            >
              <Typography
                style={{
                  color: canAfford ? 'white' : '#ff8080',
                }}
                sx={{
                  fontWeight: 600,
                }}
              >
                {t('Total:')}
              </Typography>
              <Diamond
                sx={{
                  strokeWidth: '1px',
                  fontSize: '110%',
                }}
                style={{
                  color: canAfford ? 'gold' : '#ff8080',
                  stroke: getIconStroke(theme),
                }}
              />
              <Typography
                style={{
                  color: canAfford ? 'white' : '#ff8080',
                }}
                sx={{
                  fontWeight: 600,
                }}
              >
                {formatNumber(totalCost)}
              </Typography>
            </Box>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
              }}
            >
              <Typography sx={{ color: 'lightgrey', fontSize: '90%' }}>{t('You have:')}</Typography>
              <Diamond
                sx={{
                  color: 'gold',
                  strokeWidth: '1px',
                  fontSize: '95%',
                }}
                style={{
                  stroke: getIconStroke(theme),
                }}
              />
              <Typography sx={{ color: 'lightgrey', fontSize: '90%' }}>
                {formatNumber(inventory.money)}
              </Typography>
            </Box>
          </Box>
          <Box
            sx={{
              display: 'flex',
              gap: 1,
            }}
          >
            <GameButton onClick={onClose}>{t('Cancel')}</GameButton>
            <GameButton onClick={cut} disabled={cutDisabled}>
              {t('Cut', undefined, 'jadeCutter')}
            </GameButton>
          </Box>
        </Box>
      </Box>
    </GameDialog>
  );
};
