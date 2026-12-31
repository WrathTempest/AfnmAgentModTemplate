import { cssVariableStyle, inlineCssLength, inlineDimension } from '../../util/inlineStyles';
import React, { useMemo } from 'react';
import { partition } from 'lodash';
import { Box, IconButton, Typography } from '@mui/material';
import { Favorite, FavoriteBorder } from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { PillarShardItem, PillarPatternItem, PendingReward } from '../../types';
import ItemComponent from '../../components/game/ItemComponent';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { PillarShardTooltip } from '../../components/tooltip/PillarShardTooltip';
import { PillarPatternTooltip } from '../../components/tooltip/PillarPatternTooltip';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { pillarGridShardList } from '../../data/tutorial/tutorialIds';
import { t } from '../../util/translation';
import { Realm, realms } from '../../types/realm';
import { getDelveRewardPool } from '../../data/soulShardDelve/rewardPools/allDelveRewardPools';
import { useStickyState } from '../../components/hooks/useStickyState';
import { ShardInventoryFilters } from './ShardInventoryFilters';
import { ShardInventoryPorts } from './ShardInventoryPorts';
import {
  ShardConnectionFilterState,
  emptyConnectionFilters,
  matchesShardConnections,
} from './shardConnectionMatching';
import { ShardConnectionFilters } from './ShardConnectionFilters';
import {
  EncounterCategory,
  RewardCategory,
  encounterCategoryOrder,
  pillarCategoryOrder,
  getShardEncounterCategories,
  getShardRewardCategories,
  rewardCategoryOrder,
} from './shardFilterCategories';
import type { AppDispatch, RootState } from '../../store';
import { toggleFavoriteItem } from '../../store/slices/inventorySlice';
import { getItemKey } from '../../util/itemMatching';
import { usePlaySfx } from '../../components/audio/usePlaySfx';

// ─── Filter persistence ───────────────────────────────────────────────────
// Filter state is persisted across mounts (and across game launches) so the
// player's selections survive the dive's grid → run → grid cycle and any
// later revisit. Without this the panel re-initialised to defaults every
// time the player entered or exited a delve.
interface ShardInventoryFilterState {
  connections?: ShardConnectionFilterState;
  nameFilter: string;
  realmFilter: Realm | 'all';
  onlyStability: boolean;
  sortBy: 'default' | 'qitherAbsorption' | 'stability';
  inputQitherFilter: number | 'all';
  hideAtLimit: boolean;
  encounterFilters: EncounterCategory[];
  rewardFilters: RewardCategory[];
}

const DEFAULT_FILTER_STATE: ShardInventoryFilterState = {
  nameFilter: '',
  realmFilter: 'all',
  onlyStability: false,
  sortBy: 'default',
  inputQitherFilter: 'all',
  hideAtLimit: false,
  encounterFilters: [],
  rewardFilters: [],
};

interface ShardInventoryPanelProps {
  availableShards: PillarShardItem[];
  availablePatterns?: PillarPatternItem[];
  canUsePatterns?: Set<string>;
  placedShardCounts: Record<string, number>;
  onSelectShard: (shard: PillarShardItem) => void;
  onSelectPattern?: (pattern: PillarPatternItem) => void;
  shardRows: number;
  disabled?: boolean;
  selectedShardName?: string;
  selectedPatternName?: string;
  hideVariantIndicator?: boolean;
  categoryTitles?: Partial<
    Record<'qitherSources' | 'essenceAbsorption' | 'qitherChanneling', string>
  >;
  /** Player's current realm. Drives which data source the encounter filter
   *  reads so LF and PC data never leak into each other (issue #9486). */
  playerRealm: Realm;
  /** Show the realm filter (delve grids only, where shards span multiple realms). */
  showRealmFilter?: boolean;
  /** Show the "gives stability" filter (pillar grids only). */
  showStabilityFilter?: boolean;
  /** When true, expose entries as keyboard-focusable buttons (screen-reader mode). */
  accessibilityMode?: boolean;
}

export const ShardInventoryPanel: React.FC<ShardInventoryPanelProps> = ({
  availableShards,
  availablePatterns,
  canUsePatterns,
  placedShardCounts,
  onSelectShard,
  onSelectPattern,
  shardRows: _shardRows,
  disabled = false,
  selectedShardName,
  selectedPatternName,
  hideVariantIndicator = false,
  categoryTitles,
  playerRealm,
  showRealmFilter = false,
  showStabilityFilter = false,
  accessibilityMode = false,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const favoritedItems = useSelector((state: RootState) => state.inventory.favoritedItems ?? []);

  // ─── Filter state ───
  // Persisted across delves and game launches so the player's last filter
  // selections stick instead of resetting every time the panel re-mounts.
  const [filters, setFilters] = useStickyState<ShardInventoryFilterState>(
    DEFAULT_FILTER_STATE,
    'shardInventoryFilters.v1',
  );
  const [detailed, setDetailed] = useStickyState(false, 'shardInventoryDetailed.v1');
  const {
    connections = emptyConnectionFilters,
    nameFilter,
    realmFilter,
    onlyStability,
    sortBy = 'default',
    inputQitherFilter,
    hideAtLimit,
    encounterFilters,
    rewardFilters,
  } = filters;
  const setNameFilter = (value: string) => setFilters((prev) => ({ ...prev, nameFilter: value }));
  const setRealmFilter = (value: Realm | 'all') =>
    setFilters((prev) => ({ ...prev, realmFilter: value }));
  const setOnlyStability = (value: boolean) =>
    setFilters((prev) => ({ ...prev, onlyStability: value }));
  const setSortBy = (value: ShardInventoryFilterState['sortBy']) =>
    setFilters((prev) => ({ ...prev, sortBy: value }));
  const setInputQitherFilter = (value: number | 'all') =>
    setFilters((prev) => ({ ...prev, inputQitherFilter: value }));
  const setHideAtLimit = (value: boolean) =>
    setFilters((prev) => ({ ...prev, hideAtLimit: value }));
  const setEncounterFilters = (value: EncounterCategory[]) =>
    setFilters((prev) => ({ ...prev, encounterFilters: value }));
  const setRewardFilters = (value: RewardCategory[]) =>
    setFilters((prev) => ({ ...prev, rewardFilters: value }));

  const isAbsorber = (shard: PillarShardItem) =>
    Boolean(shard.inputs && !shard.output && !shard.portal);

  const isShardAtMaxLimit = (shard: PillarShardItem) => {
    const placedCount = placedShardCounts[shard.name] || 0;
    return Boolean(
      (shard.maxInstances && placedCount >= shard.maxInstances) ||
      (!shard.inputs && !shard.portal && placedCount >= 1),
    );
  };

  // Realm dropdown options: distinct concrete realms present in the inventory.
  const realmOptions = useMemo(() => {
    const present = new Set<Realm>();
    availableShards.forEach((shard) => {
      if (shard.realm !== 'any') present.add(shard.realm);
    });
    return realms.filter((realm) => present.has(realm));
  }, [availableShards]);

  // Input-qither options: distinct bottom-input values amongst absorber shards.
  const inputQitherOptions = useMemo(() => {
    const present = new Set<number>();
    availableShards.forEach((shard) => {
      if (isAbsorber(shard) && typeof shard.inputs?.bottom === 'number') {
        present.add(shard.inputs.bottom);
      }
    });
    return Array.from(present).sort((a, b) => a - b);
  }, [availableShards]);

  // Pillars use effect categories. Delves use the encounter categories present
  // in the inventory, without mixing the two realms' shard effects (issue #9486).
  const encounterOptions = useMemo<EncounterCategory[]>(() => {
    if (playerRealm === 'pillarCreation') return pillarCategoryOrder;
    const present = new Set<EncounterCategory>();
    availableShards.forEach((shard) => {
      getShardEncounterCategories(shard, playerRealm).forEach((c) => present.add(c));
    });
    return encounterCategoryOrder.filter((c) => present.has(c));
  }, [availableShards, playerRealm]);

  const activeEncounterFilters = encounterFilters.filter((category) =>
    encounterOptions.includes(category),
  );

  // Reward pool categories: distinct categories present in any shard's reward steps.
  // LF-only. PC shards' delve config is bookkeeping only, so its reward steps are
  // not surfaced in PC play and the filter UI must not appear there. An empty
  // rewardOptions hides the section in ShardInventoryFilters (issue #9486).
  const rewardOptions = useMemo<RewardCategory[]>(() => {
    if (playerRealm !== 'lifeFlourishing') return [];
    const present = new Set<RewardCategory>();
    availableShards.forEach((shard) => {
      if (!shard.delveRoomConfig) return;
      const rewards: PendingReward[] = [];
      shard.delveRoomConfig.steps.forEach((step) => {
        if (step.kind === 'reward') rewards.push(...step.rewards);
      });
      getShardRewardCategories(rewards).forEach((c) => present.add(c));
    });
    return rewardCategoryOrder.filter((c) => present.has(c));
  }, [availableShards, playerRealm]);

  const hasActiveFilters =
    connections.inputs !== null ||
    connections.output !== null ||
    connections.inputDirections.length > 0 ||
    connections.outputDirections.length > 0 ||
    nameFilter.trim() !== '' ||
    realmFilter !== 'all' ||
    onlyStability ||
    sortBy !== 'default' ||
    inputQitherFilter !== 'all' ||
    hideAtLimit ||
    activeEncounterFilters.length > 0 ||
    rewardFilters.length > 0;

  const clearFilters = () => {
    setFilters(DEFAULT_FILTER_STATE);
  };

  const matchesFilters = (shard: PillarShardItem): boolean => {
    if (!matchesShardConnections(shard, connections)) return false;
    const query = nameFilter.trim().toLowerCase();
    if (query) {
      const nameMatches = t(shard.displayName ?? shard.name)
        .toLowerCase()
        .includes(query);
      // Also match against any remnant the shard grants, so the player can search by
      // the pool name (e.g. "Pulse" → shards granting a "Pulse Essence" remnant).
      const remnantMatches =
        shard.delveRoomConfig?.steps.some((step) => {
          if (step.kind !== 'reward') return false;
          return step.rewards.some((reward) => {
            const pool = getDelveRewardPool(reward.pool);
            if (!pool) return false;
            if (t(pool.displayName).toLowerCase().includes(query)) return true;
            return pool.items.some((item) => item.name.toLowerCase().includes(query));
          });
        }) ?? false;
      if (!nameMatches && !remnantMatches) return false;
    }
    // Realm filter is delve-only. 'any'-realm shards always pass.
    if (showRealmFilter && realmFilter !== 'all') {
      if (shard.realm !== realmFilter && shard.realm !== 'any') return false;
    }
    // Stability filter is pillar-only.
    if (showStabilityFilter && onlyStability && !(shard.stability && shard.stability > 0)) {
      return false;
    }
    // Input-qither filter only constrains absorbers (looking at the bottom input).
    if (
      inputQitherFilter !== 'all' &&
      isAbsorber(shard) &&
      shard.inputs?.bottom !== inputQitherFilter
    ) {
      return false;
    }
    if (hideAtLimit && isShardAtMaxLimit(shard)) return false;
    // Encounter filter: shard matches if it has at least one of the selected
    // categories for the player's realm. The realm-scoped helper returns the
    // empty set for shards with no contribution in this realm, so they fall
    // through to the early return below.
    if (activeEncounterFilters.length > 0) {
      const cats = getShardEncounterCategories(shard, playerRealm);
      if (!activeEncounterFilters.some((c) => cats.includes(c))) return false;
    }
    // Reward filter: LF-only. PC shards' delve config is bookkeeping only and
    // its reward steps are not meaningful in PC, so the filter never gates PC
    // shards even if stale state carries non-empty rewardFilters (issue #9486).
    if (rewardFilters.length > 0 && playerRealm === 'lifeFlourishing') {
      if (!shard.delveRoomConfig) return false;
      const rewards: PendingReward[] = [];
      shard.delveRoomConfig.steps.forEach((step) => {
        if (step.kind === 'reward') rewards.push(...step.rewards);
      });
      const cats = getShardRewardCategories(rewards);
      if (!rewardFilters.some((c) => cats.includes(c))) return false;
    }
    return true;
  };

  const filteredShards = availableShards.filter(matchesFilters);

  const filteredPatterns = useMemo(() => {
    if (!availablePatterns) return availablePatterns;
    const query = nameFilter.trim().toLowerCase();
    if (!query) return availablePatterns;
    return availablePatterns.filter((pattern) =>
      t(pattern.displayName ?? pattern.name)
        .toLowerCase()
        .includes(query),
    );
  }, [availablePatterns, nameFilter]);

  const [favouriteShards, otherShards] = partition(filteredShards, (shard) =>
    favoritedItems.includes(getItemKey(shard)),
  );
  const qitherSources = otherShards.filter(
    (shard) => !shard.inputs && shard.output && !shard.portal,
  );
  const essenceShards = otherShards.filter(
    (shard) => shard.inputs && !shard.output && !shard.portal,
  );
  const qitherShards = otherShards.filter(
    (shard) => (shard.inputs && shard.output) || shard.portal,
  );

  const sortByStability = (a: PillarShardItem, b: PillarShardItem) =>
    (b.stability ?? 0) - (a.stability ?? 0) ||
    t(a.displayName ?? a.name).localeCompare(t(b.displayName ?? b.name));
  const sortByInputQither = (a: PillarShardItem, b: PillarShardItem) =>
    (a.inputs?.bottom ?? 0) - (b.inputs?.bottom ?? 0) ||
    t(a.displayName ?? a.name).localeCompare(t(b.displayName ?? b.name));

  if (showStabilityFilter && sortBy === 'stability') {
    favouriteShards.sort(sortByStability);
    qitherSources.sort(sortByStability);
    essenceShards.sort(sortByStability);
    qitherShards.sort(sortByStability);
  } else if (showStabilityFilter && sortBy === 'qitherAbsorption') {
    favouriteShards.sort(sortByInputQither);
    essenceShards.sort(sortByInputQither);
  }

  // Calculate blank tiles to complete rows (3 items per row)
  const calculateBlankTiles = (shardCount: number, minRows = 3) => {
    const itemsPerRow = 3;
    const currentRows = Math.ceil(shardCount / itemsPerRow);
    const targetRows = Math.max(minRows, currentRows);
    return Math.max(0, targetRows * itemsPerRow - shardCount);
  };

  const qitherSourceBlankTiles = calculateBlankTiles(qitherSources.length, 1);
  const essenceBlankTiles = calculateBlankTiles(essenceShards.length, 3);
  const qitherBlankTiles = calculateBlankTiles(qitherShards.length, 0); // Just complete the current rows, no minimum

  // Common styles

  const renderShardItem = (e: PillarShardItem) => {
    const placedCount = placedShardCounts[e.name] || 0;
    const isAtMaxLimit = isShardAtMaxLimit(e);
    const hasMultipleVariants = e.variants && e.variants.length > 1;
    const isSelected = selectedShardName === e.name;
    const itemKey = getItemKey(e);
    const isFavorited = favoritedItems.includes(itemKey);
    const interactable = !disabled && !isAtMaxLimit;
    const shardAriaLabel = `${t(e.displayName ?? e.name)}${isSelected ? ', selected' : ''}${
      isAtMaxLimit ? ', limit reached' : ''
    }`;

    return (
      <GameTooltip key={e.name} provider={() => <PillarShardTooltip item={e} />}>
        <Box
          role={accessibilityMode ? 'button' : undefined}
          tabIndex={accessibilityMode ? (interactable ? 0 : -1) : undefined}
          aria-label={accessibilityMode ? shardAriaLabel : undefined}
          aria-pressed={accessibilityMode ? isSelected : undefined}
          aria-disabled={accessibilityMode ? !interactable || undefined : undefined}
          data-controller-favourite-label={isFavorited ? t('Unfavourite') : t('Favourite')}
          onKeyDown={
            accessibilityMode
              ? (ev) => {
                  if (!interactable) return;
                  if (ev.key === 'Enter' || ev.key === ' ') {
                    ev.preventDefault();
                    onSelectShard(e);
                  }
                }
              : undefined
          }
          style={cssVariableStyle({
            opacity: disabled ? 0.3 : isAtMaxLimit ? 0.4 : 1,
            cursor: disabled || isAtMaxLimit ? 'not-allowed' : 'pointer',
            '--afnm-cascade-shardinventorypanel-2-0': disabled ? 'none' : 'auto',
          })}
          data-afnm-shardinventorypanel-style-3-0={isSelected ? 'true' : 'false'}
          sx={{
            position: 'relative',

            '@media (hover: hover)': {
              'html:not([data-controller-active="true"]) &:hover [data-controller-favourite]': {
                opacity: 1,
                pointerEvents: 'auto',
              },
            },
            '&:focus-visible': {
              outline: '2px solid #ffd54a',
              outlineOffset: '2px',
            },

            '&:where([data-afnm-shardinventorypanel-style-3-0="true"])::after': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(255, 215, 0, 0.35)',
              pointerEvents: 'none',
              zIndex: 20,
            },

            pointerEvents: 'var(--afnm-cascade-shardinventorypanel-2-0)',
          }}
        >
          <IconButton
            data-controller-ignore
            data-controller-favourite
            aria-label={isFavorited ? t('Unfavourite') : t('Favourite')}
            aria-pressed={isFavorited}
            disabled={disabled}
            size="small"
            tabIndex={accessibilityMode ? 0 : -1}
            onKeyDown={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation();
              dispatch(toggleFavoriteItem(itemKey));
              playSfx(isFavorited ? 'RemoveItem' : 'SelectItem');
            }}
            sx={{
              position: 'absolute',
              opacity: 0,
              pointerEvents: 'none',
              top: 2,
              left: 2,
              zIndex: 22,
              p: '2px',
              color: isFavorited ? 'gold' : 'rgba(255,255,255,0.65)',
              background: 'rgba(0,0,0,0.55)',
              '&:hover': { background: 'rgba(0,0,0,0.8)' },
              '& .MuiSvgIcon-root': { fontSize: '16px' },
            }}
          >
            {isFavorited ? <Favorite /> : <FavoriteBorder />}
          </IconButton>
          <ItemComponent
            item={e}
            hideFavouriteOverlay
            equipped={false}
            onClick={() => {
              if (!disabled && !isAtMaxLimit) {
                onSelectShard(e);
              }
            }}
          />
          {detailed && !accessibilityMode && <ShardInventoryPorts shard={e} />}
          {hasMultipleVariants && !hideVariantIndicator && (
            <Box
              sx={{
                position: 'absolute',
                top: 4,
                right: 4,
                width: 14,
                height: 14,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                border: '1px solid rgba(255,255,255,0.9)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                pointerEvents: 'none',
                zIndex: 11,
              }}
              title={t('Has multiple variants')}
            >
              <Typography sx={{ fontSize: 8, fontWeight: 'bold', color: 'white', lineHeight: 1 }}>
                ⚡
              </Typography>
            </Box>
          )}
          {((e.maxInstances && placedCount > 0) || (!e.inputs && !e.portal && placedCount > 0)) && (
            <Typography
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                fontSize: '20px',
                fontWeight: 'bold',
                textShadow:
                  '-1px 1px 0 black, 1px 1px 0 black, 1px -1px 0 black, -1px -1px 0 black',
                pointerEvents: 'none',
                zIndex: 10,
              }}
              style={{
                color: isAtMaxLimit ? '#ff6b6b' : '#00ff00',
              }}
            >
              {t('{placedCount}/{maxInstances}', {
                placedCount: placedCount,
                maxInstances: e.maxInstances || 1,
              })}
            </Typography>
          )}
        </Box>
      </GameTooltip>
    );
  };

  const renderBlankTiles = (count: number, prefix: string) =>
    Array.from({ length: count }).map((_, i) => (
      <Box
        key={`${prefix}-blank-${i}`}
        sx={{
          width: '75px',
          height: '75px',
          border: '1px solid rgba(255,255,255,0.1)',
          background: 'rgba(255,255,255,0.05)',
          pointerEvents: 'none',
        }}
      />
    ));

  const renderPatternItem = (pattern: PillarPatternItem) => {
    const isSelected = selectedPatternName === pattern.name;
    const canUse = !canUsePatterns || canUsePatterns.has(pattern.name);
    const interactable = !disabled && canUse;
    const patternAriaLabel = `${t(pattern.displayName ?? pattern.name)}, schema${
      isSelected ? ', selected' : ''
    }${!canUse ? ', unavailable' : ''}`;
    return (
      <GameTooltip key={pattern.name} provider={() => <PillarPatternTooltip item={pattern} />}>
        <Box
          role={accessibilityMode ? 'button' : undefined}
          tabIndex={accessibilityMode ? (interactable ? 0 : -1) : undefined}
          aria-label={accessibilityMode ? patternAriaLabel : undefined}
          aria-pressed={accessibilityMode ? isSelected : undefined}
          aria-disabled={accessibilityMode ? !interactable || undefined : undefined}
          onKeyDown={
            accessibilityMode
              ? (ev) => {
                  if (!interactable) return;
                  if (ev.key === 'Enter' || ev.key === ' ') {
                    ev.preventDefault();
                    onSelectPattern?.(pattern);
                  }
                }
              : undefined
          }
          style={cssVariableStyle({
            opacity: disabled ? 0.3 : canUse ? 1 : 0.4,
            cursor: disabled || !canUse ? 'not-allowed' : 'pointer',
            '--afnm-cascade-shardinventorypanel-10-0': disabled ? 'none' : 'auto',
          })}
          data-afnm-shardinventorypanel-style-11-0={isSelected ? 'true' : 'false'}
          sx={{
            position: 'relative',

            '&:focus-visible': {
              outline: '2px solid #ffd54a',
              outlineOffset: '2px',
            },

            '&:where([data-afnm-shardinventorypanel-style-11-0="true"])::after': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(255, 215, 0, 0.35)',
              pointerEvents: 'none',
              zIndex: 20,
            },

            pointerEvents: 'var(--afnm-cascade-shardinventorypanel-10-0)',
          }}
        >
          <ItemComponent
            item={pattern}
            equipped={false}
            onClick={() => {
              if (!disabled) {
                onSelectPattern?.(pattern);
              }
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              top: 4,
              right: 4,
              width: 14,
              height: 14,
              borderRadius: '2px',
              background: 'linear-gradient(135deg, #edac07 0%, #8b6914 100%)',
              border: '1px solid rgba(255,255,255,0.9)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
              zIndex: 11,
            }}
          >
            <Typography sx={{ fontSize: 8, fontWeight: 'bold', color: 'white', lineHeight: 1 }}>
              ⊞
            </Typography>
          </Box>
        </Box>
      </GameTooltip>
    );
  };

  const renderShardSection = (
    title: string,
    shards: PillarShardItem[],
    blankCount: number,
    blankPrefix: string,
    showTutorial = false,
  ) => {
    if (shards.length === 0) return null;

    const titleComponent = (
      <Typography
        sx={{
          color: 'white',
          fontFamily: 'fancyFont',
          fontSize: '180%',
          textShadow: '-1px 1px 0 black, 1px 1px 0 black, 1px -1px 0 black, -1px -1px 0 black',
          mb: 1,
          textAlign: 'center',
        }}
        style={{
          width: inlineCssLength(inlineDimension(75 * 3 + 3 * 3)),
        }}
      >
        {title}
      </Typography>
    );

    return (
      <Box
        sx={{
          mb: 3,
        }}
      >
        {showTutorial ? (
          <TutorialWrapper elementId={pillarGridShardList}>{titleComponent}</TutorialWrapper>
        ) : (
          titleComponent
        )}
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '3px',
          }}
          style={{
            width: inlineCssLength(inlineDimension(75 * 3 + 3 * 3)),
          }}
        >
          {shards.map(renderShardItem)}
          {renderBlankTiles(blankCount, blankPrefix)}
        </Box>
      </Box>
    );
  };

  const renderPatternSection = () => {
    if (!filteredPatterns || filteredPatterns.length === 0) return null;
    const blankCount = calculateBlankTiles(filteredPatterns.length, 1);
    return (
      <Box
        sx={{
          mb: 3,
        }}
      >
        <Typography
          sx={{
            color: 'white',
            fontFamily: 'fancyFont',
            fontSize: '180%',
            textShadow: '-1px 1px 0 black, 1px 1px 0 black, 1px -1px 0 black, -1px -1px 0 black',
            mb: 1,
            textAlign: 'center',
          }}
          style={{
            width: inlineCssLength(inlineDimension(75 * 3 + 3 * 3)),
          }}
        >
          {t('Pillar Schemas')}
        </Typography>
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '3px',
          }}
          style={{
            width: inlineCssLength(inlineDimension(75 * 3 + 3 * 3)),
          }}
        >
          {filteredPatterns.map(renderPatternItem)}
          {renderBlankTiles(blankCount, 'pattern')}
        </Box>
      </Box>
    );
  };

  // Show fallback if no shards and no patterns
  if (availableShards.length === 0 && (!availablePatterns || availablePatterns.length === 0)) {
    return (
      <>
        <TutorialWrapper elementId={pillarGridShardList}>
          <Typography
            sx={{
              position: 'absolute',
              top: 25,
              left: 90,
              color: 'white',
              fontFamily: 'fancyFont',
              fontSize: '200%',
              textShadow: '-1px 1px 0 black, 1px 1px 0 black, 1px -1px 0 black, -1px -1px 0 black',
            }}
          >
            {t('Shards')}
          </Typography>
        </TutorialWrapper>
        <Box
          sx={{
            position: 'absolute',
            top: 75,
            left: 50,
            maxHeight: 'calc(100vh - 100px)',
            zIndex: 1,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '3px',
            }}
            style={{
              width: inlineCssLength(inlineDimension(75 * 3 + 3 * 3)),
            }}
          >
            {renderBlankTiles(9, 'empty')}
          </Box>
        </Box>
      </>
    );
  }

  const noFilteredResults =
    favouriteShards.length === 0 &&
    qitherSources.length === 0 &&
    essenceShards.length === 0 &&
    qitherShards.length === 0 &&
    (!filteredPatterns || filteredPatterns.length === 0);

  return (
    <>
      <Box
        data-controller-region="shard-inventory"
        data-controller-axis="vertical"
        onMouseDown={(e) => !disabled && e.stopPropagation()}
        onClick={(e) => !disabled && e.stopPropagation()}
        onMouseMove={(e) => !disabled && e.stopPropagation()}
        sx={{
          position: 'absolute',
          top: 25,
          left: 50,
          zIndex: 1,
          background: 'rgba(0, 0, 0, 0.4)',
          maxHeight: 'calc(100vh - 50px)',
          overflowY: 'auto',
          overflowX: 'hidden',
          '&::-webkit-scrollbar': {
            width: '5px',
          },
          '&::-webkit-scrollbar-track': {
            background: 'rgba(0, 0, 0, 0.1)',
            borderRadius: '4px',
          },
          '&::-webkit-scrollbar-thumb': {
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '4px',
            '&:hover': {
              background: 'rgba(255, 255, 255, 0.3)',
            },
          },
        }}
        style={{
          opacity: disabled ? 0.3 : 1,
          pointerEvents: disabled ? 'none' : 'auto',
        }}
      >
        <ShardInventoryFilters
          connectionControls={
            availableShards.length > 0 ? (
              <ShardConnectionFilters
                shards={availableShards}
                filters={connections}
                onChange={(value) => setFilters((prev) => ({ ...prev, connections: value }))}
              />
            ) : undefined
          }
          detailed={detailed}
          setDetailed={setDetailed}
          nameFilter={nameFilter}
          setNameFilter={setNameFilter}
          showRealmFilter={showRealmFilter}
          realmFilter={realmFilter}
          setRealmFilter={setRealmFilter}
          realmOptions={realmOptions}
          showStabilityFilter={showStabilityFilter}
          onlyStability={onlyStability}
          setOnlyStability={setOnlyStability}
          sortBy={sortBy}
          setSortBy={setSortBy}
          inputQitherOptions={inputQitherOptions}
          inputQitherFilter={inputQitherFilter}
          setInputQitherFilter={setInputQitherFilter}
          hideAtLimit={hideAtLimit}
          setHideAtLimit={setHideAtLimit}
          encounterOptions={encounterOptions}
          encounterFilters={activeEncounterFilters}
          setEncounterFilters={setEncounterFilters}
          rewardOptions={rewardOptions}
          rewardFilters={rewardFilters}
          setRewardFilters={setRewardFilters}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={clearFilters}
        />
        {noFilteredResults ? (
          <Typography
            sx={{
              color: 'white',
              fontFamily: 'fancyFont',
              fontSize: '140%',
              textShadow: '-1px 1px 0 black, 1px 1px 0 black, 1px -1px 0 black, -1px -1px 0 black',
              textAlign: 'center',
              mt: 2,
            }}
            style={{
              width: inlineCssLength(inlineDimension(75 * 3 + 3 * 3)),
            }}
          >
            {t('No shards match your filters')}
          </Typography>
        ) : null}
        {renderShardSection(
          t('Favourites', {}, 'favourites'),
          favouriteShards,
          calculateBlankTiles(favouriteShards.length, 0),
          'favourite',
          essenceShards.length === 0,
        )}
        {renderPatternSection()}
        {renderShardSection(
          categoryTitles?.qitherSources ?? t('Qither Sources'),
          qitherSources,
          qitherSourceBlankTiles,
          'source',
        )}
        {renderShardSection(
          categoryTitles?.essenceAbsorption ?? t('Qither Absorption'),
          essenceShards,
          essenceBlankTiles,
          'essence',
          true,
        )}
        {renderShardSection(
          categoryTitles?.qitherChanneling ?? t('Qither Channeling'),
          qitherShards,
          qitherBlankTiles,
          'qither',
        )}
      </Box>
    </>
  );
};
