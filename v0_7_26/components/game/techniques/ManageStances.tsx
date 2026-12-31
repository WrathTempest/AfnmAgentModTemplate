import { useBuildPlanningTime } from '../../hooks/useBuildPlanningTime';
import { Add, Close } from '@mui/icons-material';
import { Badge, Box, Typography } from '@mui/material';
import React, { ReactElement, ReactNode, useCallback, useMemo, useRef, useState } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from '../../../util/HTML5Backend';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../../store';
import {
  changeStyle,
  deleteStance,
  deleteStoredStyle,
  addNewStyle,
  reorderStyle,
  modifyStance,
  updateCurrentStyle,
  updatePlayer,
  updateCurrentAutoUseLoadout,
  changeAutoUseLoadout,
  addNewAutoUseLoadout,
  deleteAutoUseLoadout,
  reorderAutoUseLoadout,
  setAutoUseEnabled,
} from '../../../store/slices/playerSlice';
import { advanceTutorial } from '../../../store/slices/tutorialSlice';
import { createPlayerCombatEntity } from '../../../util/createPlayerCombatEntity';
import { usePlayerCombatEntities } from '../../hooks/usePlayerCombatEntities';
import { getPlayerEntityCacheRevision } from '../../../util/playerEntityCacheRevision';
import { getTechniqueSlots } from '../../../util/getTechniqueSlots';
import { getTotalStances } from '../../../util/getTotalStances';
import { reconcileStanceRuleAssignment } from '../../../util/storedRuleUtils';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { EditStance } from './EditStance';
import { StanceRuleEditor } from './StanceRuleEditor';
import { GameDialog } from '../GameDialog';
import { EditTechnique } from './EditTechnique';
import {
  closeEditStanceDialog,
  editStanceButton,
  stanceRulesButton,
  stancesList,
} from '../../../data/tutorial/tutorialIds';
import TutorialWrapper from '../../tutorial/TutorialWrapper';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { socialStatToName } from '../../../types/stat';
import { getKnownTechniquePreview } from '../../../util/techniqueFromKnown';
import { useKeybindings } from '../../contexts/keybindings/KeybindingsContext';
import { getKeyShortDisplayName } from '../../../types/keybindings';
import {
  StoredStance,
  StoredRule,
  AutoUseLoadout,
  ConditionalCycle,
  PlayerEntity,
  StoredStyle,
} from '../../../types/entity';
import type { BreakthroughState } from '../../../types/breakthrough';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { StanceRow } from './StanceRow';
import { StanceGroupHeader } from './StanceGroupHeader';
import { StyleManager } from './StyleManager';
import type { StyleManagerProps } from './StyleManager';
import { QuickAccessSlot } from './QuickAccessSlot';
import { getMaxQiDroplets } from '../../../util/getMaxQiDroplets';
import { GameIconButton } from '../../mui/GameIconButton';
import { t } from '../../../util/translation';
import { getNextRotationPosition } from '../../../util/getNextRotationPosition';
import { ManageConditionalCyclesDialog } from './ManageConditionalCyclesDialog';
import { buildConditionDisplayNamesFromStances } from './stanceConditionUtils';
import {
  collectEquippedItemConditionBuffs,
  collectRealmConditionBuffs,
} from '../../../util/realmBuffSources';
import { ManageAutoUseItemsDialog } from './ManageAutoUseItemsDialog';
import ItemComponent from '../ItemComponent';
import { getFullItem } from '../../../util/getFullItem';
import { ItemTooltip } from '../../tooltip/ItemTooltip';
import { TooltipLine } from '../../tooltip/TooltipLine';
import uuid from 'v4-uuid';
import { AutoUseRowControls } from '../AutoUseControls';
import {
  computeStanceGroups,
  indexStanceGroupSnapshot,
  snapshotStanceGroups,
} from '../../../util/stanceGrouping';
import { getStanceDragId } from './stanceDrag';
import { useStanceDragOrder } from './useStanceDragOrder';
import { qiBlock, qiPunch } from '../../../data/techniques/none/newGame';

interface PlayerStanceRowProps {
  index: number;
  highlightEditButton: boolean;
  /** Stance for this row (passed in to keep the row referentially stable). */
  stance: StoredStance;
  /** All stances. Needed by StanceRuleEditor for conflict detection. */
  allStances: StoredStance[];
  /** Pre-computed combat entity (computed once at the parent). */
  combatEntity: ReturnType<typeof createPlayerCombatEntity>;
  /** Pre-computed stance slot count. */
  slots: number;
  /** Pre-computed technique lookup (memoised at the parent). */
  getTechnique: (name: string) => Technique | undefined;
  /** Whether the player has qi droplets available (controls a condition option). */
  hasQiDroplets: boolean;
  /** Realm-specific buff sources forwarded into the stance rule editor's
   *  condition picker (pillar shards, condensation art, persistent buffs). */
  extraSeedBuffs?: Buff[];
  /** Known techniques with their unlocked mastery effects applied. */
  masteredTechniques: Technique[];
  /** Stable callbacks passed down from the parent. */
  setEditIndex: (index: number) => void;
  onManageCycles: () => void;
  onRuleChange: (
    index: number,
    rule: StoredRule | undefined,
    conflictingStanceIndex?: number,
  ) => void;
  onDuplicate: (index: number) => void;
  onDelete: (index: number) => void;
  onReorder: (fromIndex: number, count: number, hoverIndex: number) => number;
  onDragStart: () => void;
  onDragEnd: (commit: boolean) => void;
  inGroup: boolean;
  onTechniqueRightClick: (techniqueName: string) => void;
  conditionalCycles: ConditionalCycle[];
  deleteDisabled: boolean;
  duplicateDisabled: boolean;
}

const PlayerStanceRowImpl: React.FC<PlayerStanceRowProps> = ({
  index,
  highlightEditButton,
  stance,
  allStances,
  combatEntity,
  slots,
  getTechnique,
  hasQiDroplets,
  extraSeedBuffs,
  masteredTechniques,
  setEditIndex,
  onManageCycles,
  onRuleChange,
  onDuplicate,
  onDelete,
  onReorder,
  onDragStart,
  onDragEnd,
  inGroup,
  onTechniqueRightClick,
  conditionalCycles,
  deleteDisabled,
  duplicateDisabled,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const { bindings } = useKeybindings();

  const firstStanceWithEmptySlots = allStances.findIndex(
    (candidate) => candidate.techniques.filter(Boolean).length < slots,
  );
  const isTutorialEditTarget = index === Math.max(0, firstStanceWithEmptySlots);

  const handleEdit = useCallback(
    (i: number) => {
      setEditIndex(i);
      dispatch(advanceTutorial(editStanceButton));
    },
    [dispatch, setEditIndex],
  );

  const handleRuleChange = useCallback(
    (rule: StoredRule | undefined, conflictingStanceIndex?: number) => {
      onRuleChange(index, rule, conflictingStanceIndex);
    },
    [index, onRuleChange],
  );

  const handleDuplicate = useCallback(() => {
    onDuplicate(index);
    playSfx('Select');
  }, [index, onDuplicate, playSfx]);

  const handleDelete = useCallback(() => {
    onDelete(index);
    playSfx('Cancel');
  }, [index, onDelete, playSfx]);

  const handleReorder = useCallback(
    (fromIndex: number, count: number, hoverIndex: number): number => {
      return onReorder(fromIndex, count, hoverIndex);
    },
    [onReorder],
  );

  const handleRightClickTechnique = useCallback(
    (name: string) => onTechniqueRightClick(name),
    [onTechniqueRightClick],
  );

  const headerExtra = useMemo<ReactNode>(() => {
    if (index < 0 || index >= 10) return undefined;
    const keybinding = getKeyShortDisplayName(
      bindings[`combatSelectStance${index}` as keyof typeof bindings],
    );
    if (!keybinding) return undefined;

    return (
      <Typography
        sx={{
          fontWeight: 400,
          fontSize: "100%",
          lineHeight: "30px",
          mt: -0.5,
          ml: 1.5,
          opacity: 0.5
        }}>
        {t('({getKeyShortDisplayName_result})', { getKeyShortDisplayName_result: keybinding })}
      </Typography>
    );
  }, [bindings, index]);

  const ruleEditorWrapper = useCallback(
    (children: ReactElement) => (
      <TutorialWrapper elementId={stanceRulesButton} enabled={index === 0}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>{children}</Box>
      </TutorialWrapper>
    ),
    [index],
  );

  const editButtonWrapper = useCallback(
    (children: ReactElement) => (
      <TutorialWrapper elementId={editStanceButton} enabled={isTutorialEditTarget}>
        {children}
      </TutorialWrapper>
    ),
    [isTutorialEditTarget],
  );

  return (
    <StanceRow
      stance={stance}
      index={index}
      allStances={allStances}
      slots={slots}
      hasQiDroplets={hasQiDroplets}
      combatEntity={combatEntity}
      getTechnique={getTechnique}
      extraSeedBuffs={extraSeedBuffs}
      masteredTechniques={masteredTechniques}
      onTechniqueRightClick={handleRightClickTechnique}
      onEdit={handleEdit}
      onRuleChange={handleRuleChange}
      onManageCycles={onManageCycles}
      onDuplicate={handleDuplicate}
      onDelete={handleDelete}
      onReorder={handleReorder}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      inGroup={inGroup}
      conditionalCycles={conditionalCycles}
      deleteDisabled={deleteDisabled}
      duplicateDisabled={duplicateDisabled}
      headerExtra={headerExtra}
      ruleEditorWrapper={ruleEditorWrapper}
      editButtonWrapper={editButtonWrapper}
      highlightEditButton={highlightEditButton}
    />
  );
};

// Memo so each stance row only re-renders when its own props actually change.
// The expensive createPlayerCombatEntity is computed once at the parent and
// passed down so the row never triggers it.
const PlayerStanceRow = React.memo(PlayerStanceRowImpl);
const EMPTY_CONDITIONAL_CYCLES: ConditionalCycle[] = [];

interface AutoUseRowProps {
  /** The player's current combat auto-use loadout. */
  currentLoadout: AutoUseLoadout | undefined;
  /** All saved auto-use loadouts for the loadout switcher. */
  storedLoadouts: AutoUseLoadout[] | undefined;
  /** Whether the auto-use loadout is currently enabled in combat. */
  autoUseEnabled: boolean;
  onOpen: () => void;
  onChangeLoadout: (loadoutId: string) => void;
  onToggleAutoUseEnabled: (enabled: boolean) => void;
  /** Pre-computed combat entity. */
  combatEntity: ReturnType<typeof createPlayerCombatEntity>;
}

export const AutoUseRow: React.FC<AutoUseRowProps> = ({
  currentLoadout,
  storedLoadouts,
  autoUseEnabled,
  onOpen,
  onChangeLoadout,
  onToggleAutoUseEnabled,
  combatEntity,
}) => {
  const player = useSelector((state: RootState) => state.player.player);
  const inventoryItems = useSelector((state: RootState) => state.inventory.items ?? []);
  const autoUseItems = useMemo(() => currentLoadout?.slots ?? [], [currentLoadout]);

  const displayItems = useMemo(
    () => autoUseItems.filter((slot) => !!slot.item).slice(0, 25),
    [autoUseItems],
  );

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 0.5,
        px: 1,
        py: 0.75,
        mb: 0.5,
        backgroundColor: 'rgba(255, 255, 255, 0.03)',
        borderBottom: '1px solid rgba(255,255,255,0.07)'
      }}>
      <Typography
        sx={{
          fontWeight: 600,
          fontSize: "90%",
          opacity: 0.7,
          flexShrink: 0,
          mr: 0.5
        }}>
        {t('Auto-use items')}
      </Typography>
      {/* Items live in their own width-constrained wrapper so a long chain
        (capped at 25) cannot push the right-hand controls off-screen
        (issue #8949). Items past the wrapper's width are clipped with no
        horizontal scrollbar, per Lyeeedar's follow-up feedback.
        `minWidth: 0` is required for the flex child to actually shrink
        below its intrinsic content width so the clip takes effect. */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 0.5,
          flex: 1,
          minWidth: 0,
          overflow: 'hidden'
        }}>
        {displayItems.length === 0 ? (
          <Typography
            sx={{
              fontSize: "85%",
              opacity: 0.3,
              fontStyle: 'italic'
            }}>
            {t('None configured')}
          </Typography>
        ) : (
          displayItems.map((autoUseItem, index) => {
            const itemName = autoUseItem.item;
            const maxCount = autoUseItem.maxCount;
            const item = getFullItem(itemName ? { name: itemName } : undefined);
            const itemEffects =
              item && 'effects' in item && Array.isArray(item.effects)
                ? (item.effects as Array<{
                    kind: string;
                    buff?: { canStack: boolean };
                  }>)
                : [];
            const buffCannotStack = itemEffects.some(
              (e) => e.kind === 'buffSelf' && e.buff?.canStack === false,
            );
            // Live inventory lookup. Issue #9205.
            const inventoryStacks = inventoryItems.find((e) => e.name === itemName)?.stacks ?? 0;
            const isOutOfStock = inventoryStacks <= 0;

            return (
              <GameTooltip
                key={`auto-use-preview-${index}`}
                provider={() => (
                  <>
                    <ItemTooltip
                      item={item}
                      equipped={undefined}
                      entity={combatEntity}
                      craftingEntity={undefined}
                      player={player}
                    />
                    {isOutOfStock && (
                      <GameTooltipBox>
                        <TooltipLine sx={{ color: '#ff9090' }}>
                          {t('Out of stock. Auto-use will not fire.')}
                        </TooltipLine>
                      </GameTooltipBox>
                    )}
                    <GameTooltipBox>
                      <TooltipLine>
                        {autoUseItem.conditions?.length
                          ? t('Condition: {condition}', {
                              condition: autoUseItem.conditions
                                .map((c) => `${c.condition} ${c.check} ${c.value}`)
                                .join(' AND '),
                            })
                          : t('Always use')}
                      </TooltipLine>
                      <TooltipLine sx={{ opacity: 0.7 }}>
                        {maxCount !== undefined && maxCount > 0
                          ? t('Max per combat: {maxCount}', { maxCount })
                          : buffCannotStack
                            ? t('Max per combat: Once')
                            : t('Max per combat: Unlimited')}
                      </TooltipLine>
                    </GameTooltipBox>
                  </>
                )}
              >
                <Box sx={{ flexShrink: 0, position: 'relative' }}>
                  <ItemComponent
                    item={item}
                    equipped={false}
                    size="34px"
                    showIfZero
                    disabled={isOutOfStock}
                  />
                  {isOutOfStock && (
                    <Close
                      data-testid="auto-use-out-of-stock"
                      sx={{
                        position: 'absolute',
                        inset: 0,
                        margin: 'auto',
                        color: '#ff4040',
                        fontSize: '28px',
                        pointerEvents: 'none',
                        filter:
                          'drop-shadow(0 0 1px rgba(0,0,0,0.9)) drop-shadow(0 0 1px rgba(0,0,0,0.9))',
                      }}
                    />
                  )}
                </Box>
              </GameTooltip>
            );
          })
        )}
        {displayItems.length !== autoUseItems.length && (
          <Typography sx={{
            alignSelf: "end"
          }}>...</Typography>
        )}
      </Box>
      {/* Loadout switcher + enable toggle live at the right of the row so
        the player can swap loadouts and disable auto-use without opening
        the editor (issue #8399). `flexShrink: 0` keeps them pinned on
        the right even when the item chain to their left is wide enough
        to push them off-screen (issue #8949). */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          flexShrink: 0
        }}>
        <AutoUseRowControls
          currentLoadout={currentLoadout}
          storedLoadouts={storedLoadouts}
          enabled={autoUseEnabled}
          onChangeLoadout={onChangeLoadout}
          onToggleEnabled={onToggleAutoUseEnabled}
          onOpen={onOpen}
        />
      </Box>
    </Box>
  );
};

export interface ManageStancesProps {
  highlightMixedStanceStep?: boolean;
  editor?: {
    player: PlayerEntity;
    breakthrough: BreakthroughState;
    onChangeStyle: (style: StoredStyle) => void;
    footerLeft?: ReactNode;
    footerCenter?: ReactNode;
    styleManager?: Pick<
      StyleManagerProps,
      'storedStyles' | 'onChangeStyle' | 'onAddNewStyle' | 'onDeleteStoredStyle' | 'onReorderStyle'
    >;
  };
}

export const ManageStances: React.FC<ManageStancesProps> = ({
  editor,
  highlightMixedStanceStep = false,
}) => {
  useBuildPlanningTime('stances');
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();

  const playerState = useSelector((state: RootState) => state.player);
  const player = { ...playerState, player: editor?.player ?? playerState.player };
  const playerBreakthrough = useSelector((state: RootState) => state.breakthrough);
  const breakthrough = editor?.breakthrough ?? playerBreakthrough;
  const knownTechniques = player.player.knownTechniques;

  const [editIndex, setEditIndex] = useState<number | undefined>(undefined);
  const [editingTechniqueName, setEditingTechniqueName] = useState<string | null>(null);
  const [manageCyclesOpen, setManageCyclesOpen] = useState(false);
  const [manageAutoUseOpen, setManageAutoUseOpen] = useState(false);

  const totalSlots = useMemo(() => getTotalStances(player.player), [player.player]);

  const slots = useMemo(() => getTechniqueSlots(player.player.realm), [player.player.realm]);

  const totalStances = totalSlots;
  const highlightedStanceIndex = highlightMixedStanceStep
    ? Math.max(
        0,
        player.player.stances.findIndex(
          (stance) =>
            stance.techniques.includes(qiPunch.name) || stance.techniques.includes(qiBlock.name),
        ),
      )
    : -1;

  // Compute the combat entity ONCE here rather than for every stance row.
  // createPlayerCombatEntity is expensive and was being called per row.
  const entityRevision = getPlayerEntityCacheRevision();
  const combatEntity = useMemo(
    () => editor ? createPlayerCombatEntity(player.player, breakthrough) : getPlayerCombatEntity(),
    [player.player, breakthrough, editor, getPlayerCombatEntity, entityRevision],
  );

  const hasQiDroplets = useMemo(
    () => getMaxQiDroplets(player.player, breakthrough) > 0,
    [player.player, breakthrough],
  );

  // Realm-specific buff sources (pillar shards at pc+, condensation art at qc+,
  // and any persistent buffs the player currently holds). Fed into the stance
  // condition picker so authors can target buffs that aren't reachable from
  // stance techniques (issue #6735).
  const realmConditionBuffs = useMemo(
    () => collectRealmConditionBuffs(player.player, breakthrough),
    [player.player, breakthrough],
  );

  // Buffs from the player's currently equipped combat items (clothing,
  // talismans, artefacts, mount). Combined with the realm buffs above so the
  // stance condition picker surfaces effects like "Martyred Zeal" that only
  // exist because the player is wearing or wielding the item (issue #7156).
  const equippedItemConditionBuffs = useMemo(
    () => collectEquippedItemConditionBuffs(player.player),
    [player.player],
  );

  const seedBuffs = useMemo(
    () => [...realmConditionBuffs, ...equippedItemConditionBuffs, ...combatEntity.buffs],
    [realmConditionBuffs, equippedItemConditionBuffs, combatEntity.buffs],
  );

  // Build a stable technique lookup table once per render. Without this each
  // PlayerStanceRow created a fresh closure that re-scanned knownTechniques
  // on every call, defeating any memoisation below.
  const techniqueMap = useMemo(() => {
    const map = new Map<string, Technique>();
    for (const known of knownTechniques) {
      map.set(known.name, getKnownTechniquePreview(known));
    }
    return map;
  }, [knownTechniques, entityRevision]);
  const masteredTechniques = useMemo(() => Array.from(techniqueMap.values()), [techniqueMap]);
  const getTechnique = useCallback((name: string) => techniqueMap.get(name), [techniqueMap]);

  const handleManageCycles = useCallback(() => {
    setManageCyclesOpen(true);
  }, []);

  const handleOnManageAutoUse = useCallback(() => {
    setManageAutoUseOpen(true);
  }, []);

  const handleChangeAutoUseLoadout = useCallback(
    (loadoutId: string) => {
      dispatch(changeAutoUseLoadout(loadoutId));
    },
    [dispatch],
  );

  const handleToggleAutoUseEnabled = useCallback(
    (enabled: boolean) => {
      dispatch(setAutoUseEnabled(enabled));
    },
    [dispatch],
  );

  const saveStyle = useCallback(
    (style: StoredStyle) => {
      if (editor) editor.onChangeStyle(style);
      else dispatch(updateCurrentStyle(style));
    },
    [dispatch, editor],
  );

  const saveStances = useCallback(
    (stances: StoredStance[]) => {
      if (editor) {
        saveStyle({
          ...(player.player.currentStyle ?? { name: '', id: uuid(), autoName: true }),
          stances,
        });
      } else dispatch(updatePlayer({ ...player.player, stances }));
    },
    [dispatch, editor, player.player, saveStyle],
  );

  const saveStance = useCallback(
    (index: number, stance: StoredStance) => {
      if (editor) {
        const stances = [...player.player.stances];
        stances[index] = stance;
        saveStances(stances);
      } else dispatch(modifyStance({ index, stance }));
    },
    [dispatch, editor, player.player.stances, saveStances],
  );

  // Look up the technique from Redux to get the latest version
  const editingTechnique = editingTechniqueName
    ? (knownTechniques.find((kt) => kt.name === editingTechniqueName) ?? null)
    : null;

  const handleSaveCycles = useCallback(
    (newCycles: ConditionalCycle[]) => {
      const currentCycles = player.player.currentStyle?.conditionalCycles || [];
      const newCycleIds = new Set(newCycles.map((c) => c.id));
      const removedCycleIds = new Set(
        currentCycles.filter((c) => !newCycleIds.has(c.id)).map((c) => c.id),
      );

      // Clear stance rules that reference deleted cycles
      const updatedStances =
        removedCycleIds.size > 0
          ? player.player.stances.map((stance) =>
              stance.stanceRule?.kind === 'conditionalRotation' &&
              removedCycleIds.has(stance.stanceRule.cycleId)
                ? { ...stance, stanceRule: undefined }
                : stance,
            )
          : player.player.stances;

      const updatedStyle = {
        ...(player.player.currentStyle ?? {
          name: '',
          id: uuid(),
          autoName: true,
        }),
        stances: updatedStances,
        conditionalCycles: newCycles,
      };
      saveStyle(updatedStyle);
    },
    [player.player, saveStyle],
  );

  const handleOnRuleChange = useCallback(
    (index: number, rule: StoredRule | undefined, _conflictingStanceIndex?: number) => {
      // Every transition (insert, remove, change kind, change position,
      // change cycle) is funneled through the same reconciler so positional
      // buckets stay contiguous from 0 - no gaps, no duplicates. The
      // `_conflictingStanceIndex` argument is left over from the old
      // "clear the conflicting stance" behaviour and is intentionally unused.
      const updates = reconcileStanceRuleAssignment(player.player.stances, index, rule);
      if (editor) {
        const stances = [...player.player.stances];
        for (const update of updates) stances[update.index] = update.stance;
        saveStances(stances);
        return;
      }
      for (const update of updates) {
        dispatch(modifyStance(update));
      }
    },
    [dispatch, editor, player.player.stances, saveStances],
  );

  const handleOnDuplicate = useCallback(
    (index: number) => {
      const duplicatedStance = {
        ...player.player.stances[index],
        stanceRule: undefined,
      };
      const newStances = [...player.player.stances];
      newStances.splice(index + 1, 0, duplicatedStance);
      saveStances(newStances);
    },
    [player.player.stances, saveStances],
  );

  const handleOnDelete = useCallback(
    (index: number) => {
      // Deleting a stance that held a positional rule leaves a gap; reconcile
      // against an "unassigned" rule so the other stances in that bucket shift
      // down to fill it before we drop the stance from the array.
      const updates = reconcileStanceRuleAssignment(player.player.stances, index, undefined);
      if (editor) {
        const stances = [...player.player.stances];
        for (const update of updates) stances[update.index] = update.stance;
        saveStances(stances.filter((_, position) => position !== index));
        return;
      }
      for (const update of updates) {
        dispatch(modifyStance(update));
      }
      dispatch(deleteStance(index));
    },
    [dispatch, editor, player.player.stances, saveStances],
  );

  const commitStanceOrder = useCallback(
    (stances: StoredStance[]) => {
      saveStances(stances);
    },
    [saveStances],
  );

  const {
    displayedItems: displayedStances,
    isDragging: isStanceDragging,
    beginDrag,
    previewReorder: handleOnReorder,
    finishDrag: handleDragEnd,
  } = useStanceDragOrder(player.player.stances, commitStanceOrder);

  const currentCycles = player.player.currentStyle?.conditionalCycles ?? EMPTY_CONDITIONAL_CYCLES;
  const editingStance: StoredStance | undefined =
    editIndex === undefined
      ? undefined
      : (player.player.stances[editIndex] ?? {
          name: '',
          autoName: true,
          techniques: [],
          stanceRule: {
            kind: 'rotation',
            position: getNextRotationPosition(player.player.stances),
          },
        });
  const editingStances =
    editIndex !== undefined && editIndex >= player.player.stances.length && editingStance
      ? [...player.player.stances, editingStance]
      : player.player.stances;

  const handleEditStanceRuleChange = (rule: StoredRule | undefined) => {
    if (editIndex === undefined || !editingStance) return;
    if (editIndex < player.player.stances.length) {
      handleOnRuleChange(editIndex, rule);
    } else {
      saveStance(editIndex, { ...editingStance, stanceRule: rule });
    }
  };

  const automaticGroups = useMemo(
    () => computeStanceGroups(player.player.stances, currentCycles),
    [player.player.stances, currentCycles],
  );
  const currentGroupSnapshot = useMemo(
    () => snapshotStanceGroups(player.player.stances, automaticGroups),
    [player.player.stances, automaticGroups],
  );
  const draggedGroupSnapshot = useRef(currentGroupSnapshot);
  const handleDragStart = useCallback(() => {
    draggedGroupSnapshot.current = currentGroupSnapshot;
    beginDrag();
  }, [beginDrag, currentGroupSnapshot]);
  const visibleGroupSnapshot = isStanceDragging
    ? draggedGroupSnapshot.current
    : currentGroupSnapshot;
  const groupByStance = useMemo(
    () => indexStanceGroupSnapshot(visibleGroupSnapshot),
    [visibleGroupSnapshot],
  );

  const handleOnTechniqueRightClick = useCallback(
    (techniqueName: string) => {
      if (editor) return;
      const known = knownTechniques.find((kt) => kt.name === techniqueName);
      if (known) {
        setEditingTechniqueName(known.name);
        playSfx('ChangeTab');
      }
    },
    [editor, knownTechniques, playSfx],
  );

  const [collapsedGroupIds, setCollapsedGroupIds] = useState<Set<string>>(() => new Set<string>());

  const toggleGroupCollapsed = useCallback((id: string) => {
    setCollapsedGroupIds((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const stancesRowList = useMemo<ReactNode[]>(() => {
    const list: ReactNode[] = [];
    const renderedHeaders = new Set<string>();

    for (let stanceIndex = 0; stanceIndex < displayedStances.length; stanceIndex++) {
      const stance = displayedStances[stanceIndex];
      const group = groupByStance.get(stance);
      const collapsed = group ? collapsedGroupIds.has(group.id) : false;
      if (group && !renderedHeaders.has(group.id)) {
        renderedHeaders.add(group.id);
        list.push(
          <StanceGroupHeader
            key={`stance-group-${group.id}`}
            id={group.id}
            title={group.title}
            startIndex={stanceIndex}
            count={group.members.length}
            collapsed={collapsed}
            onToggle={() => toggleGroupCollapsed(group.id)}
            onReorder={handleOnReorder}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          />,
        );
      }

      if (collapsed) continue;
      list.push(
        <PlayerStanceRow
          key={getStanceDragId(stance)}
          index={stanceIndex}
          stance={stance}
          allStances={player.player.stances}
          combatEntity={combatEntity}
          slots={slots}
          getTechnique={getTechnique}
          hasQiDroplets={hasQiDroplets}
          masteredTechniques={masteredTechniques}
          setEditIndex={setEditIndex}
          conditionalCycles={currentCycles}
          onManageCycles={handleManageCycles}
          onRuleChange={handleOnRuleChange}
          onDuplicate={handleOnDuplicate}
          onDelete={handleOnDelete}
          onReorder={handleOnReorder}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          inGroup={Boolean(group)}
          onTechniqueRightClick={handleOnTechniqueRightClick}
          deleteDisabled={player.player.stances.length === 1}
          duplicateDisabled={totalStances <= player.player.stances.length}
          extraSeedBuffs={seedBuffs}
          highlightEditButton={stanceIndex === highlightedStanceIndex}
        />,
      );
    }
    return list;
  }, [
    displayedStances,
    combatEntity,
    slots,
    getTechnique,
    masteredTechniques,
    hasQiDroplets,
    setEditIndex,
    currentCycles,
    groupByStance,
    handleManageCycles,
    handleOnRuleChange,
    handleOnDuplicate,
    handleOnDelete,
    handleOnReorder,
    handleDragStart,
    handleDragEnd,
    handleOnTechniqueRightClick,
    totalStances,
    seedBuffs,
    collapsedGroupIds,
    toggleGroupCollapsed,
    highlightedStanceIndex,
  ]);

  return (
    <DndProvider backend={HTML5Backend}>
      <Box
        sx={{
          flexGrow: 1,
          display: "flex",
          flexDirection: "column"
        }}>
        {(!editor || editor.styleManager) && <StyleManager
          currentStyle={player.player.currentStyle}
          storedStyles={editor?.styleManager?.storedStyles ?? player.player.storedStyles}
          stances={player.player.stances}
          onUpdateCurrentStyle={saveStyle}
          onChangeStyle={editor?.styleManager?.onChangeStyle ?? ((styleId) => dispatch(changeStyle(styleId)))}
          onAddNewStyle={editor?.styleManager?.onAddNewStyle ?? ((style) => dispatch(addNewStyle(style)))}
          onDeleteStoredStyle={editor?.styleManager?.onDeleteStoredStyle ?? ((styleId) => dispatch(deleteStoredStyle(styleId)))}
          onReorderStyle={editor?.styleManager?.onReorderStyle ?? ((styleId, direction) =>
            dispatch(reorderStyle({ id: styleId, direction }))
          )}
          nameFontSize={editor ? '150%' : undefined}
          inlineName={Boolean(editor)}
          knownTechniqueNames={knownTechniques.map((k) => k.name)}
          stanceLimit={{
            max: totalStances,
            current: player.player.stances.length,
          }}
          techniqueSlotLimit={slots}
          autoUseLoadout={player.player.currentAutoUseLoadout}
          autoUseSlotLimit={totalSlots}
          onImportAutoUseLoadout={editor ? undefined : ((loadout) => dispatch(addNewAutoUseLoadout(loadout)))}
        />}
        <TutorialWrapper elementId={stancesList}>
          <Box
            sx={{
              flexGrow: 1,
              position: "relative"
            }}>
            <Box
              sx={{
                position: "absolute",
                width: "100%",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                overflowY: 'auto',
                overflowX: 'hidden'
              }}>
              {!editor && <AutoUseRow
                currentLoadout={player.player.currentAutoUseLoadout}
                storedLoadouts={player.player.storedAutoUseLoadouts}
                autoUseEnabled={player.player.autoUseEnabled ?? true}
                onOpen={handleOnManageAutoUse}
                onChangeLoadout={handleChangeAutoUseLoadout}
                onToggleAutoUseEnabled={handleToggleAutoUseEnabled}
                combatEntity={combatEntity}
              />}
              {stancesRowList}
            </Box>
          </Box>
        </TutorialWrapper>
        <Box
          sx={{
            display: "flex",
            ml: editor?.footerCenter ? 0 : 2,
            ...(editor?.footerCenter && {
              position: 'relative',
              alignItems: 'center',
              flexWrap: 'wrap',
              pt: 2,
              borderTop: '1px solid rgba(157,128,71,0.35)',
            }),
          }}
          role={editor?.footerCenter ? 'group' : undefined}
          aria-label={editor?.footerCenter ? t('Trial Actions') : undefined}
          >
          {editor?.footerLeft}
          {editor?.footerCenter && <Box sx={{
            position: { xs: 'static', md: 'absolute' },
            left: { md: '50%' },
            transform: { md: 'translateX(-50%)' },
            width: { xs: '100%', md: 'auto' },
            order: { xs: 3, md: 0 },
            display: 'flex',
            justifyContent: 'center',
            mt: { xs: 1, md: 0 },
          }}>{editor.footerCenter}</Box>}
          {!editor && <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography sx={{
                  fontSize: "120%"
                }}>
                  {t(
                    'Quick access items will be easily accessible during combat beneath the Use Item button.',
                  )}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <Typography
              sx={{
                fontWeight: 600,
                alignSelf: "center",
                width: "100px",
                textAlign: "right"
              }}>
              {t('Quick Access')}
            </Typography>
          </GameTooltip>}
          {!editor && Array.from({ length: 16 }).map((_, i) => (
            <QuickAccessSlot
              key={`quick-access-${i}`}
              item={player.player.quickAccess?.[i]}
              equipped={player.player.quickAccess ?? []}
              slotType="quick-access"
              onChange={(pill) => {
                const newQuickAccess = [...(player.player.quickAccess ?? [])];
                newQuickAccess[i] = pill;
                dispatch(
                  updatePlayer({
                    ...player.player,
                    quickAccess: newQuickAccess,
                  }),
                );
              }}
            />
          ))}
          <Box sx={{
            flexGrow: 1
          }} />
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              mr: 5
            }}>
            <Typography
              sx={{
                fontSize: "100%",
                textAlign: "right"
              }}>
              <span style={{ opacity: 0.8 }}>{t('Available Stances:')}</span>{' '}
              <b>{totalStances - player.player.stances.length}</b>
            </Typography>
            {!editor && <Typography
              sx={{
                fontSize: "100%",
                textAlign: "right"
              }}>
              <span style={{ opacity: 0.8 }}>
                {t('{socialStatToName_battlesense} to next stance:', {
                  socialStatToName_battlesense: socialStatToName.battlesense,
                })}
              </span>{' '}
              <b>{10 - (player.player.socialStats.battlesense % 10)}</b>
            </Typography>}
          </Box>
          <Box
            sx={{
              alignSelf: "end",
              zIndex: 3
            }}>
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <Typography sx={{
                    fontSize: "120%"
                  }}>{t('Create Stance')}</Typography>
                </GameTooltipBox>
              )}
            >
              <Badge
                badgeContent={
                  <Box
                    style={{
                      opacity:
                        !editor && player.numStancesSeen < totalStances &&
                        player.player.stances.length < totalStances
                          ? 1
                          : 0,
                    }}
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      background: 'red',
                      color: 'white',
                      borderRadius: '50%',
                      width: '20px',
                      height: '20px',
                      mr: '20px',
                      mb: '20px',
                      p: 0.25,
                      pointerEvents: 'none'
                    }}>
                    <Typography
                      sx={{
                        lineHeight: "12px",
                        textAlign: "center"
                      }}>
                      !
                    </Typography>
                  </Box>
                }
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              >
                <GameIconButton
                  aria-label={t('Create Stance')}
                  data-controller-default={player.player.stances.length === 0 ? 'true' : undefined}
                  disabled={totalStances <= player.player.stances.length}
                  onClick={() => {
                    setEditIndex(player.player.stances.length);
                    playSfx('ChangeTab');
                  }}
                  sx={{ alignSelf: 'center' }}
                  onMouseEnter={() => playSfx('Hover')}
                >
                  <Add sx={{ width: '30px', height: '30px' }} />
                </GameIconButton>
              </Badge>
            </GameTooltip>
          </Box>
        </Box>
        {editIndex !== undefined && editingStance && (
          <GameDialog
            id="manage-stances-edit-stance"
            title={t('Edit Stance')}
            onClose={() => {
              const stance = player.player.stances[editIndex];
              if (!stance) {
                // Stance hasn't been created yet (no techniques added), just close
              } else if (
                !stance.techniques ||
                (stance.techniques.filter((e) => Boolean(e)).length === 0 && editIndex !== 0)
              ) {
                if (player.player.stances.length <= 1) {
                  return;
                }

                handleOnDelete(editIndex);
              } else if (
                !stance.name.trim() &&
                stance.techniques.length > 0 &&
                stance.techniques[0]
              ) {
                const newStance = { ...stance };

                const techniques = stance.techniques.filter((e) => e);
                newStance.name = t('{first} {last}', {
                  first: techniques[0].split(' ')[0],
                  last: techniques[techniques.length - 1].split(' ')[1],
                });

                saveStance(editIndex, newStance);
              }

              setEditIndex(undefined);
            }}
            showBackdrop
            width="lg"
            closeElementId={closeEditStanceDialog}
          >
            <EditStance
              stances={player.player.stances}
              index={editIndex}
              stance={editingStance}
              availableTechniques={knownTechniques}
              realm={player.player.realm}
              onModifyStance={saveStance}
              disableTechniqueEdit={Boolean(editor)}
              onTechniqueRightClick={handleOnTechniqueRightClick}
              combatEntity={combatEntity}
              player={player.player}
              highlightMixedStanceTechniques={
                highlightMixedStanceStep && editIndex === highlightedStanceIndex
              }
              breakthrough={breakthrough}
              rulePicker={
                <StanceRuleEditor
                  currentStance={editingStance}
                  allStances={editingStances}
                  conditionalCycles={currentCycles}
                  onRuleChange={handleEditStanceRuleChange}
                  onManageCycles={handleManageCycles}
                  hasQiDroplets={hasQiDroplets}
                  extraSeedBuffs={seedBuffs}
                  masteredTechniques={masteredTechniques}
                  size="small"
                  sx={{ width: '100%', mt: 3, flexShrink: 0 }}
                />
              }
            />
          </GameDialog>
        )}
        {editingTechnique && (
          <GameDialog
            id="manage-stances-edit-technique"
            showBackdrop
            onClose={() => {
              setEditingTechniqueName(null);
              playSfx('Cancel');
            }}
            width="lg"
            removePad
          >
            <EditTechnique technique={editingTechnique} />
          </GameDialog>
        )}

        {manageCyclesOpen && (
          <ManageConditionalCyclesDialog
            cycles={player.player.currentStyle?.conditionalCycles || []}
            conditionKeys={
              buildConditionDisplayNamesFromStances(
                player.player.stances,
                hasQiDroplets,
                undefined,
                undefined,
                seedBuffs,
                masteredTechniques,
              ).conditionKeys
            }
            onClose={() => setManageCyclesOpen(false)}
            onSave={handleSaveCycles}
          />
        )}

        {manageAutoUseOpen && (
          <ManageAutoUseItemsDialog
            currentLoadout={player.player.currentAutoUseLoadout}
            storedLoadouts={player.player.storedAutoUseLoadouts}
            maxSlots={totalSlots}
            onClose={() => setManageAutoUseOpen(false)}
            onUpdateCurrentLoadout={(loadout) => dispatch(updateCurrentAutoUseLoadout(loadout))}
            onChangeLoadout={(loadoutId) => dispatch(changeAutoUseLoadout(loadoutId))}
            onAddNewLoadout={(loadout) => dispatch(addNewAutoUseLoadout(loadout))}
            onDeleteLoadout={(loadoutId) => dispatch(deleteAutoUseLoadout(loadoutId))}
            onReorderLoadout={(loadoutId, direction) =>
              dispatch(reorderAutoUseLoadout({ id: loadoutId, direction }))
            }
          />
        )}
      </Box>
    </DndProvider>
  );
};
