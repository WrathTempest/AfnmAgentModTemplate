import { useControllerReorder } from '../../controller/useControllerReorder';
import { GameFlowBinding } from '../../../mcp/GameFlowBinding';
import { autoUseFlow, autoUseItems } from '../../../mcp/autoUseFlow';
import { cssVariableStyle } from '../../../util/inlineStyles';
import React, { useMemo, useState, useRef } from 'react';
import { Box, Divider, IconButton, Popover, Typography } from '@mui/material';
import { AddOutlined, DeleteForever, DragIndicator, FilterAltOutlined } from '@mui/icons-material';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from '../../../util/HTML5Backend';
import { useSelector } from 'react-redux';
import { AutoUseItem, AutoUseLoadout, RuleBlocks } from '../../../types/entity';
import { GameDialog } from '../GameDialog';
import { GameButton } from '../../mui/GameButton';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { NumericField } from '../../mui/NumericField';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { t, tr } from '../../../util/translation';
import type { RootState } from '../../../store';
import { getFullItem } from '../../../util/getFullItem';
import { ItemTooltip } from '../../tooltip/ItemTooltip';
import { usePlayerCraftingEntities } from '../../hooks/usePlayerCraftingEntities';
import { getCraftingBuffsFromEffects } from '../../tooltip/craftingBuffUtils';
import {
  editableRuleBlocks,
  formatRuleBlocksText,
  getRuleBlocks,
} from '../../../util/storedRuleUtils';
import {
  buildCraftingConditionKeys,
  craftingEnumConditionOptions,
  CRAFTING_CONDITION_INVENTORY_STACKS,
  sanitizeCraftingRuleBlocks,
  SELF_EFFECT_KEY,
} from '../../../util/craftingRuleUtils';
import { Item, realms, realmToName, realmToTier } from '../../../types';
import { CraftingPillItem, CraftingReagentItem } from '../../../types/item';
import type { RecipeHarmonyType } from '../../../types/crafting';
import ItemComponent from '../ItemComponent';
import { RuleBlockEditor } from '../techniques/RuleBlockEditor';
import { RuleSummaryBox } from '../techniques/RuleSummaryBox';
import { AutoUseLoadoutManager } from '../techniques/ManageAutoUseItemsDialog';
import { getMaxQiDroplets } from '../../../util/getMaxQiDroplets';
import { useGameFlags } from '../../hooks/useGameFlags';
import { useScrollToEndOnAdd } from '../../hooks/useScrollToEndOnAdd';
import { getUnlockedHarmonies } from '../../../harmony';
import uuid from 'v4-uuid';

const CRAFTING_CONDITION_DISPLAY_NAMES = {
  [CRAFTING_CONDITION_INVENTORY_STACKS]: tr('Inventory Stacks', undefined, 'stanceCondition'),
};

// Crafting pills and reagents are the only items usable during a craft.
const isCraftingAutoUseItem = (item: Item): item is CraftingPillItem | CraftingReagentItem =>
  (item.kind === 'pill' && item.pillKind === 'crafting') || item.kind === 'reagent';

/** A labelled divider heading a group of slot rows (Reagents / Pills). */
const SectionHeader: React.FC<{ title: string; subtitle: string }> = ({ title, subtitle }) => (
  <Box
    sx={{
      mb: 1,
    }}
  >
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
      }}
    >
      <Typography
        sx={{
          fontSize: '95%',
          fontWeight: 700,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          color: 'rgba(225, 190, 90, 0.95)',
          whiteSpace: 'nowrap',
        }}
      >
        {title}
      </Typography>
      <Divider sx={{ flexGrow: 1, borderColor: 'rgba(212, 175, 55, 0.4)' }} />
    </Box>
    <Typography
      sx={{
        fontSize: '88%',
        color: 'rgba(255, 255, 255, 0.5)',
        mt: 0.25,
      }}
    >
      {subtitle}
    </Typography>
  </Box>
);

interface CraftingAutoUseItemRowProps {
  item: AutoUseItem;
  index: number;
  onEdit: (index: number, item: AutoUseItem) => void;
  onDelete: (index: number) => void;
  onMove: (fromIndex: number, toIndex: number) => void;
  conditionKeys: string[];
  /** Reagent slots auto-fire only at the start of a craft; pills fire each turn. */
  isReagent: boolean;
  /** Unlocked harmonies, used to fill the Harmony Type condition's value dropdown. */
  unlockedHarmonies: RecipeHarmonyType[];
}

const CraftingAutoUseItemRow: React.FC<CraftingAutoUseItemRowProps> = ({
  item,
  index,
  onEdit,
  onDelete,
  onMove,
  conditionKeys,
  isReagent,
  unlockedHarmonies,
}) => {
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const playSfx = usePlaySfx();
  const inventory = useSelector((state: RootState) => state.inventory);
  const player = useSelector((state: RootState) => state.player.player);
  const craftingEntity = getPlayerCraftingEntity();

  // Reagents and pills live in separate sections, so give them distinct drag
  // types: react-dnd then refuses cross-section drops and each section reorders
  // independently.
  const dragType = isReagent ? 'CRAFTING_AUTO_USE_REAGENT' : 'CRAFTING_AUTO_USE_PILL';

  const [{ isDragging }, drag] = useDrag({
    type: dragType,
    item: { index },
    collect: (monitor) => ({ isDragging: monitor.isDragging() }),
  });

  const [, drop] = useDrop({
    accept: dragType,
    hover: (dragItem: { index: number }) => {
      if (dragItem.index !== index) {
        onMove(dragItem.index, index);
        dragItem.index = index;
      }
    },
  });

  const controllerRef = useRef<HTMLDivElement>(null);
  useControllerReorder(controllerRef, (offset) => onMove(index, index + offset));
  const dragDropRef = (node: HTMLDivElement | null) => {
    controllerRef.current = node;
    drag(drop(node));
  };

  const enumOptionsFor = useMemo(
    () => (condition: string) => craftingEnumConditionOptions(condition, unlockedHarmonies),
    [unlockedHarmonies],
  );
  const valueBuffKeys = useMemo(
    () => conditionKeys.filter((key) => key !== CRAFTING_CONDITION_INVENTORY_STACKS),
    [conditionKeys],
  );

  // Anchored to the slot the player clicked. An empty slot has no focusable
  // icon, so anchoring to the focused element instead drops the picker in the
  // corner of the screen.
  const [pickerAnchor, setPickerAnchor] = useState<HTMLElement | null>(null);
  const [showRuleEditor, setShowRuleEditor] = useState(false);
  const [localMaxCount, setLocalMaxCount] = useState<number | undefined>(item.maxCount);
  const [localRuleBlocks, setLocalRuleBlocks] = useState<RuleBlocks>(() =>
    sanitizeCraftingRuleBlocks(editableRuleBlocks(item), conditionKeys, unlockedHarmonies),
  );

  const ruleBlocks = getRuleBlocks(item);
  const hasConditions = ruleBlocks.blocks.some((b) => b.conditions.length > 0);
  const conditionSummary = formatRuleBlocksText(ruleBlocks);

  const fullItem = item.item ? getFullItem({ name: item.item }) : undefined;

  const handleSaveRule = () => {
    onEdit(index, {
      ...item,
      blocks: localRuleBlocks.blocks,
      rootOperator: localRuleBlocks.rootOperator,
      // Drop the legacy single-level conditions now that blocks are authoritative.
      conditions: undefined,
      maxCount: localMaxCount,
    });
    setShowRuleEditor(false);
  };

  const getItemPicker = () => {
    if (!pickerAnchor) return null;

    const items = inventory.items
      .map((e) => getFullItem(e))
      .filter((e) => isCraftingAutoUseItem(e));

    const output: React.ReactNode[] = [];

    for (let i = realms.length - 1; i >= 0; i--) {
      const realm = realms[i];
      const realmItems = items
        .filter((e) => e.realm === realm)
        .sort((a, b) => a.name.localeCompare(b.name));

      if (realmItems.length === 0) continue;

      output.push(
        <Box
          key={realm}
          sx={{
            display: 'flex',
            mt: 1,
          }}
        >
          <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 3 }} />
          <Typography
            sx={{
              fontSize: '120%',
            }}
          >
            {t(`${realmToName[realm]} (${realmToTier[realm]})`)}
          </Typography>
          <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 3 }} />
        </Box>,
      );

      output.push(
        <Box
          key={realm + 'items'}
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            mr: 1,
            mb: 1,
          }}
        >
          {realmItems.map((e) => (
            <GameTooltip
              key={e.name}
              provider={() => (
                <ItemTooltip
                  item={e}
                  equipped={fullItem}
                  entity={undefined}
                  craftingEntity={craftingEntity}
                  player={player}
                />
              )}
            >
              <Box
                sx={{
                  mt: 1,
                  ml: 1,
                }}
              >
                <ItemComponent
                  item={e}
                  equipped={false}
                  onClick={() => {
                    setPickerAnchor(null);
                    onEdit(index, { ...item, item: e.name });
                  }}
                  size="50px"
                />
              </Box>
            </GameTooltip>
          ))}
        </Box>,
      );
    }

    if (fullItem) {
      output.push(
        <Box
          key="unequip"
          sx={{
            display: 'flex',
            mt: 1,
          }}
        >
          <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 3 }} />
          <Typography
            sx={{
              fontSize: '120%',
            }}
          >
            {t('Remove')}
          </Typography>
          <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 3 }} />
        </Box>,
      );
      output.push(
        <Box
          key="unequip-box"
          sx={{
            mr: 1,
            mb: 1,
          }}
        >
          <Box
            role="button"
            onClick={() => {
              setPickerAnchor(null);
              onEdit(index, { ...item, item: undefined });
            }}
            sx={{
              width: '50px',
              height: '50px',
              mt: 1,
              ml: 1,
              cursor: 'pointer',
              border: '5px outset #888',
              background: 'rgb(50,50,50)',
              '&:hover': { background: 'rgb(70,70,70)' },
            }}
          />
        </Box>,
      );
    }

    if (output.length === 0) {
      output.push(
        <Typography
          key="empty"
          sx={{
            fontSize: '120%',
            m: 2,
          }}
        >
          <i>{t('Nothing to slot')}</i>
        </Typography>,
      );
    }

    return (
      <Popover
        anchorReference="anchorEl"
        anchorEl={pickerAnchor}
        open={true}
        onClose={() => setPickerAnchor(null)}
        sx={{ userSelect: 'none' }}
      >
        {output}
      </Popover>
    );
  };

  return (
    <>
      <Box
        ref={dragDropRef}
        data-controller-key={JSON.stringify(item)}
        style={{
          opacity: isDragging ? 0.5 : 1,
        }}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          p: 1,
          mb: 1,
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          borderRadius: '4px',
          cursor: 'move',
        }}
      >
        <DragIndicator sx={{ color: 'rgba(255, 255, 255, 0.3)', cursor: 'grab' }} />

        <GameTooltip
          provider={() =>
            fullItem ? (
              <ItemTooltip
                item={fullItem}
                equipped={undefined}
                entity={undefined}
                craftingEntity={craftingEntity}
                player={player}
              />
            ) : (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {t('Select Item')}
                </Typography>
              </GameTooltipBox>
            )
          }
        >
          <Box
            role="button"
            tabIndex={0}
            onClick={(event) => {
              setPickerAnchor(event.currentTarget);
              playSfx('Select');
            }}
            sx={{ cursor: 'pointer', flexShrink: 0 }}
          >
            {fullItem ? (
              <ItemComponent item={fullItem} equipped={false} size="52px" showIfZero />
            ) : (
              <Box
                sx={{
                  width: '52px',
                  height: '52px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '2px dashed rgba(255,255,255,0.2)',
                  borderRadius: '2px',
                  color: 'rgba(255,255,255,0.25)',
                  fontSize: '24px',
                  cursor: 'pointer',

                  '&:hover': {
                    borderColor: 'rgba(255,255,255,0.4)',
                    color: 'rgba(255,255,255,0.5)',
                  },
                }}
              >
                +
              </Box>
            )}
          </Box>
        </GameTooltip>

        <Box
          sx={{
            flexGrow: 1,
            mx: 1,
          }}
        >
          <Typography
            sx={{
              fontSize: '120%',
              fontWeight: 'bold',
            }}
          >
            {fullItem ? (
              t(fullItem.displayName ?? fullItem.name)
            ) : (
              <span style={{ opacity: 0.35, fontStyle: 'italic', fontWeight: 400 }}>
                {t('Click icon to select item')}
              </span>
            )}
          </Typography>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.75,
              mt: 0.25,
            }}
          >
            <Typography
              sx={{
                fontSize: '90%',
                opacity: 0.6,
              }}
            >
              {t('Max per craft:')}
            </Typography>
            <NumericField
              currentValue={
                localMaxCount !== undefined && localMaxCount !== 0 ? String(localMaxCount) : ''
              }
              onNumericChange={(value) => {
                const num = parseInt(value);
                const newVal = isNaN(num) ? undefined : num;
                setLocalMaxCount(newVal);
                onEdit(index, { ...item, maxCount: newVal });
                playSfx('ChangeTab');
              }}
              numericType="integer"
              slotProps={{ htmlInput: { placeholder: t('Unlimited') } }}
              sx={{ width: '120px', '& .MuiInputBase-input': { py: '3px' } }}
            />
          </Box>
        </Box>

        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <Typography
                sx={{
                  fontSize: '120%',
                }}
              >
                {hasConditions ? t('Edit condition') : t('Add use condition')}
              </Typography>
              {hasConditions ? (
                <Typography
                  sx={{
                    fontSize: '90%',
                    opacity: 0.7,
                    mt: 0.5,
                  }}
                >
                  {conditionSummary}
                </Typography>
              ) : null}
            </GameTooltipBox>
          )}
        >
          <Box
            role="button"
            tabIndex={0}
            onClick={() => {
              setShowRuleEditor(true);
              playSfx('Select');
            }}
            style={cssVariableStyle({
              '--afnm-managecraftingautouseitemsdialog-42-0': hasConditions
                ? 'rgba(180,110,20,0.2)'
                : 'rgba(255,255,255,0.04)',
              '--afnm-managecraftingautouseitemsdialog-42-1': hasConditions
                ? 'rgba(180,110,20,0.3)'
                : 'rgba(255,255,255,0.08)',
              '--afnm-managecraftingautouseitemsdialog-42-2': hasConditions
                ? 'rgba(200,140,30,0.9)'
                : 'rgba(255,255,255,0.5)',
              border: hasConditions
                ? '1px solid rgba(200,140,30,0.6)'
                : '1px solid rgba(255,255,255,0.25)',
            })}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              px: 1.25,
              py: 0.5,
              cursor: 'pointer',
              borderRadius: '3px',
              background: 'var(--afnm-managecraftingautouseitemsdialog-42-0)',

              '&:hover': {
                background: 'var(--afnm-managecraftingautouseitemsdialog-42-1)',
                borderColor: 'var(--afnm-managecraftingautouseitemsdialog-42-2)',
              },
            }}
          >
            <FilterAltOutlined
              sx={{
                fontSize: '16px',
              }}
              style={{
                color: hasConditions ? 'rgba(200,140,30,1)' : 'rgba(255,255,255,0.5)',
              }}
            />
            <Typography
              style={{
                color: hasConditions ? 'rgba(220,160,40,1)' : 'rgba(255,255,255,0.6)',
              }}
              sx={{
                fontSize: '90%',
                whiteSpace: 'nowrap',
              }}
            >
              {hasConditions ? conditionSummary : t('Always use')}
            </Typography>
          </Box>
        </GameTooltip>

        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <Typography
                sx={{
                  fontSize: '120%',
                }}
              >
                {t('Remove slot')}
              </Typography>
            </GameTooltipBox>
          )}
        >
          <IconButton
            onClick={() => {
              playSfx('Cancel');
              onDelete(index);
            }}
            onMouseEnter={() => playSfx('Hover')}
            size="small"
            sx={{ color: '#ff6b6b', ml: 1 }}
          >
            <DeleteForever />
          </IconButton>
        </GameTooltip>
      </Box>

      {pickerAnchor && getItemPicker()}

      {showRuleEditor && (
        <GameDialog
          id="crafting-auto-use-rule-editor"
          title={t('Use Condition')}
          onClose={handleSaveRule}
          showBackdrop
          width="md"
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              flexGrow: 1,
              minHeight: 0,
              p: 2.5,
              gap: 2,
            }}
          >
            <RuleBlockEditor
              value={localRuleBlocks}
              onChange={setLocalRuleBlocks}
              conditionKeys={conditionKeys}
              valueBuffKeys={valueBuffKeys}
              conditionDisplayNames={CRAFTING_CONDITION_DISPLAY_NAMES}
              leadIn={t('Use this item when')}
              enumOptionsFor={enumOptionsFor}
            />
            <Typography
              sx={{
                fontSize: '95%',
                color: 'rgba(255, 255, 255, 0.5)',
              }}
            >
              {isReagent
                ? t('Clear the conditions to use this reagent at the start of every craft.')
                : t('Clear the conditions to use this item every turn.')}
            </Typography>

            <RuleSummaryBox value={localRuleBlocks} />

            <Box
              sx={{
                display: 'flex',
                gap: 1,
              }}
            >
              <GameButton
                onClick={() => {
                  onEdit(index, {
                    ...item,
                    blocks: undefined,
                    rootOperator: undefined,
                    conditions: undefined,
                    maxCount: localMaxCount,
                  });
                  setShowRuleEditor(false);
                  playSfx('Cancel');
                }}
              >
                {t('Clear')}
              </GameButton>
              <GameButton fancyBorder onClick={handleSaveRule} sx={{ flexGrow: 1 }}>
                {t('Save Condition')}
              </GameButton>
            </Box>
          </Box>
        </GameDialog>
      )}
    </>
  );
};

interface ManageCraftingAutoUseItemsDialogProps {
  currentLoadout: AutoUseLoadout | undefined;
  storedLoadouts: AutoUseLoadout[] | undefined;
  maxSlots: number;
  onClose: () => void;
  onUpdateCurrentLoadout: (loadout: AutoUseLoadout) => void;
  onChangeLoadout: (loadoutId: string) => void;
  onAddNewLoadout: (loadout: AutoUseLoadout) => void;
  onDeleteLoadout: (loadoutId: string) => void;
  onReorderLoadout?: (loadoutId: string, direction: 'up' | 'down') => void;
}

export const ManageCraftingAutoUseItemsDialog: React.FC<ManageCraftingAutoUseItemsDialogProps> = ({
  currentLoadout,
  storedLoadouts,
  maxSlots,
  onClose,
  onUpdateCurrentLoadout,
  onChangeLoadout,
  onAddNewLoadout,
  onDeleteLoadout,
  onReorderLoadout,
}) => {
  const flowInventory = useSelector((state: RootState) => state.inventory.items);
  const playSfx = usePlaySfx();
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);

  const { flags } = useGameFlags();
  const unlockedHarmonies = useMemo(() => getUnlockedHarmonies(flags), [flags]);

  const slots = currentLoadout?.slots ?? [];

  const hasQiDroplets = getMaxQiDroplets(player, breakthrough) > 0;
  const pillConditionKeys = useMemo(() => {
    // Offer the buffs the slotted items apply so a rule can gate on the item's
    // own buff (e.g. "Stilled-Qi Mortar Pill == 0" to only re-apply when absent).
    const buffNames = new Set<string>();
    for (const slot of slots) {
      if (!slot.item) continue;
      const full = getFullItem({ name: slot.item });
      if (!isCraftingAutoUseItem(full)) continue;
      for (const buff of getCraftingBuffsFromEffects(full.effects)) {
        if (buff.name) buffNames.add(buff.name);
      }
    }
    const keys = buildCraftingConditionKeys(
      hasQiDroplets,
      Array.from(buffNames),
      unlockedHarmonies,
    );
    // Self-reference for the active auto-use item's own buff. Resolved at
    // expression-build time from the slot's item, so the rule tracks item
    // upgrades without manual rewrites (e.g. Replenishment Mortar Pill (V) ->
    // (VI)). Always offered - empty slots simply fail the condition.
    if (!keys.includes(SELF_EFFECT_KEY)) keys.unshift(SELF_EFFECT_KEY);
    return keys;
  }, [slots, hasQiDroplets, unlockedHarmonies]);

  // Reagents only fire on the first step, so they may only gate on the static,
  // start-of-craft conditions (harmony and the recipe's condition archetype).
  // The (This Effect) self-reference is not meaningful for reagents (the buff
  // it would resolve to can never be applied on step 0) so it is intentionally
  // excluded from the reagent picker.
  const reagentConditionKeys = useMemo(
    () =>
      buildCraftingConditionKeys(hasQiDroplets, [], unlockedHarmonies, {
        reagentOnly: true,
      }),
    [hasQiDroplets, unlockedHarmonies],
  );

  // A slot is a reagent once its item resolves to one; empty slots default to the
  // pill section (picking a reagent moves the row up on the next render).
  const isReagentSlot = (slot: AutoUseItem): boolean =>
    !!slot.item && getFullItem({ name: slot.item }).kind === 'reagent';

  const slotEntries = slots.map((item, index) => ({ item, index }));
  const reagentEntries = slotEntries.filter((entry) => isReagentSlot(entry.item));
  const pillEntries = slotEntries.filter((entry) => !isReagentSlot(entry.item));

  const ensureLoadout = (): AutoUseLoadout =>
    currentLoadout ?? { id: uuid(), name: '', autoName: true, slots: [] };

  const handleEditItem = (index: number, updatedItem: AutoUseItem) => {
    const loadout = ensureLoadout();
    const newSlots = [...loadout.slots];
    newSlots[index] = updatedItem;
    onUpdateCurrentLoadout({ ...loadout, slots: newSlots });
  };

  const handleDeleteItem = (index: number) => {
    const loadout = ensureLoadout();
    onUpdateCurrentLoadout({
      ...loadout,
      slots: loadout.slots.filter((_, i) => i !== index),
    });
  };

  const handleMoveItem = (fromIndex: number, toIndex: number) => {
    const loadout = ensureLoadout();
    if (fromIndex < 0 || toIndex < 0 || fromIndex >= loadout.slots.length || toIndex >= loadout.slots.length) return;
    const direction = Math.sign(toIndex - fromIndex);
    while (toIndex >= 0 && toIndex < loadout.slots.length && isReagentSlot(loadout.slots[fromIndex]) !== isReagentSlot(loadout.slots[toIndex])) toIndex += direction;
    if (toIndex < 0 || toIndex >= loadout.slots.length) return;
    const newSlots = [...loadout.slots];
    const [moved] = newSlots.splice(fromIndex, 1);
    newSlots.splice(toIndex, 0, moved);
    onUpdateCurrentLoadout({ ...loadout, slots: newSlots });
  };

  // The new slot is appended to the bottom of the list, so bring it into view
  // rather than leaving the player scrolled where they were.
  const { ref: slotListRef, requestScrollToEnd } = useScrollToEndOnAdd(slots.length);

  const handleAddItem = () => {
    if (slots.length >= maxSlots) return;
    const loadout = ensureLoadout();
    onUpdateCurrentLoadout({
      ...loadout,
      slots: [...loadout.slots, { item: undefined }],
    });
    requestScrollToEnd();
    playSfx('Select');
  };

  const remaining = maxSlots - slots.length;
  const atMax = remaining <= 0;

  return (
    <DndProvider backend={HTML5Backend}>
      <GameDialog
        id="manage-crafting-auto-use-items"
        title={t('Edit Crafting Auto-Use Loadout')}
        onClose={onClose}
        showBackdrop
        width="lg"
      >
        <GameFlowBinding flow={() => {
          const items = autoUseItems(flowInventory, currentLoadout, isCraftingAutoUseItem);
          const buffNames = items.flatMap((item) => isCraftingAutoUseItem(item)
            ? getCraftingBuffsFromEffects(item.effects).map((buff) => buff.name) : []);
          const pillKeys = [...new Set([...pillConditionKeys,
            ...buildCraftingConditionKeys(hasQiDroplets, buffNames, unlockedHarmonies)])];
          return autoUseFlow({ name: 'crafting_auto_use', current: currentLoadout, maxSlots, items,
            conditions: [...new Set([...pillKeys, ...reagentConditionKeys])],
            itemConditions: (item) => item?.kind === 'reagent' ? reagentConditionKeys : pillKeys,
            values: (condition) => craftingEnumConditionOptions(condition, unlockedHarmonies),
            commit: (name, slots) => onUpdateCurrentLoadout({ ...ensureLoadout(), name, slots, autoName: false }),
          });
        }} />
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            p: 2,
            minHeight: '400px',
          }}
        >
          <AutoUseLoadoutManager
            currentLoadout={currentLoadout}
            storedLoadouts={storedLoadouts}
            maxSlots={maxSlots}
            onUpdateCurrentLoadout={onUpdateCurrentLoadout}
            onChangeLoadout={onChangeLoadout}
            onAddNewLoadout={onAddNewLoadout}
            onDeleteLoadout={onDeleteLoadout}
            onReorderLoadout={onReorderLoadout}
          />

          <Divider sx={{ mb: 2 }} />

          <Typography
            sx={{
              fontSize: '110%',
              mb: 2,
            }}
          >
            {t(
              'Items consumed while crafting when their conditions are met. Drag to reorder within a section. Higher slots trigger first.',
            )}
          </Typography>

          <Box
            ref={slotListRef}
            data-controller-region="crafting-auto-use"
            sx={{
              flexGrow: 1,
              flexBasis: 0,
              mb: 2,
              overflowY: 'auto',
            }}
          >
            {slots.length === 0 ? (
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  height: '100px',
                  color: 'rgba(255, 255, 255, 0.35)',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {t('No auto-use items configured')}
                </Typography>
              </Box>
            ) : (
              <>
                {reagentEntries.length > 0 && (
                  <Box
                    sx={{
                      mb: 2,
                    }}
                  >
                    <SectionHeader
                      title={t('Reagents', undefined, 'itemKindPlural')}
                      subtitle={t('Applied once, at the start of the craft.')}
                    />
                    {reagentEntries.map(({ item, index }) => (
                      <CraftingAutoUseItemRow
                        key={`${item.item ?? 'empty'}-${index}`}
                        item={item}
                        index={index}
                        onEdit={handleEditItem}
                        onDelete={handleDeleteItem}
                        onMove={handleMoveItem}
                        conditionKeys={reagentConditionKeys}
                        isReagent
                        unlockedHarmonies={unlockedHarmonies}
                      />
                    ))}
                  </Box>
                )}

                {pillEntries.length > 0 && (
                  <Box>
                    <SectionHeader
                      title={t('Pills', undefined, 'itemKindPlural')}
                      subtitle={t(
                        'Used at the start of each crafting turn when conditions are met.',
                      )}
                    />
                    {pillEntries.map(({ item, index }) => (
                      <CraftingAutoUseItemRow
                        key={`${item.item ?? 'empty'}-${index}`}
                        item={item}
                        index={index}
                        onEdit={handleEditItem}
                        onDelete={handleDeleteItem}
                        onMove={handleMoveItem}
                        conditionKeys={pillConditionKeys}
                        isReagent={false}
                        unlockedHarmonies={unlockedHarmonies}
                      />
                    ))}
                  </Box>
                )}
              </>
            )}
          </Box>

          <GameButton onClick={handleAddItem} disabled={atMax} sx={{ alignSelf: 'center' }}>
            <AddOutlined sx={{ mr: 1 }} />
            {atMax
              ? t('No slots remaining ({maxSlots} max)', { maxSlots })
              : t('Add Item Slot ({remaining} remaining)', { remaining })}
          </GameButton>
        </Box>
      </GameDialog>
    </DndProvider>
  );
};
