import { addMetric } from '../../util/playerMetrics';
import { BarChart, List, Person, PlayCircleOutlined, Visibility } from '@mui/icons-material';
import { Avatar, Badge, Box, Typography, IconButton } from '@mui/material';
import { useEffect, useMemo, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { CurrentCombatState } from '../../types/combat';
import { getCombatUsageSample } from '../../util/combatUsageBias';
import { recordCombatUsage } from '../../store/slices/gameDataSlice';
import { GameDialog } from '../../components/game/GameDialog';
import ItemComponent from '../../components/game/ItemComponent';
import { GameButton } from '../../components/mui/GameButton';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import type { AppDispatch, RootState } from '../../store';
import { advanceDays } from '../../store/slices/calendarSlice';
import { cleanupCombat, finishGuidanceTrial } from '../../store/slices/combatSlice';
import { submitGuidanceBuild } from '../../data/guidance/submitGuidanceBuild';
import { completeCombat } from '../../store/slices/event/eventSlice';
import { setFlag, setFlags } from '../../store/slices/gameDataSlice';
import { addItemBatch, removeItem } from '../../store/slices/inventorySlice';
import { recordManifestationConsumption } from '../../store/slices/manifestation/recordManifestationConsumption';
import {
  recordAddQi,
  recordAddBattlesense,
  recordStancesUsedBatch,
} from '../../store/slices/monthSlice';
import { advanceMysticalRegion, failMysticalRegion } from '../../store/slices/mysticalRegionSlice';
import {
  advanceStage,
  failDelve,
  recordDelveCombatDamage,
} from '../../store/slices/soulShardDelveSlice';
import {
  incrementFirmamentProgress,
  resolveIncursion,
  queueIncursionRewards,
} from '../../store/slices/breakthroughSlice';
import { navigateKeepReturn } from '../../store/slices/screenSlice';
import { updatePlayer } from '../../store/slices/playerSlice';
import { completeGuidance, markKill, markRaidComplete } from '../../store/slices/questSlice';
import { markRoundWon, markRoundLost } from '../../store/slices/tournamentSlice';
import { Item, rarities } from '../../types';
import { getFullItem } from '../../util/getFullItem';
import { attemptAddQi } from '../../util/getMaxQi';
import { scalePlayerHpFromCombat } from '../../util/resetPlayerHp';
import { CombatLog } from './CombatLog';
import { CombatLogView } from '../../types/combat';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { CombatCompleteStatsDialog } from './CombatCompleteStatsDialog';
import { CurrentStatsDialog } from './CurrentStatsDialog';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { useAnalytics } from '../../components/hooks/analytics/AnalyticsContext';
import { completeRaid } from '../../store/slices/fallenStarSlice';
import { getCombatDropletsGained } from '../../util/getCombatDropletsGained';
import { getMaxQiDroplets } from '../../util/getMaxQiDroplets';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { t } from '../../util/translation';
import { mutateCombatEntity } from '../../util/mutateCombatEntity';
import { applyPersistentCombatBuffs } from '../../util/applyPersistentCombatBuffs';
import {
  applyEquipmentCorruption,
  previewEquipmentCorruption,
} from '../../util/applyEquipmentCorruption';
import { Buff } from '../../types/buff';
import { BuffTooltip } from '../../components/tooltip/BuffTooltip';
import { rehydratePersistentBuff } from '../../util/persistentBuffRegistry';
import { CATEGORY_OUTLINE_COLOUR, getBuffCategory } from '../../util/buffCategory';
import { formationPartFlag } from '../../data/items/combatConsumables/formationParts/formationFlag';
import { CombatItem } from '../../types';
import { analyzeDefeat, selectSuggestionToDisplay } from '../../combat/defeatAnalysis';
import {
  physicalStatistics,
  socialStatistics,
  PhysicalStatistic,
  SocialStatistic,
} from '../../types/stat';
import { PlayerEntity } from '../../types/entity';
import { buildPinnedIngredientMap } from '../../util/buildPinnedIngredientMap';
import PinnedIngredientBadge from '../../components/game/PinnedIngredientBadge';
import { InventoryItemState } from '../../types/reduxState';
import { selectRandomRecovery } from '../../util/selectRandomRecovery';
import { useVictoryDialogVisibility } from './useVictoryDialogVisibility';

const applyPermanentStatChanges = (
  player: PlayerEntity,
  changes: Partial<Record<PhysicalStatistic | SocialStatistic, number>>,
): PlayerEntity => {
  const result = { ...player };
  for (const stat of physicalStatistics) {
    const amount = changes[stat];
    if (amount !== undefined && amount !== 0) {
      result.physicalStats = { ...result.physicalStats };
      result.physicalStats[stat] = (result.physicalStats[stat] ?? 0) + amount;
    }
  }
  for (const stat of socialStatistics) {
    const amount = changes[stat];
    if (amount !== undefined && amount !== 0) {
      result.socialStats = { ...result.socialStats };
      result.socialStats[stat] = (result.socialStats[stat] ?? 0) + amount;
    }
  }
  return result;
};

interface VictoryDialogProps {
  combatState: CurrentCombatState;
  combatLog: CombatLogView;
  exportSignal?: () => AbortSignal;
  onHiddenChange?: (hidden: boolean) => void;
  watchingReplay?: boolean;
  recordingEnabled?: boolean;
  onWatchReplay?: () => void;
}

export const VictoryDialog: React.FC<VictoryDialogProps> = ({
  combatState,
  combatLog,
  exportSignal,
  onHiddenChange,
  recordingEnabled = true,
  watchingReplay,
  onWatchReplay,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const _analytics = useAnalytics();
  const playSfx = usePlaySfx();
  const { hidden, hide } = useVictoryDialogVisibility();
  useEffect(() => {
    onHiddenChange?.(hidden);
  }, [hidden, onHiddenChange]);

  const eventData = useSelector((state: RootState) => state.gameEvent);
  const mysticalRegion = useSelector((state: RootState) => state.mysticalRegion);
  const tournament = useSelector((state: RootState) => state.tournament);
  const soulShardDelve = useSelector((state: RootState) => state.soulShardDelve);

  const gameData = useSelector((state: RootState) => state.gameData);
  const player = useSelector((state: RootState) => state.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const inventory = useSelector((state: RootState) => state.inventory);
  const charactersState = useSelector((state: RootState) => state.characters);
  const actualCombatState = useSelector((state: RootState) => state.combat);
  const guidanceDisciple = useSelector((state: RootState) => {
    const quest = state.quests.quests.find(
      (entry) => entry.name === state.combat.pendingGuidanceTrial?.questName,
    );
    return state.sect.disciples.find((entry) => entry.id === quest?.guidance?.discipleId);
  });
  const screen = useSelector((state: RootState) => state.screen.screen);
  const location = useSelector((state: RootState) => state.location.current);
  const pinnedRecipes = useSelector(
    (state: RootState) => state.characterUiPreferences.recipeFilters.pinnedRecipes,
  );
  const pinnedReforgeItems =
    useSelector((state: RootState) => state.characterUiPreferences.pinnedReforgeItems) ?? [];

  const pinnedIngredientMap = useMemo(
    () => buildPinnedIngredientMap(pinnedRecipes, pinnedReforgeItems, gameData.flags),
    [pinnedRecipes, pinnedReforgeItems, gameData.flags],
  );

  const [showStats, setShowStats] = useState<boolean>(false);
  const [showCombatLogDetailed, setShowCombatLogDetailed] = useState<boolean>(false);
  const [showCurrentStats, setShowCurrentStats] = useState<boolean>(false);

  const combatExitedRef = useRef(false);

  let battlesense = 0;
  if (combatState.kills) {
    const newKills = new Set<string>();
    for (const kill of combatState.kills) {
      if (!gameData.flags['kill' + kill.name] && !newKills.has(kill.name)) {
        battlesense++;
        newKills.add(kill.name);
      }
    }
  }

  const lootMap = new Map<string, number>();
  for (const item of combatState.loot) {
    lootMap.set(item.name, (lootMap.get(item.name) ?? 0) + item.stacks);
  }

  const actualLoot: Item[] = [];
  for (const entry of lootMap.entries()) {
    const item = getFullItem({ name: entry[0], stacks: entry[1] });

    if (
      item.kind === 'trophy' &&
      (inventory.items.find((e) => e.name === item.name) ||
        inventory.storage?.find((e) => e.name === item.name))
    ) {
      continue;
    }

    // Trophies are inherently single-instance items. If multiple drops of the
    // same trophy were generated within a single combat (e.g. via a local map
    // horde at a single-enemy ancestor location), collapse them to a single
    // copy so the player cannot accumulate stacks of a trophy.
    if (item.kind === 'trophy' && item.stacks !== 1) {
      actualLoot.push({ ...item, stacks: 1 });
    } else {
      actualLoot.push(item);
    }
  }
  actualLoot.sort(
    (a, b) =>
      rarities.indexOf(b.rarity) - rarities.indexOf(a.rarity) || a.kind.localeCompare(b.kind),
  );

  const trophyLoot = actualLoot.filter((e) => e.kind === 'trophy');

  // Status of any persistAfterCombat buffs at combat end. Includes both the
  // before/after stacks and the delta. Buffs that ended at zero stacks but
  // were present before are kept so the player sees they were cleared. Read
  // before the writeback fires so we can render the change to the player.
  const persistentBuffChanges = useMemo(() => {
    const combatBuffs = combatState.playerState?.buffs ?? [];
    const monthBuffs = player.player.monthBuffs ?? [];
    const seen = new Set<string>();
    const changes: { buff: Buff; before: number; after: number }[] = [];
    for (const buff of combatBuffs) {
      if (!buff.persistence?.persistAfterCombat) continue;
      seen.add(buff.name);
      const prior = monthBuffs.find((b) => b.name === buff.name);
      const before = prior?.stacks ?? 0;
      const after = Math.max(0, buff.stacks);
      if (after === 0 && before === 0) continue;
      changes.push({
        buff: rehydratePersistentBuff(buff, player.player.realm),
        before,
        after,
      });
    }
    // Catch buffs that were on the player but were fully removed in combat.
    for (const buff of monthBuffs) {
      if (!buff.persistence?.persistAfterCombat) continue;
      if (seen.has(buff.name)) continue;
      if (buff.stacks <= 0) continue;
      changes.push({
        buff: rehydratePersistentBuff(buff, player.player.realm),
        before: buff.stacks,
        after: 0,
      });
    }
    return changes;
  }, [combatState.playerState?.buffs, player.player.monthBuffs]);

  // Solo lifeform (incursion) combat is fought by the manifested figment, so
  // none of the player-side bookkeeping applies to it.
  const isLifeformCombat = combatState.playerState?.entityType === 'Lifeform';

  // Preview the corruption ticks that will be applied at writeback (one entry
  // per debuff, summed across all equipped items that share it). Computed
  // before writeback so the dialog can display the change to the player.
  const corruptionChanges = useMemo(() => {
    if (combatState.trainingMode || combatState.isSpar) return [];
    return previewEquipmentCorruption(player.player, gameData.flags ?? {}, isLifeformCombat);
  }, [
    combatState.trainingMode,
    combatState.isSpar,
    player.player,
    gameData.flags,
    isLifeformCombat,
  ]);

  const qiChangeResult = attemptAddQi(combatState.qi, { ...player.player });

  // The droplet regeneration formula assumes the combat entity is the
  // player. For lifeform (incursion) combat the entity is the manifested
  // figment, so the player's droplet pool is untouched and the formula
  // would otherwise award the player `Math.ceil(playerDroplets / 2)`
  // droplets for a fight they were not present in (issue #6474).
  const dropletsGained = getCombatDropletsGained({
    player: player.player,
    breakthrough,
    playerPreCombatDroplets: player.player.qiDroplets ?? 0,
    entityPostCombatDroplets: combatState.playerState!.stats.qiDroplets ?? 0,
    maxDroplets: getMaxQiDroplets(player.player, breakthrough),
    isLifeformCombat,
    isTrainingMode: !!combatState.trainingMode,
    excessHpDropletsSpent: combatState.playerState!.excessHpDropletsSpent,
  });

  // Calculate formation part recovery from pillTracking
  const playerVariables = getVariablesFromEntity(
    combatState.playerState!,
    combatState.enemyState,
  ).asRecord();
  const formationPartRecovery = Math.floor(playerVariables.formationPartRecovery ?? 0);
  const recoveredFormationParts: {
    key: string;
    item: InventoryItemState;
    count: number;
  }[] = [];

  if (formationPartRecovery > 0 && combatState.pillTracking && !combatState.trainingMode) {
    // Find formation parts in pillTracking and recover up to N total
    let remaining = formationPartRecovery;
    for (const [key, entry] of Object.entries(combatState.pillTracking)) {
      if (remaining <= 0) break;

      const item = getFullItem({ name: entry.name });
      if (item.kind !== 'consumable') continue;

      const combatItem = item as CombatItem;
      const isFormationPart = combatItem.effects?.some(
        (effect) => effect.kind === 'buffSelf' && effect.buff?.flag === formationPartFlag,
      );

      if (isFormationPart) {
        const toRecover = Math.min(entry.stacks, remaining);
        recoveredFormationParts.push({ key, item: entry, count: toRecover });
        remaining -= toRecover;
      }
    }
  }

  // Calculate pill replication from pillTracking.
  const pillReplication = Math.floor(playerVariables.pillReplication ?? 0);
  const recoveredPills = useMemo(() => {
    const recovered: {
      key: string;
      item: InventoryItemState;
      count: number;
    }[] = [];
    if (pillReplication > 0 && combatState.pillTracking && !combatState.trainingMode) {
      const consumedPills: {
        key: string;
        item: InventoryItemState;
        count: number;
      }[] = [];
      for (const [key, entry] of Object.entries(combatState.pillTracking)) {
        const item = getFullItem({ name: entry.name });
        if (item.kind !== 'pill') continue;
        consumedPills.push({ key, item: entry, count: entry.stacks });
      }
      recovered.push(...selectRandomRecovery(consumedPills, pillReplication));
    }
    return recovered;
  }, [combatState.pillTracking, combatState.trainingMode, pillReplication]);

  const totalRecoveredCount = recoveredFormationParts.reduce((sum, p) => sum + p.count, 0);
  const totalRecoveredPills = recoveredPills.reduce((sum, p) => sum + p.count, 0);

  // Analyze defeat and pick one random suggestion
  // combatState.combatLog is pruned each round for performance — use the full log prop
  const [defeatSuggestion] = useState(() =>
    combatState.combatState === 'defeat' && !actualCombatState.pendingGuidanceTrial
      ? selectSuggestionToDisplay(analyzeDefeat({ ...combatState, combatLog }))
      : undefined,
  );

  // Keep this component's rolled pill recovery and defeat suggestion across repeat viewings.
  if (watchingReplay) return null;

  return (
    <GameDialog
      id="combat-victory"
      visuallyHidden={hidden}
      animateEntrance
      showBackdrop
      width="sm"
      height="60vh"
      removePad
      title={combatState.combatState === 'victory' ? t('Victory') : t('Defeat')}
    >
      <Box
        aria-live="assertive"
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          position: 'relative',
          mt: 2,
        }}
      >
        {actualCombatState.combatTitle && (
          <Typography
            sx={{
              fontSize: '150%',
              textAlign: 'center',
              mt: 2,
            }}
          >
            {actualCombatState.combatTitle}
          </Typography>
        )}
        {combatState.trainingMode ? (
          <Box
            sx={{
              flexGrow: 1,
              position: 'relative',
              mt: 2,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            {trophyLoot.length > 0 ? (
              <Box
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                }}
              >
                {trophyLoot.map((e) => (
                  <GameTooltip
                    provider={() => (
                      <ItemTooltip
                        item={e}
                        equipped={undefined}
                        entity={combatState.playerState!}
                        craftingEntity={undefined}
                        player={combatState.player!}
                      />
                    )}
                  >
                    <Box
                      sx={{
                        mt: 1,
                        ml: 1,
                      }}
                    >
                      <ItemComponent item={e} equipped={false} />
                    </Box>
                  </GameTooltip>
                ))}
              </Box>
            ) : (
              <Typography
                sx={{
                  textAlign: 'center',
                }}
              >
                <i>{t('No loot received during training')}</i>
              </Typography>
            )}
          </Box>
        ) : (
          <Box
            sx={{
              flexGrow: 1,
              position: 'relative',
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                height: '100%',
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                py: 2,
                overflowY: 'auto',
                justifyContent: 'safe center',
              }}
            >
              {actualLoot.length > 0 ? (
                <Box
                  sx={{
                    alignSelf: 'center',
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    px: 3,
                  }}
                >
                  {actualLoot.map((e) => (
                    <GameTooltip
                      provider={() => (
                        <ItemTooltip
                          item={e}
                          equipped={undefined}
                          entity={combatState.playerState!}
                          craftingEntity={undefined}
                          player={combatState.player!}
                        />
                      )}
                    >
                      <Box
                        sx={{
                          mt: 1,
                          ml: 1,
                          position: 'relative',
                        }}
                      >
                        <ItemComponent item={e} equipped={false} />
                        <PinnedIngredientBadge
                          itemName={e.name}
                          pinnedIngredientMap={pinnedIngredientMap}
                          inventoryItems={inventory.items}
                          inventoryStorage={inventory.storage ?? []}
                        />
                      </Box>
                    </GameTooltip>
                  ))}
                </Box>
              ) : (
                <Typography
                  sx={{
                    textAlign: 'center',
                    mb: 4,
                  }}
                >
                  <i>{t('No loot received')}</i>
                </Typography>
              )}
              {battlesense > 0 && !combatState.trainingMode && (
                <Typography
                  sx={{
                    textAlign: 'center',
                    fontSize: '120%',
                  }}
                >
                  {parseTooltipLine(
                    t('Battle Sense {value}', {
                      value: `<num>+${battlesense}</num>`,
                    }),
                  )}
                </Typography>
              )}
              {combatState.qi > 0 && (
                <Typography
                  sx={{
                    textAlign: 'center',
                    fontSize: '120%',
                  }}
                >
                  {parseTooltipLine(
                    qiChangeResult.lost > 0
                      ? t('Qi {added} ({lost} overflowed)', {
                          added: `<num>+${qiChangeResult.added}</num>`,
                          lost: `<num>${qiChangeResult.lost}</num>`,
                        })
                      : t('Qi {added}', {
                          added: `<num>+${qiChangeResult.added}</num>`,
                        }),
                  )}
                </Typography>
              )}
              {dropletsGained > 0 && (
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <Typography
                    sx={{
                      textAlign: 'center',
                      fontSize: '120%',
                    }}
                  >
                    {parseTooltipLine(
                      t('Qi Droplets Regenerated {value}', {
                        value: `<num>+${dropletsGained}</num>`,
                      }),
                    )}
                  </Typography>
                </Box>
              )}
              {totalRecoveredCount > 0 && (
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <Typography
                    sx={{
                      textAlign: 'center',
                      fontSize: '120%',
                    }}
                  >
                    {parseTooltipLine(
                      t('Formation Parts Recovered {value}', {
                        value: `<num>${totalRecoveredCount}</num>`,
                      }),
                    )}
                  </Typography>
                </Box>
              )}
              {totalRecoveredPills > 0 && (
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <Typography
                    sx={{
                      textAlign: 'center',
                      fontSize: '120%',
                    }}
                  >
                    {parseTooltipLine(
                      t('Pills Recovered {value}', {
                        value: `<num>${totalRecoveredPills}</num>`,
                      }),
                    )}
                  </Typography>
                </Box>
              )}
              {corruptionChanges.length > 0 && (
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 1,
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'center',
                      gap: 1.5,
                    }}
                  >
                    {corruptionChanges.map((change) => {
                      const label =
                        change.stacksGained > 0
                          ? `+${change.stacksGained}`
                          : `${change.afterCounter}/${change.threshold}`;
                      const background =
                        change.stacksGained > 0
                          ? 'radial-gradient(#d49bff 33%, #2a0f3a)'
                          : 'radial-gradient(#7a5a90 33%, #2a0f3a)';
                      return (
                        <GameTooltip
                          key={`corruption-${t(change.name)}`}
                          provider={() => (
                            <GameTooltipBox>
                              <TooltipLine>
                                {parseTooltipLine(
                                  t('<num style="color:#d49bff">{name}</num>', {
                                    name: t(change.name),
                                  }),
                                )}
                              </TooltipLine>
                              <TooltipLine>
                                {parseTooltipLine(
                                  t(
                                    'Counter <num>{before}</num> → <num>{after}</num> / {threshold}',
                                    {
                                      before: change.beforeCounter,
                                      after: change.afterCounter,
                                      threshold: change.threshold,
                                    },
                                  ),
                                )}
                              </TooltipLine>
                              {change.stacksGained > 0 && (
                                <TooltipLine>
                                  {parseTooltipLine(
                                    t('Stacks <num>{before}</num> → <num>{after}</num>', {
                                      before: change.beforeStacks,
                                      after: change.afterStacks,
                                    }),
                                  )}
                                </TooltipLine>
                              )}
                              <BuffTooltip buff={change.buff} entity={combatState.playerState!} />
                            </GameTooltipBox>
                          )}
                        >
                          <Badge
                            overlap="circular"
                            anchorOrigin={{
                              vertical: 'bottom',
                              horizontal: 'right',
                            }}
                            badgeContent={
                              <Box
                                sx={{
                                  bottom: 3,
                                  right: 6,
                                  position: 'absolute',
                                }}
                              >
                                <Typography
                                  sx={{
                                    color: 'white',
                                    fontSize: '18px',
                                    fontWeight: 600,
                                    textAlign: 'right',

                                    textShadow:
                                      '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                                  }}
                                >
                                  {label}
                                </Typography>
                              </Box>
                            }
                          >
                            <Avatar
                              src={change.buff.icon}
                              sx={{
                                border: '1px outset #a86fd1',
                                height: '38px',
                                width: '38px',
                              }}
                              style={{
                                background: background,
                              }}
                            />
                          </Badge>
                        </GameTooltip>
                      );
                    })}
                  </Box>
                </Box>
              )}
              {persistentBuffChanges.length > 0 && (
                <Box
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    gap: 1.5,
                  }}
                >
                  {persistentBuffChanges.map(({ buff, before, after }) => {
                    const delta = after - before;
                    const label = delta > 0 ? `+${delta}` : delta < 0 ? `${delta}` : `${after}`;
                    const background =
                      delta > 0
                        ? 'radial-gradient(#98fb98 33%, #404040)'
                        : delta < 0
                          ? 'radial-gradient(#ff5f5f 33%, #404040)'
                          : 'radial-gradient(#cccccc 33%, #404040)';
                    const category = getBuffCategory(buff);
                    return (
                      <GameTooltip
                        key={buff.name}
                        provider={() => (
                          <BuffTooltip
                            buff={buff}
                            entity={combatState.playerState!}
                            category={category}
                          />
                        )}
                      >
                        <Badge
                          overlap="circular"
                          anchorOrigin={{
                            vertical: 'bottom',
                            horizontal: 'right',
                          }}
                          badgeContent={
                            <Box
                              sx={{
                                bottom: 3,
                                right: 6,
                                position: 'absolute',
                              }}
                            >
                              <Typography
                                sx={{
                                  color: 'white',
                                  fontSize: '20px',
                                  fontWeight: 600,
                                  textAlign: 'right',

                                  textShadow:
                                    '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                                }}
                              >
                                {label}
                              </Typography>
                            </Box>
                          }
                        >
                          <Avatar
                            src={buff.icon}
                            sx={{
                              height: '38px',
                              width: '38px',
                            }}
                            style={{
                              background: background,
                              border: `2px solid ${CATEGORY_OUTLINE_COLOUR[category]}`,
                            }}
                          />
                        </Badge>
                      </GameTooltip>
                    );
                  })}
                </Box>
              )}
            </Box>
          </Box>
        )}
        {combatState.combatState === 'defeat' && defeatSuggestion && (
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <TooltipLine>{defeatSuggestion.details}</TooltipLine>
              </GameTooltipBox>
            )}
          >
            <Typography
              sx={{
                textAlign: 'center',
                mx: 3,
                py: 1,
                opacity: 0.7,
                cursor: 'default',
              }}
            >
              <i>{defeatSuggestion.headline}</i>
            </Typography>
          </GameTooltip>
        )}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            mt: 5,
            mb: 5,
          }}
        >
          <GameButton
            keybinding={showStats ? undefined : 'Enter'}
            onClick={() => {
              if (combatExitedRef.current) {
                return;
              }
              combatExitedRef.current = true;

              if (actualCombatState.pendingGuidanceTrial) {
                const won = combatState.combatState === 'victory';
                if (won && guidanceDisciple && combatState.player?.currentStyle) {
                  void submitGuidanceBuild(
                    combatState.player.realm,
                    guidanceDisciple.school,
                    combatState.player.currentStyle,
                    combatState.player.knownTechniques,
                    {
                      condensationArt: actualCombatState.breakthrough?.qiCondensation?.art,
                      clothing: combatState.player.clothing,
                      talismans: combatState.player.talismans.filter((item) => item !== undefined),
                      artefacts: combatState.player.artefacts.filter((item) => item !== undefined),
                      mount: combatState.player.mount,
                    },
                  );
                }
                if (won)
                  dispatch(completeGuidance(actualCombatState.pendingGuidanceTrial.questName));
                dispatch(
                  finishGuidanceTrial({
                    won,
                    performance: {
                      rounds: combatState.roundNum,
                      bossHp: Math.max(0, combatState.enemyState?.stats.hp ?? 0),
                      bossMaxHp: combatState.enemyState?.stats.maxhp ?? 0,
                    },
                  }),
                );
                dispatch(cleanupCombat());
                dispatch(navigateKeepReturn('discipleGuidance'));
                playSfx(won ? 'Confirm' : 'Cancel');
                return;
              }

              if (combatState.trainingMode && trophyLoot.length) {
                dispatch(addItemBatch(trophyLoot));
              }

              // Solo lifeform combat: the lifeform fought alone, so the
              // player-side writebacks (HP, qi, equipment corruption,
              // persistent buffs, loot, kill tracking) do not apply. Battle
              // sense is the exception: it is awarded once per firmament enemy
              // (see below). Resolve the life-flourishing bookkeeping and return.
              if (combatState.playerState?.entityType === 'Lifeform') {
                const lfCombat = actualCombatState.lifeFlourishingCombat;
                if (
                  lfCombat &&
                  combatState.combatState === 'victory' &&
                  lfCombat.kind === 'incursion' &&
                  lfCombat.incursionIds.length > 0
                ) {
                  // Resolve every incursion this fight engaged (one for a
                  // single battle, all of a kind for a "fight all" group) and
                  // queue one reward pick per incursion. The picker (rendered
                  // by LifeScreen) lets the player pick either world expansion
                  // or one of the figment-upgrade tracks per reward. Each
                  // reward carries the per-pick upgrade amount frozen on its
                  // incursion (1 / 2 / 3 for normal / horde / boss; defaults to
                  // 1 for legacy saves) plus its own baseline expansion (1-3%
                  // auto-applied here) that the firmament is pushed back by.
                  const rewards: {
                    upgradeAmount: number;
                    baseExpansion: number;
                  }[] = [];
                  for (const id of lfCombat.incursionIds) {
                    const resolved = breakthrough.lifeFlourishing?.activeIncursions?.find(
                      (i) => i.id === id,
                    );
                    const upgradeAmount = resolved?.upgradeAmount ?? 1;
                    const baseExpansion = 1 + Math.floor(Math.random() * 3);
                    dispatch(resolveIncursion({ id, won: true }));
                    if (resolved) addMetric('firmamentIncursionsRepelled/' + resolved.kind);
                    dispatch(incrementFirmamentProgress(baseExpansion));
                    rewards.push({ upgradeAmount, baseExpansion });
                  }
                  dispatch(queueIncursionRewards(rewards));

                  // The figment leads the fight, but the player still learns
                  // from the encounter, so battle sense is the one player-side
                  // stat that carries back from a lifeform incursion. Gate it
                  // behind the per-enemy kill flag (set here) so repeat
                  // incursions against the same firmament enemy stop granting
                  // it. `battlesense` above is computed from those flags, so it
                  // is only > 0 the first time each enemy is defeated.
                  if (battlesense > 0) {
                    const newPlayer = { ...player.player };
                    newPlayer.socialStats = { ...newPlayer.socialStats };
                    newPlayer.socialStats.battlesense += battlesense;
                    dispatch(recordAddBattlesense(battlesense));
                    for (const kill of combatState.kills) {
                      dispatch(setFlag({ flag: 'kill' + kill.name, value: 1 }));
                    }
                    dispatch(updatePlayer(newPlayer));
                  }
                }
                dispatch(cleanupCombat());
                // Training fights as a figment also use a Lifeform combat
                // entity. Keep the screen that launched the training fight
                // active so the player returns to the training ground.
                if (!combatState.trainingMode) {
                  dispatch(navigateKeepReturn('lifeScreen'));
                }
                playSfx(combatState.combatState === 'victory' ? 'Confirm' : 'Cancel');
                return;
              }

              let newPlayer = { ...player.player };

              const usageSample = getCombatUsageSample(combatState);
              if (usageSample) dispatch(recordCombatUsage(usageSample));

              // Apply permanent stat changes accumulated during combat.
              // Skip in training mode since that state is fully discarded.
              if (!combatState.trainingMode && combatState.permanentStatChanges) {
                newPlayer = applyPermanentStatChanges(newPlayer, combatState.permanentStatChanges);
              }

              // Fold equipment corruption into the combat entity's buffs *first*,
              // so the downstream applyPersistentCombatBuffs writeback picks up
              // the incremented stacks naturally. Doing this after the writeback
              // would let the unmodified combat buff overwrite our increment.
              if (!combatState.trainingMode && !combatState.isSpar && combatState.playerState) {
                const nextFlags = applyEquipmentCorruption(
                  newPlayer,
                  combatState.playerState,
                  gameData.flags ?? {},
                );
                dispatch(setFlags(nextFlags));
              }

              // Sync survivor stacks of any persistAfterCombat buffs back into
              // monthBuffs so they carry past this fight. Skip in training mode.
              if (!combatState.trainingMode && combatState.playerState) {
                newPlayer = applyPersistentCombatBuffs(newPlayer, combatState.playerState.buffs);
              }

              // Record all stances used during combat
              if (combatState.stanceTracking) {
                dispatch(recordStancesUsedBatch(Object.values(combatState.stanceTracking)));
              }

              if (!combatState.trainingMode) {
                // Remove consumed pills/items from inventory (for both spar and regular combat)
                if (combatState.pillTracking) {
                  // Build recovery count map from recovered formation parts (keyed
                  // by getItemKey so recovery respects quality/enchantment).
                  const recoveryCount: Record<string, number> = {};
                  for (const part of recoveredFormationParts) {
                    recoveryCount[part.key] = part.count;
                  }
                  for (const part of recoveredPills) {
                    recoveryCount[part.key] = (recoveryCount[part.key] ?? 0) + part.count;
                  }

                  for (const [key, entry] of Object.entries(combatState.pillTracking)) {
                    const recovered = recoveryCount[key] ?? 0;
                    const toRemove = entry.stacks - recovered;
                    if (toRemove > 0) {
                      dispatch(
                        removeItem({
                          name: entry.name,
                          stacks: toRemove,
                          enchantment: entry.enchantment,
                          harmonyAugment: entry.harmonyAugment,
                          hiddenPotential: entry.hiddenPotential,
                        }),
                      );
                      dispatch(recordManifestationConsumption(entry.name, toRemove));
                    }
                  }
                }

                if (combatState.isSpar) {
                  dispatch(addItemBatch(trophyLoot));
                } else {
                  dispatch(addItemBatch(actualLoot));

                  newPlayer.qi += qiChangeResult.added;

                  dispatch(recordAddQi(qiChangeResult.added));
                  addMetric('qiOverflowed', qiChangeResult.lost);

                  mutateCombatEntity(combatState.playerState!, (e) => {
                    e.stats.qiDroplets = (e.stats.qiDroplets ?? 0) + dropletsGained;
                  });

                  if (battlesense > 0) {
                    newPlayer.socialStats = { ...newPlayer.socialStats };
                    newPlayer.socialStats.battlesense += battlesense;

                    dispatch(recordAddBattlesense(battlesense));

                    if (combatState.kills) {
                      for (const kill of combatState.kills) {
                        dispatch(setFlag({ flag: 'kill' + kill.name, value: 1 }));
                      }
                    }
                  }

                  dispatch(updatePlayer(newPlayer));

                  for (const kill of combatState.kills) {
                    dispatch(markKill(kill.name));
                  }
                }
              }

              if (
                tournament.currentRound ||
                (tournament.thirdPlaceRound?.matches[0].isPlayer &&
                  !tournament.thirdPlaceRound.matches[0].victor)
              ) {
                dispatch(cleanupCombat());
                // Carry the real end-of-fight HP of both combatants into the bracket so
                // the player's match animates from these values like the simulated ones.
                const fightResult = {
                  playerHp: Math.max(0, combatState.playerState?.stats.hp ?? 1),
                  playerMaxHp: combatState.playerState?.stats.maxhp ?? 1,
                  opponentHp: Math.max(0, combatState.enemyState?.stats.hp ?? 0),
                  opponentMaxHp: combatState.enemyState?.stats.maxhp ?? 1,
                };
                if (combatState.combatState === 'victory') {
                  dispatch(markRoundWon(fightResult));
                } else {
                  dispatch(markRoundLost(fightResult));
                }

                newPlayer = { ...newPlayer };
                const combatHp = combatState.playerState?.stats.hp ?? 1;
                const combatMaxHp = combatState.playerState?.stats.maxhp ?? 1;
                scalePlayerHpFromCombat(
                  newPlayer,
                  charactersState,
                  breakthrough,
                  combatHp,
                  combatMaxHp,
                );
                newPlayer.qiDroplets = Math.max(0, combatState.playerState?.stats.qiDroplets ?? 0);
                newPlayer.injured =
                  (combatState.combatState === 'defeat' && newPlayer.hp === 1) ||
                  (combatState.playerState?.stats.hp ?? 0) <= 0;
                newPlayer = applyPersistentCombatBuffs(
                  newPlayer,
                  combatState.playerState?.buffs ?? [],
                );
                dispatch(updatePlayer(newPlayer));
              } else if (eventData.gameEvent) {
                // In the spar+event path, updatePlayer is not dispatched before completeCombat.
                // Flush permanent stat changes now so completeCombat reads the updated player.
                if (
                  combatState.isSpar &&
                  Object.keys(combatState.permanentStatChanges ?? {}).length > 0
                ) {
                  dispatch(updatePlayer(newPlayer));
                }
                dispatch(
                  completeCombat(
                    combatState.combatState === 'victory',
                    combatState.playerState!,
                    combatState.foughtEnemies,
                    actualLoot,
                  ),
                );
                dispatch(cleanupCombat());
              } else if (combatState.trainingMode) {
                dispatch(cleanupCombat());
              } else {
                dispatch(cleanupCombat());
                newPlayer = { ...newPlayer };
                const combatHp = combatState.playerState?.stats.hp ?? 1;
                const combatMaxHp = combatState.playerState?.stats.maxhp ?? 1;
                scalePlayerHpFromCombat(
                  newPlayer,
                  charactersState,
                  breakthrough,
                  combatHp,
                  combatMaxHp,
                );
                newPlayer.qiDroplets = Math.max(0, combatState.playerState?.stats.qiDroplets ?? 0);
                newPlayer.injured =
                  (combatState.combatState === 'defeat' && newPlayer.hp === 1) ||
                  (combatState.playerState?.stats.hp ?? 0) <= 0;
                newPlayer = applyPersistentCombatBuffs(
                  newPlayer,
                  combatState.playerState?.buffs ?? [],
                );
                dispatch(updatePlayer(newPlayer));

                if (soulShardDelve.currentRun) {
                  const run = soulShardDelve.currentRun;
                  const isVictory = combatState.combatState === 'victory';
                  if (isVictory) {
                    // Accumulate per-run damage by source so completion can tell
                    // whether the player's party was the sole damage dealer. The
                    // player entity's own damage is the techniques/items/artefacts
                    // the player themselves fired; party damage is the sum of every
                    // member of the player's party. There is no per-kind branch on
                    // entityType here: the trophy check is purely "player dealt 0
                    // AND at least one party member dealt > 0".
                    const ps = combatState.playerState;
                    const sumTracking = (e: typeof ps) =>
                      e
                        ? Object.values(e.effectTracking).reduce(
                            (sum, t) => sum + (t.damage ?? 0),
                            0,
                          )
                        : 0;
                    const playerDamage = sumTracking(ps);
                    const partyDamage = (ps?.party ?? []).reduce(
                      (sum, member) => sum + sumTracking(member),
                      0,
                    );
                    dispatch(
                      recordDelveCombatDamage({
                        player: playerDamage,
                        party: partyDamage,
                      }),
                    );

                    const node = run.nodes[run.currentRoomIndex];
                    const stageCount = node?.room.steps.length ?? 1;
                    dispatch(advanceStage({ stageCount }));
                  } else {
                    dispatch(failDelve());
                  }
                  dispatch(advanceDays(1));
                } else if (mysticalRegion.key) {
                  if (combatState.combatState === 'victory') {
                    dispatch(
                      advanceMysticalRegion({
                        newCurses: [],
                        newBlessings: [],
                        newRewards: [],
                      }),
                    );
                    dispatch(advanceDays(1));
                  } else {
                    dispatch(failMysticalRegion());
                    dispatch(advanceDays(1));
                  }
                }
                if (screen === 'fallenStar') {
                  if (combatState.combatState === 'victory') {
                    dispatch(completeRaid(location));
                    dispatch(markRaidComplete());
                  }
                  dispatch(advanceDays(1));
                }
              }

              if (combatState.combatState === 'victory') {
                if (actualCombatState.combatVictoryFlag) {
                  dispatch(setFlag(actualCombatState.combatVictoryFlag));
                }

                playSfx('Confirm');
              } else {
                playSfx('Cancel');
              }
            }}
          >
            {t('Return')}
          </GameButton>
        </Box>
        <Box
          sx={{
            position: 'absolute',
            top: '10px',
            left: 10,
            display: 'flex',
            zIndex: 2,
          }}
        >
          <IconButton
            aria-label={t('Hide dialog')}
            onMouseEnter={() => playSfx('Hover')}
            onClick={() => {
              hide();
              playSfx('ChangeTab');
            }}
          >
            <Visibility />
          </IconButton>
        </Box>
        <Box
          sx={{
            position: 'absolute',
            top: '10px',
            right: 10,
            display: 'flex',
          }}
        >
          {onWatchReplay && (
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <TooltipLine>{t('Watch Replay')}</TooltipLine>
                </GameTooltipBox>
              )}
            >
              <IconButton
                aria-label={t('Watch Replay')}
                onMouseEnter={() => playSfx('Hover')}
                onClick={() => {
                  playSfx('ChangeTab');
                  onWatchReplay();
                }}
              >
                <PlayCircleOutlined />
              </IconButton>
            </GameTooltip>
          )}
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <TooltipLine>{t('Show Combat Stats')}</TooltipLine>
              </GameTooltipBox>
            )}
          >
            <IconButton
              onMouseEnter={() => {
                playSfx('Hover');
              }}
              onClick={() => {
                setShowStats(true);
                playSfx('ChangeTab');
              }}
            >
              <BarChart />
            </IconButton>
          </GameTooltip>
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <TooltipLine>{t('Show Current Stats')}</TooltipLine>
              </GameTooltipBox>
            )}
          >
            <IconButton
              onMouseEnter={() => {
                playSfx('Hover');
              }}
              onClick={() => {
                setShowCurrentStats(true);
                playSfx('ChangeTab');
              }}
            >
              <Person />
            </IconButton>
          </GameTooltip>
          {recordingEnabled && (
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <TooltipLine>{t('Show Combat Log')}</TooltipLine>
                </GameTooltipBox>
              )}
            >
              <IconButton
                onMouseEnter={() => {
                  playSfx('Hover');
                }}
                onClick={() => {
                  setShowCombatLogDetailed(true);
                  playSfx('ChangeTab');
                }}
              >
                <List />
              </IconButton>
            </GameTooltip>
          )}
        </Box>
      </Box>
      {showCombatLogDetailed && (
        <CombatLog
          log={combatLog}
          exportSignal={exportSignal}
          mode="detailed"
          onClose={() => setShowCombatLogDetailed(false)}
        />
      )}
      {showStats && (
        <CombatCompleteStatsDialog combatState={combatState} onClose={() => setShowStats(false)} />
      )}
      {showCurrentStats && (
        <CurrentStatsDialog combatState={combatState} onClose={() => setShowCurrentStats(false)} />
      )}
    </GameDialog>
  );
};
