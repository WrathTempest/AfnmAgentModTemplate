import { useBuildPlanningTime } from '../../hooks/useBuildPlanningTime';
import { GameFlowBinding } from '../../../mcp/GameFlowBinding';
import { defineGameFlow } from '../../../mcp/gameFlows';
import { configureStyleSchema } from '../../../../shared/gameMcp';
import { validateCombatConfiguration } from '../../../mcp/configurationValidation';
import { mechanics } from '../../../mcp/gameMechanics';
import { Avatar, Box, Typography } from '@mui/material';
import { Add } from '@mui/icons-material';
import React, { ReactNode, useCallback, useMemo, useRef, useState } from 'react';
import { t } from '../../../util/translation';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from '../../../util/HTML5Backend';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../../store';
import {
  modifyFigmentStance,
  deleteFigmentStance,
  updateFigmentStances,
  changeFigmentStyle,
  updateFigmentCurrentStyle,
  addNewFigmentStyle,
  deleteFigmentStoredStyle,
} from '../../../store/slices/breakthroughSlice';
import { getTechniqueSlots } from '../../../util/getTechniqueSlots';
import { reconcileStanceRuleAssignment } from '../../../util/storedRuleUtils';
import { buildConditionDisplayNamesFromStances } from './stanceConditionUtils';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { GameIconButton } from '../../mui/GameIconButton';
import { GameDialog } from '../GameDialog';
import { EditStance } from './EditStance';
import { StyleManager } from './StyleManager';
import { ManageConditionalCyclesDialog } from './ManageConditionalCyclesDialog';
import uuid from 'v4-uuid';
import { lifeformMap } from '../../../data/life/forms/forms';
import {
  getFigmentCombinedChain,
  getTechniquesFromChain,
} from '../../../util/getLifeformEvolutionChain';
import { createLifeformCombatEntity } from '../../../util/createLifeformCombatEntity';
import { getLifeformTechniques } from '../../../util/getLifeformTechniques';
import { StoredStance, StoredRule, CombatEntity, ConditionalCycle } from '../../../types/entity';
import { StanceRow } from './StanceRow';
import { StanceGroupHeader } from './StanceGroupHeader';
import { techniqueMap } from '../../../data/techniques/techniques';
import { createLifeformBaseStats } from '../../../util/createLifeformBaseStats';
import { BuffIcon } from '../BuffIcon';
import { getNextRotationPosition } from '../../../util/getNextRotationPosition';
import { KnownTechnique, Technique } from '../../../types/technique';
import {
  getLifeformRealmForFigment,
  getLifeformRealmProgressForFigment,
} from '../../../util/lifeformRealm';
import { getFigmentCustomIdleUrl } from '../../../util/getFigmentCustomImages';
import {
  computeStanceGroups,
  indexStanceGroupSnapshot,
  snapshotStanceGroups,
} from '../../../util/stanceGrouping';
import { getStanceDragId } from './stanceDrag';
import { useStanceDragOrder } from './useStanceDragOrder';

interface FigmentStanceRowProps {
  index: number;
  /** Stance for this row (passed in to keep the row referentially stable). */
  stance: StoredStance;
  /** All stances. Needed by StanceRuleEditor for conflict detection. */
  allStances: StoredStance[];
  setEditIndex: (index: number) => void;
  combatEntity: CombatEntity;
  slots: number;
  /** Pre-computed technique lookup (memoised at the parent). */
  getTechnique: (name: string) => Technique | undefined;
  /** Stable callbacks passed down from the parent. */
  onRuleChange: (
    index: number,
    rule: StoredRule | undefined,
    conflictingStanceIndex?: number,
  ) => void;
  conditionalCycles: ConditionalCycle[];
  onManageCycles: () => void;
  onDuplicate: (index: number) => void;
  onDelete: (index: number) => void;
  onReorder: (fromIndex: number, count: number, hoverIndex: number) => number;
  onDragStart: () => void;
  onDragEnd: (commit: boolean) => void;
  inGroup: boolean;
  deleteDisabled: boolean;
  evolutionPath: string[];
  assignedTiers: Record<string, number>;
}

const FigmentStanceRowImpl: React.FC<FigmentStanceRowProps> = ({
  index,
  stance,
  allStances,
  setEditIndex,
  combatEntity,
  slots,
  getTechnique,
  onRuleChange,
  conditionalCycles,
  onManageCycles,
  onDuplicate,
  onDelete,
  onReorder,
  onDragStart,
  onDragEnd,
  inGroup,
  deleteDisabled,
  evolutionPath,
  assignedTiers,
}) => {
  const handleRuleChange = useCallback(
    (rule: StoredRule | undefined, conflictingStanceIndex?: number) => {
      onRuleChange(index, rule, conflictingStanceIndex);
    },
    [index, onRuleChange],
  );

  const handleDuplicate = useCallback(() => {
    onDuplicate(index);
  }, [index, onDuplicate]);

  const handleDelete = useCallback(() => {
    onDelete(index);
  }, [index, onDelete]);

  const handleReorder = useCallback(
    (fromIndex: number, count: number, hoverIndex: number): number => {
      return onReorder(fromIndex, count, hoverIndex);
    },
    [onReorder],
  );

  return (
    <StanceRow
      stance={stance}
      index={index}
      allStances={allStances}
      slots={slots}
      combatEntity={combatEntity}
      getTechnique={getTechnique}
      conditionalCycles={conditionalCycles}
      onManageCycles={onManageCycles}
      onEdit={setEditIndex}
      onRuleChange={handleRuleChange}
      onDuplicate={handleDuplicate}
      onDelete={handleDelete}
      onReorder={handleReorder}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      inGroup={inGroup}
      showReorderButtons
      deleteDisabled={deleteDisabled}
      showDeleteConfirmation={false}
      evolutionPath={evolutionPath}
      assignedTiers={assignedTiers}
    />
  );
};

// Memo so each stance row only re-renders when its own props actually change.
// The expensive createLifeformCombatEntity is computed once at the parent and
// passed down so the row never triggers it.
const FigmentStanceRow = React.memo(FigmentStanceRowImpl);

// Stable empty fallbacks so memoised hooks can run before the early-return
// guards and still produce referentially-stable results when inputs are
// missing. Without these, every render would allocate a new `[]` / `{}` and
// defeat the row-level React.memo.
const EMPTY_STANCES: StoredStance[] = [];
const EMPTY_CONDITIONAL_CYCLES: ConditionalCycle[] = [];
const EMPTY_CHAIN: string[] = [];
const EMPTY_ASSIGNED_TIERS: Record<string, number> = {};
const EMPTY_KNOWN_TECHNIQUES: KnownTechnique[] = [];

interface FigmentStancesManagerProps {
  /** Override which figment's stances to edit. Defaults to the currently
   *  evoked figment, which preserves the techniques screen behaviour. */
  figmentId?: string;
}

export const FigmentStancesManager: React.FC<FigmentStancesManagerProps> = ({
  figmentId: overrideFigmentId,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();

  const evokedFigmentId = useSelector(
    (state: RootState) => state.breakthrough.lifeFlourishing?.evokedFigmentId,
  );
  const player = useSelector((state: RootState) => state.player.player);
  const targetFigmentId = overrideFigmentId ?? evokedFigmentId;
  const storedFigment = useSelector((state: RootState) =>
    state.breakthrough.lifeFlourishing?.storedFigments?.find((f) => f.id === targetFigmentId),
  );
  useBuildPlanningTime(storedFigment ? 'stances' : undefined);
  const figmentUpgrades = useSelector(
    (state: RootState) => state.breakthrough.lifeFlourishing?.figmentUpgrades,
  );
  const figmentEnhancementBoost = figmentUpgrades?.enhancement ?? 0;

  const [editIndex, setEditIndex] = useState<number | undefined>(undefined);
  const [manageCyclesOpen, setManageCyclesOpen] = useState(false);

  // Derived values used by hooks below. They fall back to stable empty
  // references so the useMemo/useCallback hooks can always run before the
  // early-return guards without violating the rules of hooks.
  const primaryForm = storedFigment?.primarySpecies
    ? lifeformMap[storedFigment.primarySpecies]
    : undefined;
  const stances = storedFigment?.stances ?? EMPTY_STANCES;
  const currentCycles = storedFigment?.currentStyle?.conditionalCycles ?? EMPTY_CONDITIONAL_CYCLES;
  const figmentRealm = storedFigment ? getLifeformRealmForFigment(storedFigment).realm : null;
  const figmentRealmProgress = storedFigment
    ? getLifeformRealmProgressForFigment(storedFigment)
    : null;
  const assignedTiers = storedFigment?.assignedTiers ?? EMPTY_ASSIGNED_TIERS;

  // Figments fight inner-world combat at their lifeform realm (Life Flourishing),
  // not Core Formation, so the stance length must match what combat allows.
  const slots = useMemo(() => (figmentRealm ? getTechniqueSlots(figmentRealm) : 0), [figmentRealm]);

  const combinedChain = useMemo(
    () =>
      storedFigment && storedFigment.primarySpecies
        ? getFigmentCombinedChain(storedFigment.primarySpecies, storedFigment.secondarySpecies)
        : EMPTY_CHAIN,
    [storedFigment],
  );

  // Evolution chain techniques + essence threshold techniques the figment
  // currently has assigned, deduplicated by name. The global figment-upgrade
  // enhancement boost (earned from incursion victories) is applied so every
  // place the lifeform's techniques are displayed shows the same numbers as
  // inner-world combat will use.
  const availableTechniques = useMemo<KnownTechnique[]>(() => {
    if (!storedFigment) return EMPTY_KNOWN_TECHNIQUES;
    const chainTechniques = getTechniquesFromChain(combinedChain);
    const essenceTechniques = getLifeformTechniques([], assignedTiers);
    const seenTechNames = new Set<string>();
    const result: KnownTechnique[] = [];
    chainTechniques.forEach((tech) => {
      if (seenTechNames.has(tech.name)) return;
      seenTechNames.add(tech.name);
      result.push({ name: tech.name, enhancement: figmentEnhancementBoost });
    });
    essenceTechniques.forEach((tech) => {
      if (seenTechNames.has(tech.name)) return;
      seenTechNames.add(tech.name);
      result.push({ name: tech.name, enhancement: figmentEnhancementBoost });
    });
    return result;
  }, [combinedChain, assignedTiers, figmentEnhancementBoost, storedFigment]);

  // Combat entity carries the essence-assigned buffs in addition to
  // evolution-chain buffs so passive previews show the full set. Memoised so
  // every dispatch (e.g. selecting a technique, duplicating a stance) does not
  // rebuild the entire buff/power pipeline.
  const combatEntity = useMemo<CombatEntity | null>(() => {
    if (!primaryForm || !storedFigment || !figmentRealm || !figmentRealmProgress) return null;
    return createLifeformCombatEntity(
      primaryForm,
      createLifeformBaseStats(figmentRealm),
      figmentRealm,
      figmentRealmProgress,
      combinedChain,
      assignedTiers,
      figmentUpgrades,
      player.socialStats?.battlesense,
    );
  }, [
    primaryForm,
    storedFigment,
    figmentRealm,
    figmentRealmProgress,
    combinedChain,
    assignedTiers,
    figmentUpgrades,
    player.socialStats?.battlesense,
  ]);

  // Build a stable technique lookup table once per render of the relevant
  // inputs. Without this each FigmentStanceRow created a fresh closure that
  // re-scanned the technique map on every call, defeating the row-level memo.
  const techniqueLookup = useMemo(() => {
    const map = new Map<string, Technique>();
    if (figmentEnhancementBoost <= 0) {
      for (const known of availableTechniques) {
        const base = techniqueMap[known.name];
        if (base) map.set(known.name, base);
      }
    } else {
      for (const known of availableTechniques) {
        const base = techniqueMap[known.name];
        if (base) {
          map.set(known.name, {
            ...base,
            enhancement: (base.enhancement ?? 0) + figmentEnhancementBoost,
          });
        }
      }
    }
    return map;
  }, [availableTechniques, figmentEnhancementBoost]);

  const getTechnique = useCallback((name: string) => techniqueLookup.get(name), [techniqueLookup]);

  // Stable callbacks so the memoised FigmentStanceRow only re-renders when its
  // own props actually change.
  const handleOnRuleChange = useCallback(
    (index: number, rule: StoredRule | undefined, _conflictingStanceIndex?: number) => {
      if (!targetFigmentId) return;
      // Every transition (insert, remove, change kind, change position,
      // change cycle) is funneled through the same reconciler so positional
      // buckets stay contiguous from 0 - no gaps, no duplicates. The
      // `_conflictingStanceIndex` argument is left over from the old
      // "clear the conflicting stance" behaviour and is intentionally unused.
      const updates = reconcileStanceRuleAssignment(stances, index, rule);
      for (const update of updates) {
        dispatch(
          modifyFigmentStance({
            figmentId: targetFigmentId,
            index: update.index,
            stance: update.stance,
          }),
        );
      }
    },
    [dispatch, targetFigmentId, stances],
  );

  const handleManageCycles = useCallback(() => {
    setManageCyclesOpen(true);
  }, []);

  const handleSaveCycles = useCallback(
    (newCycles: ConditionalCycle[]) => {
      if (!targetFigmentId || !storedFigment) return;

      const newCycleIds = new Set(newCycles.map((cycle) => cycle.id));
      const removedCycleIds = new Set(
        currentCycles.filter((cycle) => !newCycleIds.has(cycle.id)).map((cycle) => cycle.id),
      );
      const updatedStances =
        removedCycleIds.size > 0
          ? stances.map((stance) =>
              stance.stanceRule?.kind === 'conditionalRotation' &&
              removedCycleIds.has(stance.stanceRule.cycleId)
                ? { ...stance, stanceRule: undefined }
                : stance,
            )
          : stances;

      dispatch(updateFigmentStances({ figmentId: targetFigmentId, stances: updatedStances }));
      dispatch(
        updateFigmentCurrentStyle({
          figmentId: targetFigmentId,
          style: {
            ...(storedFigment.currentStyle ?? { name: '', id: uuid(), autoName: true }),
            stances: updatedStances,
            conditionalCycles: newCycles,
          },
        }),
      );
    },
    [currentCycles, dispatch, stances, storedFigment, targetFigmentId],
  );

  const handleOnDuplicate = useCallback(
    (index: number) => {
      if (!targetFigmentId) return;
      const duplicatedStance = { ...stances[index], stanceRule: undefined };
      const newStances = [...stances];
      newStances.splice(index + 1, 0, duplicatedStance);
      dispatch(updateFigmentStances({ figmentId: targetFigmentId, stances: newStances }));
    },
    [dispatch, targetFigmentId, stances],
  );

  const handleOnDelete = useCallback(
    (index: number) => {
      if (!targetFigmentId) return;
      // Deleting a stance that held a positional rule leaves a gap; reconcile
      // against an "unassigned" rule so the other stances in that bucket shift
      // down to fill it before we drop the stance from the array.
      const updates = reconcileStanceRuleAssignment(stances, index, undefined);
      for (const update of updates) {
        dispatch(
          modifyFigmentStance({
            figmentId: targetFigmentId,
            index: update.index,
            stance: update.stance,
          }),
        );
      }
      dispatch(deleteFigmentStance({ figmentId: targetFigmentId, index }));
    },
    [dispatch, targetFigmentId, stances],
  );

  const commitStanceOrder = useCallback(
    (orderedStances: StoredStance[]) => {
      if (!targetFigmentId) return;
      dispatch(updateFigmentStances({ figmentId: targetFigmentId, stances: orderedStances }));
    },
    [dispatch, targetFigmentId],
  );

  const {
    displayedItems: displayedStances,
    isDragging: isStanceDragging,
    beginDrag,
    previewReorder: handleOnReorder,
    finishDrag: handleDragEnd,
  } = useStanceDragOrder(stances, commitStanceOrder);

  const automaticGroups = useMemo(
    () => computeStanceGroups(stances, currentCycles),
    [stances, currentCycles],
  );
  const currentGroupSnapshot = useMemo(
    () => snapshotStanceGroups(stances, automaticGroups),
    [stances, automaticGroups],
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

  const [collapsedGroupIds, setCollapsedGroupIds] = useState<Set<string>>(() => new Set<string>());

  const toggleGroupCollapsed = useCallback((id: string) => {
    setCollapsedGroupIds((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  // Memoised row list so React can skip rebuilding it when nothing relevant
  // changed. The DndProvider is kept here so dragging still works across the
  // full list.
  const stancesRowList = useMemo<ReactNode[]>(() => {
    if (!targetFigmentId || !combatEntity) return [];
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
            key={`figment-stance-group-${group.id}`}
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
        <FigmentStanceRow
          key={getStanceDragId(stance)}
          index={stanceIndex}
          stance={stance}
          allStances={stances}
          setEditIndex={setEditIndex}
          combatEntity={combatEntity}
          slots={slots}
          getTechnique={getTechnique}
          conditionalCycles={currentCycles}
          onManageCycles={handleManageCycles}
          onRuleChange={handleOnRuleChange}
          onDuplicate={handleOnDuplicate}
          onDelete={handleOnDelete}
          onReorder={handleOnReorder}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          inGroup={Boolean(group)}
          deleteDisabled={stances.length === 1}
          evolutionPath={combinedChain}
          assignedTiers={assignedTiers}
        />,
      );
    }
    return list;
  }, [
    targetFigmentId,
    displayedStances,
    combatEntity,
    slots,
    getTechnique,
    handleOnRuleChange,
    currentCycles,
    handleManageCycles,
    handleOnDuplicate,
    handleOnDelete,
    handleOnReorder,
    handleDragStart,
    handleDragEnd,
    combinedChain,
    assignedTiers,
    currentCycles,
    groupByStance,
    collapsedGroupIds,
    toggleGroupCollapsed,
  ]);

  if (!targetFigmentId || !storedFigment) {
    return (
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Typography
          sx={{
            fontSize: '150%',
            opacity: 0.5,
          }}
        >
          {t('No figment manifested')}
        </Typography>
      </Box>
    );
  }

  // A primary species is enough to build stances; the secondary is optional.
  if (!storedFigment.primarySpecies) {
    return (
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Typography
          sx={{
            fontSize: '150%',
            opacity: 0.5,
          }}
        >
          {t('Configure figment species first')}
        </Typography>
      </Box>
    );
  }

  if (!primaryForm) {
    return (
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Typography
          sx={{
            fontSize: '150%',
            opacity: 0.5,
          }}
        >
          {t('Figment species not found')}
        </Typography>
      </Box>
    );
  }

  // From here down the early-return guarantees hold:
  //   targetFigmentId, storedFigment, primaryForm, combatEntity are all defined.
  const displayName = storedFigment.customName ?? storedFigment.autoName ?? primaryForm.role;
  // Honour the player's uploaded portrait when present; fall back to the species
  // default so the avatar matches every other Life Flourishing surface.
  const figmentImage = getFigmentCustomIdleUrl(storedFigment.customImages) ?? primaryForm.image;

  return (
    <DndProvider backend={HTML5Backend}>
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <GameFlowBinding flow={() => defineGameFlow(configureStyleSchema.omit({ expectedRevision: true, dryRun: true }), {
          name: 'configure_figment_style',
          description: 'Set every figment stance, rule and conditional cycle together using its current species and essence techniques.',
          priority: 0,
          state: { figment: targetFigmentId, current: storedFigment.currentStyle, stances, slots },
          options: [...availableTechniques.map(known => ({ id: known.name, kind: 'technique' })), ...buildConditionDisplayNamesFromStances(stances, false, combinedChain, assignedTiers).conditionKeys.map(id => ({ id, kind: 'condition' }))],
          optionDetails: option => typeof option.id === 'string' && techniqueLookup.has(option.id) ? mechanics(techniqueLookup.get(option.id)!) : {},
          plan(input) {
            const proposed = input.stances.map(stance => ({ ...stance, stanceRule: stance.stanceRule ?? undefined }));
            const conditions = buildConditionDisplayNamesFromStances(proposed, false, combinedChain, assignedTiers).conditionKeys;
            const errors = validateCombatConfiguration(proposed, input.cycles, { maxStances: 100, slots, techniques: techniqueLookup, conditions: new Set(conditions) });
            if (errors.length) throw new Error(JSON.stringify(errors.slice(0, 10)));
            return {
              summary: input,
              commit: () => {
                const style = {
                  ...storedFigment.currentStyle,
                  id: input.createNew ? uuid() : (storedFigment.currentStyle?.id ?? uuid()),
                  name: input.name,
                  autoName: false,
                  stances: proposed,
                  conditionalCycles: input.cycles,
                };
                const payload = { figmentId: targetFigmentId, style };
                if (input.createNew) {
                  dispatch(addNewFigmentStyle(payload));
                } else {
                  dispatch(updateFigmentStances({ figmentId: targetFigmentId, stances: proposed }));
                  dispatch(updateFigmentCurrentStyle(payload));
                }
              },
            };
          },
        })} />
        {/* Figment Display - Shows both species */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            p: 2,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
            }}
          >
            {/* Primary and Secondary species images */}
            <Box
              sx={{
                position: 'relative',
                height: 80,
              }}
            >
              <Avatar
                src={figmentImage}
                sx={{
                  width: 70,
                  height: 70,
                  border: '3px solid gold',
                  position: 'absolute',
                  right: 0,
                  zIndex: 2,
                }}
              />
            </Box>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <Typography
                sx={{
                  fontSize: '200%',
                  fontWeight: 600,
                }}
              >
                {displayName}
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  gap: 1,
                  mt: 1,
                }}
              >
                {combatEntity!.buffs.map((buff, i) => (
                  <BuffIcon
                    key={buff.uniqueId ?? buff.name + i}
                    buff={buff}
                    entity={combatEntity!}
                    size={32}
                  />
                ))}
              </Box>
            </Box>
          </Box>
        </Box>

        {/* Style Management */}
        <Box
          sx={{
            mb: 1,
          }}
        >
          <StyleManager
            currentStyle={storedFigment.currentStyle}
            storedStyles={storedFigment.storedStyles}
            stances={stances}
            onUpdateCurrentStyle={(style) =>
              dispatch(updateFigmentCurrentStyle({ figmentId: targetFigmentId, style }))
            }
            onChangeStyle={(styleId) =>
              dispatch(changeFigmentStyle({ figmentId: targetFigmentId, styleId }))
            }
            onAddNewStyle={(style) =>
              dispatch(addNewFigmentStyle({ figmentId: targetFigmentId, style }))
            }
            onDeleteStoredStyle={(styleId) =>
              dispatch(deleteFigmentStoredStyle({ figmentId: targetFigmentId, styleId }))
            }
            nameFontSize="200%"
            knownTechniqueNames={availableTechniques.map((t) => t.name)}
          />
        </Box>

        {/* Stances List */}
        <Box
          sx={{
            flexGrow: 1,
            position: 'relative',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              overflowY: 'auto',
              overflowX: 'hidden',
            }}
          >
            {stancesRowList}
          </Box>
        </Box>

        {/* Add Stance Button */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            m: 2,
          }}
        >
          <GameIconButton
            onClick={() => {
              setEditIndex(stances.length);
              playSfx('ChangeTab');
            }}
            sx={{ alignSelf: 'center' }}
            onMouseEnter={() => playSfx('Hover')}
          >
            <Add sx={{ width: '30px', height: '30px' }} />
          </GameIconButton>
        </Box>

        {editIndex !== undefined && figmentRealm && (
          <GameDialog
            id="figment-edit-stance"
            title={t('Edit Figment Stance')}
            onClose={() => {
              setEditIndex(undefined);
            }}
            showBackdrop
            width="lg"
          >
            <EditStance
              stances={stances}
              index={editIndex}
              stance={
                editIndex < stances.length
                  ? stances[editIndex]
                  : {
                      name: '',
                      autoName: true,
                      techniques: [],
                      stanceRule: { kind: 'rotation', position: getNextRotationPosition(stances) },
                    }
              }
              availableTechniques={availableTechniques}
              realm={figmentRealm}
              onModifyStance={(index, stance) =>
                dispatch(modifyFigmentStance({ figmentId: targetFigmentId, index, stance }))
              }
              combatEntity={combatEntity!}
              disableTechniqueEdit
              techniqueFilterPreferenceScope="lifeform"
            />
          </GameDialog>
        )}
        {manageCyclesOpen && (
          <ManageConditionalCyclesDialog
            cycles={currentCycles}
            conditionKeys={
              buildConditionDisplayNamesFromStances(stances, false, combinedChain, assignedTiers)
                .conditionKeys
            }
            onClose={() => setManageCyclesOpen(false)}
            onSave={handleSaveCycles}
          />
        )}
      </Box>
    </DndProvider>
  );
};
