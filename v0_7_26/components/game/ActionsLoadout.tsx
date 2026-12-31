import { calculatePoolCost } from '../../util/getActionCost';
import {
  Box,
  Dialog,
  Divider,
  IconButton,
  Tab,
  TextField,
  Typography,
  Chip,
  useTheme,
} from '@mui/material';
import type { Identifier, XYCoord } from 'dnd-core';
import React, { ReactNode, useMemo, useRef, useState } from 'react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from '../../util/HTML5Backend';
import { useDispatch, useSelector } from 'react-redux';
import { waitAction } from '../../data/crafting/waitAction';
import type { RootState } from '../../store';
import { getCraftingVariables } from '../../util/craftingUtils';
import {
  addNewCraftingLoadout,
  addNewCraftingAutoUseLoadout,
  changeCraftingAutoUseLoadout,
  changeCraftingLoadout,
  deleteCraftingAutoUseLoadout,
  deleteCraftingLoadout,
  reorderCraftingAutoUseLoadout,
  reorderCraftingLoadout,
  setCraftingAutoUseEnabled,
  updateCraftingLoadout,
  updateCurrentCraftingAutoUseLoadout,
  updateCurrentStoredCraftingLoadout,
  updatePlayer,
} from '../../store/slices/playerSlice';
import { CraftingTechnique, craftingTechniqueType } from '../../types/craftingTechnique';
import type { CraftingTechniqueEffect } from '../../types/craftingTechnique';
import { AutoUseLoadout, CraftingEntity, StoredCraftingLoadout } from '../../types/entity';
import { realmToName, realmToTier } from '../../types/realm';
import { usePlayerCraftingEntities } from '../hooks/usePlayerCraftingEntities';
import { groupActionsGrid } from '../../util/groupItems';
import { usePlaySfx } from '../audio/usePlaySfx';
import { CraftingTechniqueTooltip } from '../tooltip/CraftingTechniqueTooltip';
import { GameTooltip } from '../tooltip/GameTooltip';
import CraftingActionComponent from './CraftingActionComponent';
import { defaultProgressState, defaultRecipeStats } from '../tooltip/defaultCraftingState';
import { GameTooltipBox } from '../tooltip/GameTooltipBox';
import {
  AddOutlined,
  AutorenewOutlined,
  CancelOutlined,
  CheckCircleOutlined,
  ContentCopy,
  DeleteOutlined,
  Done,
  EditOutlined,
  FileDownloadOutlined,
  FileUploadOutlined,
  KeyboardArrowDown,
  KeyboardArrowUp,
  Search,
} from '@mui/icons-material';
import { PopoverButton } from '../mui/PopoverButton';
import { GameDialog } from './GameDialog';
import { GameButton } from '../mui/GameButton';
import { generateCraftingLoadoutName } from '../../util/generateLoadoutName';
import uuid from 'v4-uuid';
import GestureGroupedVirtuoso from '../mui/GestureGroupedVirtuoso';
import { QuickAccessSlot } from './techniques/QuickAccessSlot';
import { getCraftingLoadoutLength } from '../../util/getCraftingLoadoutLength';
import { craftingTechniqueFromKnown } from '../../util/craftingTechniqueFromKnown';
import { unknownAction } from '../../data/crafting/unknownAction';
import { craftingTechniqueTypeToName } from '../../types/crafting';
import { itemMap } from '../../data/items/items';
import {
  autoUseLoadoutForExport,
  autoUseLoadoutFromImport,
  ExportedAutoUseLoadout,
  parseExportedAutoUseLoadout,
  planAutoUseImport,
  validateAutoUseImport,
} from '../../util/autoUseLoadoutTransfer';
import { AutoUseImportPanel } from './techniques/AutoUseImportPanel';
import { ScrollableTabs } from '../mui/ScrollableTabs';
import { fuzzyMatch } from '../../util/fuzzyMatch';
import { createTooltipSearchText } from '../tooltip/tooltipSearchText';
import { getSeparatorBackground } from '../../util/getSeparatorBackground';
import { EditCraftingTechnique } from './techniques/EditCraftingTechnique';
import { KnownCraftingTechnique } from '../../types';
import { itemKindPluralToName } from '../../types/item';
import { t } from '../../util/translation';
import { Panel, DiamondBullet, DottedLeader } from '../../screens/pillarGrid/pillarDialogStyle';
import { glow } from '../../screens/pillarGrid/pillarDialogTheme';
import ItemComponent from './ItemComponent';
import { ItemTooltip } from '../tooltip/ItemTooltip';
import { TooltipLine } from '../tooltip/TooltipLine';
import { getFullItem } from '../../util/getFullItem';
import { formatRuleBlocksText, getRuleBlocks } from '../../util/storedRuleUtils';
import {
  getCraftingBuffsFromEffects,
  getFrequentlyReferencedBuffNames,
  getReferencedBuffNames,
} from '../tooltip/craftingBuffUtils';
import { ManageCraftingAutoUseItemsDialog } from './crafting/ManageCraftingAutoUseItemsDialog';
import { AutoUseRowControls } from './AutoUseControls';
import { useControllerReorder } from '../controller/useControllerReorder';

export interface DragItem {
  index: number;
  id: string;
  type: string;
}

interface EditLoadoutSlotProps {
  index: number;
  technique: string;
  variables: Record<string, number>;
  craftingEntity: CraftingEntity;
  onEditTechnique: (technique: KnownCraftingTechnique | null) => void;
  onDragChange: (dragging: boolean) => void;
  isDraggingSlot: boolean;
}
const EditLoadoutSlot: React.FC<EditLoadoutSlotProps> = (props) => {
  const dispatch = useDispatch();
  const playSfx = usePlaySfx();
  const player = useSelector((state: RootState) => state.player.player);

  const ref = useRef<HTMLDivElement>(null);
  useControllerReorder(ref, (offset) => {
    const loadout = player.craftingLoadout.filter(Boolean);
    const destination = props.index + offset;
    if (destination < 0 || destination >= loadout.length) return;
    const [moved] = loadout.splice(props.index, 1);
    loadout.splice(destination, 0, moved);
    dispatch(updateCraftingLoadout(loadout));
  });
  const [{ handlerId }, drop] = useDrop<DragItem, void, { handlerId: Identifier | null }>({
    accept: itemKindPluralToName['action'],
    collect(monitor) {
      return {
        handlerId: monitor.getHandlerId(),
      };
    },
    hover(item: DragItem, monitor) {
      if (!ref.current) {
        return;
      }
      const currentLoadout = player.craftingLoadout;
      const dragIndex = currentLoadout.indexOf(item.id);
      const hoverIndex = currentLoadout.indexOf(props.technique);

      // Don't replace items with themselves
      if (dragIndex < 0 || hoverIndex < 0 || dragIndex === hoverIndex) {
        return;
      }

      const hoverBoundingRect = ref.current?.getBoundingClientRect();

      const hover14X = (hoverBoundingRect.right - hoverBoundingRect.left) * 0.25;
      const hover34X = (hoverBoundingRect.right - hoverBoundingRect.left) * 0.75;

      const clientOffset = monitor.getClientOffset();

      const hoverClientX = (clientOffset as XYCoord).x - hoverBoundingRect.left;

      if (dragIndex < hoverIndex && hoverClientX < hover14X) {
        return;
      }

      if (dragIndex > hoverIndex && hoverClientX > hover34X) {
        return;
      }

      const newLoadout = [...currentLoadout];

      const dragged = newLoadout[dragIndex];
      newLoadout.splice(dragIndex, 1);
      newLoadout.splice(hoverIndex, 0, dragged);

      dispatch(updateCraftingLoadout(newLoadout));

      item.index = hoverIndex;
    },
  });

  const [{ isDragging }, drag] = useDrag({
    type: itemKindPluralToName['action'],
    item: () => {
      props.onDragChange(true);
      return { id: props.technique, index: props.index };
    },
    end: () => {
      props.onDragChange(false);
    },
    collect: (monitor) => ({
      isDragging: monitor.getItem()?.index === props.index,
    }),
  });

  const opacity = isDragging ? 0.5 : 1;
  drag(drop(ref));

  const technique = craftingTechniqueFromKnown(
    player.craftingTechniques.find((e) => e.technique === props.technique),
  );
  // Treat unknown techniques as empty slots (issue #8979), mirroring the
  // combat stance pattern where unknown entries are skipped entirely. The
  // unknownAction placeholder would otherwise render with successChance 0 and
  // open a mastery dialog full of "Mastery not found." rows.
  if (
    !technique ||
    technique.name === unknownAction.name ||
    technique.icon === unknownAction.icon
  ) {
    return null;
  }

  const successChance = technique.successChance + (props.variables.successChanceBonus || 0);

  let poolCost = technique.poolCost;

  poolCost = calculatePoolCost(poolCost, props.variables.qiCostReduction, 0, props.variables.qiCostPenalty);

  return (
    <Box
      data-controller-context-label={t('Edit')}
      data-handler-id={handlerId}
      sx={{
        cursor: 'grab',
        pointerEvents: 'all',
      }}
      onMouseEnter={() => playSfx('Hover')}
      onContextMenu={(e) => {
        e.preventDefault();
        const known = player.craftingTechniques.find((kt) => kt.technique === technique.name);
        if (known) {
          props.onEditTechnique(known);
          playSfx('ChangeTab');
        }
      }}
      style={{
        opacity: opacity,
      }}
    >
      <GameTooltip
        key={technique.name}
        disabled={props.isDraggingSlot}
        provider={() => (
          <CraftingTechniqueTooltip
            technique={technique}
            entity={props.craftingEntity}
            recipe={defaultRecipeStats}
            progressState={defaultProgressState}
          />
        )}
      >
        <Box>
          <CraftingActionComponent
            actionRef={ref}
            controllerKey={props.technique}
            controllerSlot={`crafting-loadout:${props.index}`}
            controllerDefault={props.index === 0}
            controllerConfirmLabel={t('Remove')}
            canUse
            onClick={() => {
              dispatch(
                updateCraftingLoadout(
                  player.craftingLoadout.filter((e) => Boolean(e) && e !== technique.name),
                ),
              );
              playSfx('Cancel');
            }}
            technique={technique}
            successChance={successChance}
            overridePoolCost={poolCost}
          />
        </Box>
      </GameTooltip>
    </Box>
  );
};

interface CraftingAutoUseRowProps {
  /** The player's current crafting auto-use loadout. */
  currentLoadout: AutoUseLoadout | undefined;
  /** All saved crafting auto-use loadouts for the loadout switcher. */
  storedLoadouts: AutoUseLoadout[] | undefined;
  /** Whether the crafting auto-use loadout is currently enabled. */
  autoUseEnabled: boolean;
  onOpen: () => void;
  onChangeLoadout: (loadoutId: string) => void;
  onToggleAutoUseEnabled: (enabled: boolean) => void;
  /** Pre-computed crafting entity, threaded down so row renders stay cheap. */
  craftingEntity: CraftingEntity;
}

// Mirrors the combat AutoUseRow at the top of `ManageStances`, down to the
// loadout switcher and kill switch it shares through AutoUseRowControls. Shows
// the player's configured crafting-auto-use loadout right above the technique
// slots on the loadout page, so the pills/reagents queued for the next craft
// are visible without having to start a craft first.
const CraftingAutoUseRow: React.FC<CraftingAutoUseRowProps> = ({
  currentLoadout,
  storedLoadouts,
  autoUseEnabled,
  onOpen,
  onChangeLoadout,
  onToggleAutoUseEnabled,
  craftingEntity,
}) => {
  const player = useSelector((state: RootState) => state.player.player);
  const autoUseItems = useMemo(() => currentLoadout?.slots ?? [], [currentLoadout]);

  const displayItems = useMemo(
    () => autoUseItems.filter((slot) => !!slot.item).slice(0, 25),
    [autoUseItems],
  );

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 0.5,
        px: 1,
        py: 0.75,
        mb: 0.5,
        backgroundColor: 'rgba(255, 255, 255, 0.03)',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
      }}
    >
      <Typography
        sx={{
          fontWeight: 600,
          fontSize: '90%',
          opacity: 0.7,
          flexShrink: 0,
          mr: 0.5,
        }}
      >
        {t('Auto-use items')}
      </Typography>
      {displayItems.length === 0 ? (
        <Typography
          sx={{
            fontSize: '85%',
            opacity: 0.3,
            fontStyle: 'italic',
          }}
        >
          {t('None configured')}
        </Typography>
      ) : (
        displayItems.map((autoUseItem, index) => {
          const itemName = autoUseItem.item;
          const maxCount = autoUseItem.maxCount;
          const item = getFullItem(itemName ? { name: itemName } : undefined);
          const itemEffects =
            item && 'effects' in item && Array.isArray((item as { effects: unknown }).effects)
              ? (item as { effects: CraftingTechniqueEffect[] }).effects
              : undefined;
          const buffCannotStack = getCraftingBuffsFromEffects(itemEffects).some(
            (b) => b.canStack === false,
          );
          const conditionSummary = formatRuleBlocksText(getRuleBlocks(autoUseItem));

          return (
            <GameTooltip
              key={`crafting-auto-use-preview-${index}`}
              provider={() => (
                <>
                  <ItemTooltip
                    item={item}
                    equipped={undefined}
                    entity={undefined}
                    craftingEntity={craftingEntity}
                    player={player}
                  />
                  <GameTooltipBox>
                    <TooltipLine>
                      {conditionSummary
                        ? t('Condition: {condition}', {
                            condition: conditionSummary,
                          })
                        : t('Always use')}
                    </TooltipLine>
                    <TooltipLine sx={{ opacity: 0.7 }}>
                      {maxCount !== undefined && maxCount > 0
                        ? t('Max per craft: {maxCount}', { maxCount })
                        : buffCannotStack
                          ? t('Max per craft: Once')
                          : t('Max per craft: Unlimited')}
                    </TooltipLine>
                  </GameTooltipBox>
                </>
              )}
            >
              <Box>
                <ItemComponent item={item} equipped={false} size="34px" showIfZero />
              </Box>
            </GameTooltip>
          );
        })
      )}
      {displayItems.length !== autoUseItems.length && (
        <Typography
          sx={{
            alignSelf: 'end',
          }}
        >
          ...
        </Typography>
      )}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, ml: 'auto' }}>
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

export const ActionsLoadout: React.FC = () => {
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const playSfx = usePlaySfx();
  const dispatch = useDispatch();
  const p = useTheme().palette.pillar;
  const [filter, setFilter] = useState<string>('all');
  const [contentFilter, setContentFilter] = useState<string>('');

  const [editName, setEditName] = useState<boolean>(false);
  const [currentName, setCurrentName] = useState<string>('');
  const [deletePrompt, setDeletePrompt] = useState<StoredCraftingLoadout | undefined>(undefined);
  const [editingTechniqueName, setEditingTechniqueName] = useState<string | null>(null);
  const [pendingImport, setPendingImport] = useState<string[] | undefined>(undefined);
  const [pendingImportAutoUse, setPendingImportAutoUse] = useState<
    ExportedAutoUseLoadout | undefined
  >(undefined);
  // Lets the player opt out of auto-use items on this import when their save
  // is missing a mod or item the loadout references. Reset whenever the
  // pending import is cleared.
  const [pendingImportAutoUseOptOut, setPendingImportAutoUseOptOut] = useState(false);
  const [isDraggingSlot, setIsDraggingSlot] = useState<boolean>(false);
  const draggedSlot = useRef(false);
  // Mirrors ManageStances' manageAutoUseOpen: toggles the crafting
  // auto-use loadout dialog opened from the row embedded above the slots.
  const [manageAutoUseOpen, setManageAutoUseOpen] = useState<boolean>(false);

  const player = useSelector((state: RootState) => state.player.player);
  const totalCraftingLoadouts = player.storedCraftingLoadouts?.length ?? 0;
  const craftingEntity = getPlayerCraftingEntity();

  const handleOnManageAutoUse = () => {
    setManageAutoUseOpen(true);
  };

  // Look up the technique from Redux to get the latest version
  const editingTechnique = editingTechniqueName
    ? (player.craftingTechniques.find((kt) => kt.technique === editingTechniqueName) ?? null)
    : null;

  const variables = getCraftingVariables(craftingEntity, defaultRecipeStats, defaultProgressState);

  const knownTechniques = useMemo(() => {
    // Drop the unknownAction placeholder for techniques whose name has been
    // removed from craftingTechniqueMap (stale saves, renamed/removed actions).
    // The placeholder renders as "Unknown Action" with successChance 0 and a
    // broken mastery dialog ("Mastery not found." on every slot), so it must
    // never be exposed to the player. Mirrors the combat stance pattern where
    // unknown techniques are skipped in getTechniquesInStance.
    return player.craftingTechniques
      .map(craftingTechniqueFromKnown)
      .filter((t) => t.name !== unknownAction.name && t.icon !== unknownAction.icon);
  }, [player.craftingTechniques]);

  const unequippedActions = knownTechniques.filter(
    (e) => e.name !== waitAction.name && !player.craftingLoadout?.find((l) => e.name === l),
  );

  // The player searches over the same text the tooltip shows them. Nothing
  // renders until a search term exists, and each action's text is cached from
  // then on, so the per-keystroke work is a substring check.
  const searchText = createTooltipSearchText<CraftingTechnique>((technique) => (
    <CraftingTechniqueTooltip
      technique={technique}
      entity={craftingEntity}
      recipe={defaultRecipeStats}
      progressState={defaultProgressState}
    />
  ));

  const categories = new Set<string>();
  for (const technique of unequippedActions) {
    categories.add(technique.type);
  }
  // Count across all learned actions so equipping all but one does not hide its category.
  const buffCategories = getFrequentlyReferencedBuffNames(knownTechniques);
  const availableBuffCategories = new Set(unequippedActions.flatMap(getReferencedBuffNames));
  const isBuffFilterKey = (key: string): boolean => key.startsWith('buff:');
  const buffNameFromFilterKey = (key: string): string => key.slice('buff:'.length);

  const getLoadoutSlots = () => {
    const output: ReactNode[] = [];

    for (let i = 0; i < player.craftingLoadout.length; i++) {
      output.push(
        <EditLoadoutSlot
          key={player.craftingLoadout[i]}
          index={i}
          technique={player.craftingLoadout[i]}
          craftingEntity={craftingEntity}
          variables={variables}
          onEditTechnique={(technique) => setEditingTechniqueName(technique?.technique ?? null)}
          onDragChange={(dragging) => {
            if (dragging) {
              draggedSlot.current = true;
            }
            setIsDraggingSlot(dragging);
          }}
          isDraggingSlot={isDraggingSlot}
        />,
      );
    }

    while (output.length < getCraftingLoadoutLength(player.realm, player.socialStats.craftskill)) {
      output.push(
        <Box
          key={'empty' + output.length}
          data-controller-focusable
          data-controller-key={`crafting-loadout:${output.length}`}
          data-controller-slot={`crafting-loadout:${output.length}`}
          aria-label={t('Empty Slot')}
          tabIndex={-1}
          sx={{
            width: '75px',
            height: '75px',
            ml: 1,
            mt: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            background: 'rgb(50,50,50)',
            borderRadius: '5px',
            border: '5px solid grey',
          }}
        >
          <Typography
            sx={{
              color: 'white',
              textAlign: 'center',
              alignSelf: 'center',
              opacity: 0.4,
            }}
          >
            {t('Empty Slot')}
          </Typography>
        </Box>,
      );
    }

    return (
      <DndProvider backend={HTML5Backend}>
        <Box
          data-controller-grid
          data-controller-region="crafting-loadout"
          onMouseDown={() => {
            draggedSlot.current = false;
          }}
          onClickCapture={(event) => {
            if (draggedSlot.current) {
              event.preventDefault();
              event.stopPropagation();
              draggedSlot.current = false;
            }
          }}
          sx={{
            display: 'grid',
            minWidth: 0,
            gridTemplateColumns: 'repeat(auto-fit, 83px)',
            justifyContent: 'center',
            px: 3,
            mr: 1,
          }}
        >
          {output}
        </Box>
      </DndProvider>
    );
  };

  const getCraftingLoadoutName = () => {
    if (!player.currentCraftingLoadout || player.currentCraftingLoadout.autoName) {
      return generateCraftingLoadoutName(player.craftingLoadout);
    }
    return player.currentCraftingLoadout.name;
  };

  const updateName = () => {
    setEditName(false);

    if (currentName !== player.currentCraftingLoadout?.name) {
      playSfx('Select');

      if (currentName) {
        const newStyle = {
          ...(player.currentCraftingLoadout ?? {
            name: '',
            id: uuid(),
            autoName: true,
            loadout: player.craftingLoadout,
          }),
        };
        newStyle.name = currentName;
        newStyle.autoName = false;
        dispatch(updateCurrentStoredCraftingLoadout(newStyle));
      } else {
        const newStyle = {
          ...(player.currentCraftingLoadout ?? {
            name: '',
            id: uuid(),
            autoName: true,
            loadout: player.craftingLoadout,
          }),
        };
        newStyle.autoName = true;
        dispatch(updateCurrentStoredCraftingLoadout(newStyle));
      }
    }
  };

  // Writes the active loadout out to a JSON file in the same shape as the
  // crafting loadout is stored in Redux (`StoredCraftingLoadout`), minus the
  // `id` so a freshly imported file always lands as a new entry. Mirrors
  // `StyleManager.handleExport`.
  const exportCraftingLoadout = () => {
    playSfx('ChangeTab');

    const name =
      player.currentCraftingLoadout && !player.currentCraftingLoadout.autoName
        ? player.currentCraftingLoadout.name
        : generateCraftingLoadoutName(player.craftingLoadout);

    const exportLoadout: StoredCraftingLoadout = {
      name,
      id: '',
      autoName: player.currentCraftingLoadout?.autoName ?? true,
      loadout: [...player.craftingLoadout],
      craftingAutoUseLoadoutId: undefined,
    };

    window.myFS?.writeFile(
      `${name.replaceAll(' ', '_') || 'crafting_loadout'}.json`,
      JSON.stringify({
        ...exportLoadout,
        id: undefined,
        autoUseLoadout: autoUseLoadoutForExport(player.currentCraftingAutoUseLoadout),
      }),
    );
  };

  // Reads a JSON file from disk and opens the same confirmation dialog that
  // StyleManager uses. Mirrors `StyleManager.handleImport`: malformed files
  // are silently ignored, valid ones hand off to the dialog so the player can
  // see slot-count and technique-knowledge checks before applying.
  const importCraftingLoadout = async () => {
    playSfx('ChangeTab');

    const loadoutJson = await window.myFS?.openFile();
    if (!loadoutJson) return;

    try {
      const parsed = JSON.parse(loadoutJson) as Partial<StoredCraftingLoadout> & {
        autoUseLoadout?: unknown;
      };
      const tokens = Array.isArray(parsed.loadout)
        ? parsed.loadout.filter((e) => !!e && typeof e === 'string')
        : [];
      if (tokens.length === 0) return;
      setPendingImport(tokens);
      // Captured alongside the techniques so the confirmation dialog can show
      // both. The auto-use loadout is consumed by `confirmImport` if the player
      // accepts; cancelled imports drop both halves in lockstep.
      setPendingImportAutoUse(parseExportedAutoUseLoadout(parsed.autoUseLoadout));
    } catch (err) {
      console.error('importCraftingLoadout: failed to parse JSON', err);
    }
  };

  const confirmImport = (tokens: string[]) => {
    const knownNames = new Set(player.craftingTechniques.map((kt) => kt.technique));
    const valid = tokens.filter((t) => knownNames.has(t));
    if (valid.length === 0) {
      setPendingImport(undefined);
      setPendingImportAutoUse(undefined);
      setPendingImportAutoUseOptOut(false);
      return;
    }
    const capacity = getCraftingLoadoutLength(player.realm, player.socialStats.craftskill);
    const capped = valid.slice(0, capacity);
    dispatch(updateCraftingLoadout(capped));

    // Apply the paired crafting auto-use loadout (if any) onto the imported
    // loadout's slots. We rewrite the player's current crafting auto-use
    // loadout so swapping between recipes keeps the imported pills/reagents
    // bound to the same technique loadout. Skipped entirely when the player
    // opted out of auto-use via the dialog checkbox.
    if (pendingImportAutoUse && !pendingImportAutoUseOptOut) {
      const plan = planAutoUseImport(
        pendingImportAutoUse,
        (name) => itemMap[name] !== undefined,
        capacity,
      );
      if (plan.kept.length > 0) {
        const rebuilt = autoUseLoadoutFromImport(pendingImportAutoUse, plan.kept);
        dispatch(updateCurrentCraftingAutoUseLoadout(rebuilt));
      }
    }

    setPendingImport(undefined);
    setPendingImportAutoUse(undefined);
    setPendingImportAutoUseOptOut(false);
    playSfx('Confirm');
  };
  const visibleActions = unequippedActions
    .filter((e) => {
      if (filter !== 'all') {
        if (isBuffFilterKey(filter)) {
          if (!getReferencedBuffNames(e).includes(buffNameFromFilterKey(filter))) {
            return false;
          }
        } else if (e.type !== filter) {
          return false;
        }
      }

      // Apply content filter
      if (contentFilter && !fuzzyMatch(searchText(e), contentFilter.toLowerCase())) {
        return false;
      }

      return true;
    })
    .sort((a, b) => a.name.localeCompare(b.name));
  const grouped = groupActionsGrid(visibleActions, 14, filter);

  return (
    <Box
      sx={{
        flexGrow: 1,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          width: '100%',
          mt: 1,
        }}
      >
        <Typography
          sx={{
            fontWeight: 600,
            ml: 2,
            fontSize: '120%',
            alignSelf: 'center',
            whiteSpace: 'nowrap',
            opacity: 0.7,
          }}
        >
          {t('Current Loadout:')}
        </Typography>
        <Typography
          sx={{
            ml: 2,
            fontSize: '120%',
            fontWeight: 600,
            alignSelf: 'center',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            minWidth: 0,
            maxWidth: '55%',
          }}
        >
          {getCraftingLoadoutName()}
        </Typography>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            ml: 2,
          }}
        >
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {t('Edit loadout name')}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <IconButton
              onClick={() => {
                setEditName(true);
                setCurrentName(player.currentCraftingLoadout?.name ?? '');
                playSfx('ChangeTab');
              }}
              onMouseEnter={() => playSfx('Hover')}
            >
              <EditOutlined sx={{ width: '16px', height: '16px' }} />
            </IconButton>
          </GameTooltip>

          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {t('Create new Crafting Loadout')}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <IconButton
              onClick={() => {
                dispatch(
                  addNewCraftingLoadout({
                    name: '',
                    id: uuid(),
                    autoName: true,
                    loadout: [],
                  }),
                );
                playSfx('ChangeTab');
              }}
              onMouseEnter={() => playSfx('Hover')}
            >
              <AddOutlined sx={{ width: '16px', height: '16px' }} />
            </IconButton>
          </GameTooltip>

          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {t('Duplicate Crafting Loadout')}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <IconButton
              onClick={() => {
                const duplicated: StoredCraftingLoadout = {
                  ...(player.currentCraftingLoadout ?? {
                    name: '',
                    id: uuid(),
                    autoName: true,
                    loadout: player.craftingLoadout,
                  }),
                  id: uuid(),
                };
                dispatch(addNewCraftingLoadout(duplicated));
                playSfx('ChangeTab');
              }}
              onMouseEnter={() => playSfx('Hover')}
            >
              <ContentCopy sx={{ width: '16px', height: '16px' }} />
            </IconButton>
          </GameTooltip>

          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {t('Export Loadout')}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <IconButton
              onClick={() => exportCraftingLoadout()}
              onMouseEnter={() => playSfx('Hover')}
            >
              <FileUploadOutlined sx={{ width: '16px', height: '16px' }} />
            </IconButton>
          </GameTooltip>

          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {t('Import Loadout')}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <IconButton
              onClick={() => void importCraftingLoadout()}
              onMouseEnter={() => playSfx('Hover')}
            >
              <FileDownloadOutlined sx={{ width: '16px', height: '16px' }} />
            </IconButton>
          </GameTooltip>

          <PopoverButton
            disabled={
              !player.storedCraftingLoadouts?.length || player.storedCraftingLoadouts.length === 1
            }
            onMouseEnter={() => playSfx('Hover')}
            buttonContent={
              <GameTooltip
                provider={() => (
                  <GameTooltipBox>
                    <Typography
                      sx={{
                        fontSize: '120%',
                      }}
                    >
                      {t('Change Crafting Loadout')}
                    </Typography>
                  </GameTooltipBox>
                )}
              >
                <AutorenewOutlined sx={{ width: '16px', height: '16px' }} />
              </GameTooltip>
            }
            buttonStyle="icon"
            size="small"
            sx={{ alignSelf: 'center' }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: '5px',
              }}
            >
              {player.storedCraftingLoadouts
                ?.map((e, i) => ({ e, i }))
                .map(({ e, i }) => (
                  <Box
                    key={i}
                    sx={{
                      display: 'flex',
                      p: 1,
                      background: 'rgba(0,0,0,0.1)',
                      cursor: 'pointer',

                      '&:hover': {
                        background: 'rgba(0,0,0,0.2)',
                      },

                      '&:hover .reorderButtons': {
                        opacity: 1,
                      },
                    }}
                  >
                    <Box
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        dispatch(changeCraftingLoadout(e.id));
                        playSfx('ChangeTab');
                      }}
                      onMouseEnter={() => playSfx('Hover')}
                      sx={{
                        display: 'flex',
                        flexGrow: 1,
                        mr: 1,
                      }}
                    >
                      <Done
                        sx={{
                          alignSelf: 'center',
                          mr: 1,
                        }}
                        style={{
                          opacity: e.id === player.currentCraftingLoadout?.id ? 1 : 0,
                        }}
                      />
                      <Typography sx={{ pointerEvents: 'none', alignSelf: 'center' }}>
                        {t(e.name)}
                      </Typography>
                    </Box>
                    <Box
                      className="reorderButtons"
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignSelf: 'center',
                        width: '24px',
                        position: 'relative',
                        height: '48px',
                        opacity: 0,
                      }}
                    >
                      <IconButton
                        size="small"
                        disabled={i === 0}
                        onClick={() => {
                          dispatch(
                            reorderCraftingLoadout({
                              id: e.id,
                              direction: 'up',
                            }),
                          );
                          playSfx('ChangeTab');
                        }}
                        onMouseEnter={() => playSfx('Hover')}
                      >
                        <KeyboardArrowUp sx={{ width: '16px', height: '16px' }} />
                      </IconButton>
                      <IconButton
                        size="small"
                        disabled={i === totalCraftingLoadouts - 1}
                        onClick={() => {
                          dispatch(
                            reorderCraftingLoadout({
                              id: e.id,
                              direction: 'down',
                            }),
                          );
                          playSfx('ChangeTab');
                        }}
                        onMouseEnter={() => playSfx('Hover')}
                      >
                        <KeyboardArrowDown sx={{ width: '16px', height: '16px' }} />
                      </IconButton>
                    </Box>
                    <GameTooltip
                      provider={() => (
                        <GameTooltipBox>
                          <Typography
                            sx={{
                              fontSize: '120%',
                            }}
                          >
                            {t('Delete Loadout')}
                          </Typography>
                        </GameTooltipBox>
                      )}
                    >
                      <IconButton
                        disabled={e.id === player.currentCraftingLoadout?.id}
                        onClick={() => {
                          setDeletePrompt(e);
                          playSfx('ChangeTab');
                        }}
                        onMouseEnter={() => playSfx('Hover')}
                      >
                        <DeleteOutlined />
                      </IconButton>
                    </GameTooltip>
                  </Box>
                ))}
            </Box>
          </PopoverButton>
        </Box>
        {player.craftingLoadout.length === 0 && (
          <Typography
            sx={{
              color: 'darkred',
              ml: 10,
              fontWeight: 600,
              fontSize: '120%',
              alignSelf: 'center',
            }}
          >
            {t('No actions set!')}
          </Typography>
        )}
      </Box>
      <CraftingAutoUseRow
        currentLoadout={player.currentCraftingAutoUseLoadout}
        storedLoadouts={player.storedCraftingAutoUseLoadouts}
        autoUseEnabled={player.craftingAutoUseEnabled ?? true}
        onOpen={handleOnManageAutoUse}
        onChangeLoadout={(loadoutId) => dispatch(changeCraftingAutoUseLoadout(loadoutId))}
        onToggleAutoUseEnabled={(enabled) => dispatch(setCraftingAutoUseEnabled(enabled))}
        craftingEntity={craftingEntity}
      />
      {getLoadoutSlots()}
      <Box
        sx={{
          display: 'flex',
          mt: 3,
        }}
      >
        <Box
          sx={{
            mr: -2,
            zIndex: 2,
          }}
        >
          <PopoverButton
            buttonContent={<Search />}
            buttonStyle="icon"
            tooltip={t('Filter actions')}
          >
            <Box
              sx={{
                m: 1,
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
              }}
            >
              <Typography
                sx={{
                  fontSize: '150%',
                  fontWeight: 600,
                  textAlign: 'center',
                }}
              >
                {t('Action Filters')}
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                }}
              >
                <TextField
                  label={t('Filter')}
                  placeholder={t('Type to filter actions')}
                  fullWidth
                  autoFocus
                  color="secondary"
                  value={contentFilter}
                  onChange={(e) => setContentFilter(e.target.value)}
                />
              </Box>
              <GameButton
                onClick={() => {
                  setContentFilter('');
                  playSfx('ChangeTab');
                }}
              >
                {t('Clear Filters')}
              </GameButton>
            </Box>
          </PopoverButton>
        </Box>
        <ScrollableTabs
          controllerButtons="triggers"
          value={filter}
          onChange={(e, val) => {
            setFilter(val as string);
            playSfx('ChangeTab');
          }}
          textColor="secondary"
          indicatorColor="secondary"
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab
            label={
              <Typography
                onMouseEnter={() => playSfx('Hover')}
                sx={{
                  fontWeight: 600,
                }}
              >
                {t('All')}
              </Typography>
            }
            value="all"
          />
          {craftingTechniqueType
            .filter((e) => categories.has(e))
            .map((e) => (
              <Tab
                key={e}
                label={
                  <Typography
                    onMouseEnter={() => playSfx('Hover')}
                    sx={{
                      fontWeight: 600,
                    }}
                  >
                    {t(craftingTechniqueTypeToName[e], {}, 'craftingTechniqueType')}
                  </Typography>
                }
                value={e}
              />
            ))}
          {Array.from(buffCategories)
            .filter((buffName) => availableBuffCategories.has(buffName))
            .sort((a, b) => a.localeCompare(b))
            .map((buffName) => (
              <Tab
                key={'buff:' + buffName}
                label={
                  <Typography
                    onMouseEnter={() => playSfx('Hover')}
                    sx={{
                      fontWeight: 600,
                    }}
                  >
                    {t(buffName)}
                  </Typography>
                }
                value={'buff:' + buffName}
              />
            ))}
        </ScrollableTabs>
      </Box>
      <Box
        sx={{
          display: 'flex',
          mt: 1,
          gap: 1,
        }}
      >
        {contentFilter && (
          <Chip
            label={t('Filter: ') + contentFilter}
            sx={{ alignSelf: 'center' }}
            onDelete={() => {
              setContentFilter('');
              playSfx('ChangeTab');
            }}
          />
        )}
      </Box>
      <Box
        sx={{
          flexGrow: 1,
          position: 'relative',
        }}
      >
        {grouped.rows.length > 0 ? (
          <GestureGroupedVirtuoso
            controllerRegion="crafting-techniques"
            style={{ width: '100%', height: '100%', position: 'absolute' }}
            groupCounts={grouped.groups.map((e) => e.count)}
            itemContent={(index, groupIndex) => {
              return (
                <Box
                  key={grouped.groups[groupIndex].realm + 'items' + index}
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                  }}
                >
                  {grouped.rows[index].map((technique, techniqueIndex) => {
                    const successChance =
                      technique.successChance + (variables.successChanceBonus || 0);

                    let poolCost = technique.poolCost;

                    poolCost = calculatePoolCost(poolCost, variables.qiCostReduction, 0, variables.qiCostPenalty);

                    return (
                      <GameTooltip
                        provider={() => (
                          <CraftingTechniqueTooltip
                            technique={technique}
                            entity={craftingEntity}
                            recipe={defaultRecipeStats}
                            progressState={defaultProgressState}
                          />
                        )}
                      >
                        <Box data-controller-context-label={t('Edit')}
                          onMouseEnter={() => playSfx('Hover')}
                          onContextMenu={(e) => {
                            e.preventDefault();
                            const known = player.craftingTechniques.find(
                              (kt) => kt.technique === technique.name,
                            );
                            if (known) {
                              setEditingTechniqueName(known.technique);
                              playSfx('ChangeTab');
                            }
                          }}
                        >
                          <CraftingActionComponent
                            controllerDefault={player.craftingLoadout.length === 0 && index === 0 && techniqueIndex === 0}
                            technique={technique}
                            successChance={successChance}
                            canUse
                            onClick={(technique) => {
                              if (
                                player.craftingLoadout.length <
                                getCraftingLoadoutLength(
                                  player.realm,
                                  player.socialStats.craftskill,
                                )
                              ) {
                                dispatch(
                                  updateCraftingLoadout([
                                    ...player.craftingLoadout,
                                    technique.name,
                                  ]),
                                );
                                playSfx('Select');
                              } else {
                                playSfx('Failed');
                              }
                            }}
                            flipPad
                            overridePoolCost={poolCost}
                          />
                        </Box>
                      </GameTooltip>
                    );
                  })}
                </Box>
              );
            }}
            groupContent={(i) => (
              <Box
                key={grouped.groups[i].realm}
                sx={[
                  {
                    display: 'flex',
                  },
                  (theme) => ({
                    background: getSeparatorBackground(theme),
                    mx: 2,
                  }),
                ]}
              >
                <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 5 }} />
                <Typography
                  sx={{
                    fontSize: '90%',
                    alignSelf: 'center',
                    opacity: 0.8,
                  }}
                >
                  {t(
                    `${realmToName[grouped.groups[i].realm]} (${realmToTier[grouped.groups[i].realm]})`,
                  )}
                </Typography>
                <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 5 }} />
              </Box>
            )}
          />
        ) : (
          <Box
            sx={{
              width: '100%',
              height: '100%',
              position: 'absolute',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Typography
              sx={{
                alignSelf: 'center',
                fontSize: '120%',
                mt: 10,
              }}
            >
              <i>{t('No actions match filters')}</i>
            </Typography>
          </Box>
        )}
      </Box>
      {/* Quick Access lives in a single-row bar at the bottom, mirroring the
          combat Stances tab (ManageStances). Previously it sat in the top
          header where it wrapped to two rows and squeezed the available-skills
          list, making it hard to browse and scroll through techniques. */}
      <Box
        sx={{
          display: 'flex',
          ml: 2,
          mt: 1,
          overflowX: 'auto',
        }}
      >
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <Typography
                sx={{
                  fontSize: '120%',
                }}
              >
                {t(
                  'Quick access items will be easily accessible during crafting beneath the Use Item button.',
                )}
              </Typography>
            </GameTooltipBox>
          )}
        >
          <Typography
            sx={{
              fontWeight: 600,
              alignSelf: 'center',
              width: '100px',
              textAlign: 'right',
              mr: 1,
            }}
          >
            {t('Quick Access')}
          </Typography>
        </GameTooltip>
        {Array.from({ length: 16 }).map((_, i) => (
          <QuickAccessSlot
            key={`quick-access-${i}`}
            item={player.craftingQuickAccess?.[i]}
            equipped={player.craftingQuickAccess ?? []}
            isCrafting
            slotType="quick-access"
            onChange={(pill) => {
              const newQuickAccess = [...(player.craftingQuickAccess ?? [])];
              newQuickAccess[i] = pill;
              dispatch(
                updatePlayer({
                  ...player,
                  craftingQuickAccess: newQuickAccess,
                }),
              );
            }}
          />
        ))}
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
        <Box
          sx={{
            mr: 5,
          }}
        />
      </Box>
      {editName && (
        <Dialog
          open={true}
          onClose={() => {
            updateName();
          }}
        >
          <TextField
            autoFocus
            value={currentName}
            onChange={(e) => {
              setCurrentName(e.target.value);
            }}
            sx={{ minWidth: '30vw' }}
          />
        </Dialog>
      )}
      {deletePrompt !== undefined && (
        <GameDialog
          id="actions-loadout-delete-loadout"
          width="sm"
          showBackdrop
          onClose={() => setDeletePrompt(undefined)}
          height="30vh"
          title={t('Delete Loadout')}
        >
          <Box
            sx={{
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: '20px',
            }}
          >
            <Typography
              sx={{
                textAlign: 'center',
                fontSize: '120%',
              }}
            >
              {t('Are you sure you wish to delete the crafting loadout {name}?', {
                name: deletePrompt.name,
              })}
            </Typography>
            <GameButton
              onClick={() => {
                dispatch(deleteCraftingLoadout(deletePrompt.id));
                setDeletePrompt(undefined);
                playSfx('Cancel');
              }}
            >
              {t('Delete Crafting Loadout')}
            </GameButton>
          </Box>
        </GameDialog>
      )}
      {pendingImport !== undefined &&
        (() => {
          const required = pendingImport.length;
          const capacity = getCraftingLoadoutLength(player.realm, player.socialStats.craftskill);
          const slotsAvailable = required <= capacity;

          const knownSet = new Set(player.craftingTechniques.map((kt) => kt.technique));
          const uniqueTokens = Array.from(new Set(pendingImport));
          const techniqueRows = uniqueTokens.map((name) => ({
            name,
            known: knownSet.has(name),
          }));
          const allTechniquesKnown = techniqueRows.every((r) => r.known);

          const autoUsePlan = pendingImportAutoUse
            ? planAutoUseImport(
                pendingImportAutoUse,
                (name) => itemMap[name] !== undefined,
                capacity,
              )
            : undefined;
          const autoUseValidation = autoUsePlan ? validateAutoUseImport(autoUsePlan) : undefined;
          // Strict by default: an unresolved item or a slot past the player's
          // cap blocks the import until the player opts out via the checkbox.
          const autoUseOk =
            !pendingImportAutoUse ||
            pendingImportAutoUseOptOut ||
            (autoUseValidation?.strict && autoUseValidation?.canApply);

          const canConfirm = slotsAvailable && allTechniquesKnown && autoUseOk;

          return (
            <GameDialog
              id="actions-loadout-import-confirm"
              width="md"
              showBackdrop
              onClose={() => {
                setPendingImport(undefined);
                setPendingImportAutoUse(undefined);
                setPendingImportAutoUseOptOut(false);
              }}
              height="70vh"
              title={t('Import Loadout')}
            >
              <Box
                sx={{
                  flexGrow: 1,
                  flexBasis: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  minHeight: 0,
                  overflowY: 'auto',
                }}
              >
                <Typography
                  style={{
                    color: p.parchment,
                  }}
                  sx={{
                    alignSelf: 'center',
                    fontSize: '78%',
                    opacity: 0.6,
                    letterSpacing: '0.16em',
                    textTransform: 'uppercase',
                    textAlign: 'center',
                    mb: 1,
                  }}
                >
                  {t('This loadout requires the following slots and techniques')}
                </Typography>

                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1.75,
                    pr: 0.5,
                    pb: 1,
                  }}
                >
                  <Panel title={t('Loadout Slots')} delay={0.05}>
                    <Box
                      sx={{
                        mt: 0.5,
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'baseline',
                          gap: 1,
                        }}
                      >
                        <DiamondBullet color={slotsAvailable ? p.jade : p.crimson} />
                        <Typography
                          style={{
                            color: p.parchment,
                          }}
                          sx={{
                            fontSize: '95%',
                            opacity: 0.85,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {t('Available slots')}
                        </Typography>
                        <DottedLeader />
                        <Typography
                          style={{
                            color: slotsAvailable ? p.jade : p.crimson,
                            textShadow: glow(slotsAvailable ? p.jade : p.crimson, p.glowAlpha),
                          }}
                          sx={{
                            fontSize: '105%',
                            fontWeight: 700,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {capacity} / {required}
                        </Typography>
                        {slotsAvailable ? (
                          <CheckCircleOutlined
                            sx={{
                              fontSize: '1.05rem',
                              alignSelf: 'center',
                            }}
                            style={{
                              color: p.jade,
                              filter: `drop-shadow(${glow(p.jade, p.glowAlpha)})`,
                            }}
                          />
                        ) : (
                          <CancelOutlined
                            sx={{
                              fontSize: '1.05rem',
                              alignSelf: 'center',
                            }}
                            style={{
                              color: p.crimson,
                              filter: `drop-shadow(${glow(p.crimson, p.glowAlpha)})`,
                            }}
                          />
                        )}
                      </Box>
                    </Box>
                  </Panel>

                  {techniqueRows.length > 0 && (
                    <Panel title={t('Techniques', undefined, 'techniques')} delay={0.13}>
                      <Box
                        sx={{
                          mt: 0.5,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 0.6,
                        }}
                      >
                        {techniqueRows.map((row) => (
                          <Box
                            key={row.name}
                            sx={{
                              display: 'flex',
                              alignItems: 'baseline',
                              gap: 1,
                            }}
                          >
                            <DiamondBullet color={row.known ? p.jade : p.crimson} />
                            <Typography
                              style={{
                                color: p.parchment,
                              }}
                              sx={{
                                fontSize: '95%',
                                opacity: 0.85,
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {row.name}
                            </Typography>
                            <DottedLeader />
                            <Typography
                              style={{
                                color: row.known ? p.jade : p.crimson,
                                textShadow: glow(row.known ? p.jade : p.crimson, p.glowAlpha),
                              }}
                              sx={{
                                fontSize: '105%',
                                fontWeight: 700,
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {row.known ? '1' : '0'} / 1
                            </Typography>
                            {row.known ? (
                              <CheckCircleOutlined
                                sx={{
                                  fontSize: '1.05rem',
                                  alignSelf: 'center',
                                }}
                                style={{
                                  color: p.jade,
                                  filter: `drop-shadow(${glow(p.jade, p.glowAlpha)})`,
                                }}
                              />
                            ) : (
                              <CancelOutlined
                                sx={{
                                  fontSize: '1.05rem',
                                  alignSelf: 'center',
                                }}
                                style={{
                                  color: p.crimson,
                                  filter: `drop-shadow(${glow(p.crimson, p.glowAlpha)})`,
                                }}
                              />
                            )}
                          </Box>
                        ))}
                      </Box>
                    </Panel>
                  )}

                  {autoUsePlan && (
                    <AutoUseImportPanel
                      plan={autoUsePlan}
                      delay={0.21}
                      optOut={pendingImportAutoUseOptOut}
                      onToggleOptOut={setPendingImportAutoUseOptOut}
                    />
                  )}
                </Box>
              </Box>

              <Box
                sx={{
                  display: 'flex',
                  gap: '10px',
                  justifyContent: 'center',
                  mt: 2,
                }}
              >
                <GameButton
                  onClick={() => {
                    setPendingImport(undefined);
                    setPendingImportAutoUse(undefined);
                    setPendingImportAutoUseOptOut(false);
                    playSfx('Select');
                  }}
                >
                  {t('Cancel')}
                </GameButton>
                <GameButton
                  disabled={!canConfirm}
                  onClick={() => {
                    confirmImport(pendingImport);
                  }}
                >
                  {t('Confirm')}
                </GameButton>
              </Box>
            </GameDialog>
          );
        })()}
      {editingTechnique && (
        <GameDialog
          id="actions-loadout-edit-technique"
          showBackdrop
          onClose={() => {
            setEditingTechniqueName(null);
            playSfx('Cancel');
          }}
          width="lg"
          removePad
        >
          <EditCraftingTechnique technique={editingTechnique} />
        </GameDialog>
      )}
      {manageAutoUseOpen && (
        <ManageCraftingAutoUseItemsDialog
          currentLoadout={player.currentCraftingAutoUseLoadout}
          storedLoadouts={player.storedCraftingAutoUseLoadouts}
          // Slot cap mirrors the crafting technique loadout length: a sense of
          // progression tied to craft skill and realm. Starts at 10 (mundane /
          // 0 craftskill), grows with each realm tier and every 200 craft skill
          // points, matching the technique slots the player has access to.
          maxSlots={getCraftingLoadoutLength(player.realm, player.socialStats.craftskill)}
          onClose={() => setManageAutoUseOpen(false)}
          onUpdateCurrentLoadout={(loadout) =>
            dispatch(updateCurrentCraftingAutoUseLoadout(loadout))
          }
          onChangeLoadout={(loadoutId) => dispatch(changeCraftingAutoUseLoadout(loadoutId))}
          onAddNewLoadout={(loadout) => dispatch(addNewCraftingAutoUseLoadout(loadout))}
          onDeleteLoadout={(loadoutId) => dispatch(deleteCraftingAutoUseLoadout(loadoutId))}
          onReorderLoadout={(loadoutId, direction) =>
            dispatch(reorderCraftingAutoUseLoadout({ id: loadoutId, direction }))
          }
        />
      )}
    </Box>
  );
};
