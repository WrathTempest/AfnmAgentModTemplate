import { useControllerReorder } from '../../controller/useControllerReorder';
import { GameFlowBinding } from '../../../mcp/GameFlowBinding';
import { autoUseFlow, autoUseItems, combatItemConditionKeys } from '../../../mcp/autoUseFlow';
import { cssVariableStyle } from '../../../util/inlineStyles';
import React, { useState, useMemo, useRef } from 'react';
import { Box, Dialog, IconButton, TextField, Typography, Popover, Divider } from '@mui/material';
import {
  AddOutlined,
  AutorenewOutlined,
  ContentCopy,
  DeleteForever,
  Done,
  DragIndicator,
  EditOutlined,
  FileDownloadOutlined,
  FileUploadOutlined,
  FilterAltOutlined,
  KeyboardArrowDown,
  KeyboardArrowUp,
} from '@mui/icons-material';
import { useDrag, useDrop } from 'react-dnd';
import { useSelector } from 'react-redux';
import { AutoUseItem, AutoUseLoadout, RuleBlocks } from '../../../types/entity';
import { GameDialog } from '../GameDialog';
import { GameButton } from '../../mui/GameButton';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { NumericField } from '../../mui/NumericField';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { t } from '../../../util/translation';
import type { RootState } from '../../../store';
import { getFullItem } from '../../../util/getFullItem';
import { ItemTooltip } from '../../tooltip/ItemTooltip';
import { usePlayerCombatEntities } from '../../hooks/usePlayerCombatEntities';
import { buildConditionDisplayNamesFromStances } from './stanceConditionUtils';
import {
  collectEquippedItemConditionBuffs,
  collectRealmConditionBuffs,
} from '../../../util/realmBuffSources';
import {
  editableRuleBlocks,
  enemyRealmConditionOptions,
  formatRuleBlocksText,
  getRuleBlocks,
  SELF_EFFECT_KEY,
} from '../../../util/storedRuleUtils';
import type { RuleConditionValueOption } from './RuleBlockEditor';
import { Item, realms, realmToName, realmToTier } from '../../../types';
import ItemComponent from '../ItemComponent';
import { StoredStance } from '../../../types/entity';
import { RuleBlockEditor } from './RuleBlockEditor';
import { RuleSummaryBox } from './RuleSummaryBox';
import { getMaxQiDroplets } from '../../../util/getMaxQiDroplets';
import { generateAutoUseLoadoutName } from '../../../util/generateLoadoutName';
import {
  autoUseLoadoutFileForExport,
  autoUseLoadoutFromImport,
  ExportedAutoUseLoadout,
  parseAutoUseLoadoutFile,
  planAutoUseImport,
} from '../../../util/autoUseLoadoutTransfer';
import { itemMap } from '../../../data/items/items';
import { AutoUseImportPanel } from './AutoUseImportPanel';
import { PopoverButton } from '../../mui/PopoverButton';
import { useScrollToEndOnAdd } from '../../hooks/useScrollToEndOnAdd';
import uuid from 'v4-uuid';

// ─── AutoUseLoadoutManager ───────────────────────────────────────────────────

interface AutoUseLoadoutManagerProps {
  currentLoadout: AutoUseLoadout | undefined;
  storedLoadouts: AutoUseLoadout[] | undefined;
  maxSlots: number;
  onUpdateCurrentLoadout: (loadout: AutoUseLoadout) => void;
  onChangeLoadout: (loadoutId: string) => void;
  onAddNewLoadout: (loadout: AutoUseLoadout) => void;
  onDeleteLoadout: (loadoutId: string) => void;
  onReorderLoadout?: (loadoutId: string, direction: 'up' | 'down') => void;
}

export const AutoUseLoadoutManager: React.FC<AutoUseLoadoutManagerProps> = ({
  currentLoadout,
  storedLoadouts,
  maxSlots,
  onUpdateCurrentLoadout,
  onChangeLoadout,
  onAddNewLoadout,
  onDeleteLoadout,
  onReorderLoadout,
}) => {
  const playSfx = usePlaySfx();
  const [editName, setEditName] = useState(false);
  const [currentName, setCurrentName] = useState('');
  const [deletePrompt, setDeletePrompt] = useState<AutoUseLoadout | undefined>(undefined);
  const [pendingImport, setPendingImport] = useState<ExportedAutoUseLoadout | undefined>(undefined);
  const [importError, setImportError] = useState(false);

  const totalLoadouts = storedLoadouts?.length ?? 0;

  const displayName =
    !currentLoadout || currentLoadout.autoName
      ? generateAutoUseLoadoutName(currentLoadout?.slots ?? [])
      : currentLoadout.name;

  const updateName = () => {
    setEditName(false);
    if (!currentLoadout) return;
    const updated: AutoUseLoadout = { ...currentLoadout };
    if (currentName) {
      updated.name = currentName;
      updated.autoName = false;
    } else {
      updated.autoName = true;
    }
    onUpdateCurrentLoadout(updated);
    playSfx('Select');
  };

  const handleExport = () => {
    if (!currentLoadout) return;
    const file = autoUseLoadoutFileForExport(currentLoadout);
    if (!file) return;
    void window.myFS?.writeFile(
      `${displayName.replaceAll(' ', '_')}.json`,
      JSON.stringify(file, null, 2),
    );
    playSfx('ChangeTab');
  };

  const handleImport = async () => {
    playSfx('ChangeTab');
    try {
      const contents = await window.myFS?.openFile();
      if (typeof contents !== 'string' || !contents) return;
      const fileContents: unknown = JSON.parse(contents);
      const imported = parseAutoUseLoadoutFile(fileContents);
      if (!imported) {
        setImportError(true);
        return;
      }
      setPendingImport(imported);
    } catch {
      setImportError(true);
    }
  };

  const pendingImportPlan = pendingImport
    ? planAutoUseImport(pendingImport, (itemName) => itemMap[itemName] !== undefined, maxSlots)
    : undefined;

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          mb: 1.5,
        }}
      >
        <Typography
          style={{
            opacity: !currentLoadout || currentLoadout.autoName ? 0.5 : undefined,
          }}
          sx={{
            fontSize: '130%',
          }}
        >
          {displayName}
        </Typography>

        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <Typography
                sx={{
                  fontSize: '120%',
                }}
              >
                {t('Set custom name')}
              </Typography>
            </GameTooltipBox>
          )}
        >
          <IconButton
            size="small"
            onClick={() => {
              setEditName(true);
              setCurrentName(currentLoadout?.autoName ? '' : (currentLoadout?.name ?? displayName));
              playSfx('ChangeTab');
            }}
            onMouseEnter={() => playSfx('Hover')}
          >
            <EditOutlined sx={{ width: '14px', height: '14px' }} />
          </IconButton>
        </GameTooltip>

        <PopoverButton
          disabled={!storedLoadouts?.length}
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
                    {t('Change Loadout')}
                  </Typography>
                </GameTooltipBox>
              )}
            >
              <AutorenewOutlined sx={{ width: '14px', height: '14px' }} />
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
            {storedLoadouts?.map((e, i) => (
              <Box
                key={e.id}
                sx={{
                  display: 'flex',
                  p: 1,
                  background: 'rgba(0,0,0,0.1)',
                  cursor: 'pointer',
                  '&:hover': { background: 'rgba(0,0,0,0.2)' },
                  '&:hover .reorderBtns': { opacity: 1 },
                }}
              >
                <Box
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    onChangeLoadout(e.id);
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
                      opacity: e.id === currentLoadout?.id ? 1 : 0,
                    }}
                  />
                  <Typography sx={{ pointerEvents: 'none', alignSelf: 'center' }}>
                    {e.autoName ? generateAutoUseLoadoutName(e.slots) : e.name}
                  </Typography>
                </Box>
                <Box
                  className="reorderBtns"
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
                    disabled={!onReorderLoadout || i === 0}
                    onClick={() => {
                      onReorderLoadout?.(e.id, 'up');
                      playSfx('ChangeTab');
                    }}
                    onMouseEnter={() => playSfx('Hover')}
                  >
                    <KeyboardArrowUp sx={{ width: '16px', height: '16px' }} />
                  </IconButton>
                  <IconButton
                    size="small"
                    disabled={!onReorderLoadout || i === totalLoadouts - 1}
                    onClick={() => {
                      onReorderLoadout?.(e.id, 'down');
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
                        {t('Delete loadout')}
                      </Typography>
                    </GameTooltipBox>
                  )}
                >
                  <IconButton
                    disabled={currentLoadout?.id === e.id}
                    onClick={() => {
                      setDeletePrompt(e);
                      playSfx('ChangeTab');
                    }}
                    onMouseEnter={() => playSfx('Hover')}
                  >
                    <DeleteForever />
                  </IconButton>
                </GameTooltip>
              </Box>
            ))}
          </Box>
        </PopoverButton>

        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <Typography
                sx={{
                  fontSize: '120%',
                }}
              >
                {t('New Loadout')}
              </Typography>
            </GameTooltipBox>
          )}
        >
          <IconButton
            size="small"
            onClick={() => {
              onAddNewLoadout({
                id: uuid(),
                name: '',
                autoName: true,
                slots: [],
              });
              playSfx('ChangeTab');
            }}
            onMouseEnter={() => playSfx('Hover')}
          >
            <AddOutlined sx={{ width: '14px', height: '14px' }} />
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
                {t('Duplicate Loadout')}
              </Typography>
            </GameTooltipBox>
          )}
        >
          <IconButton
            size="small"
            onClick={() => {
              onAddNewLoadout({
                ...(currentLoadout ?? { name: '', slots: [] }),
                id: uuid(),
                autoName: true,
              });
              playSfx('ChangeTab');
            }}
            onMouseEnter={() => playSfx('Hover')}
          >
            <ContentCopy sx={{ width: '14px', height: '14px' }} />
          </IconButton>
        </GameTooltip>

        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <Typography sx={{ fontSize: '120%' }}>{t('Export Loadout')}</Typography>
            </GameTooltipBox>
          )}
        >
          <IconButton
            size="small"
            disabled={!currentLoadout?.slots.some((slot) => !!slot.item)}
            onClick={handleExport}
            onMouseEnter={() => playSfx('Hover')}
          >
            <FileUploadOutlined sx={{ width: '14px', height: '14px' }} />
          </IconButton>
        </GameTooltip>

        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <Typography sx={{ fontSize: '120%' }}>{t('Import Loadout')}</Typography>
            </GameTooltipBox>
          )}
        >
          <IconButton
            size="small"
            onClick={() => void handleImport()}
            onMouseEnter={() => playSfx('Hover')}
          >
            <FileDownloadOutlined sx={{ width: '14px', height: '14px' }} />
          </IconButton>
        </GameTooltip>
      </Box>

      {editName && (
        <Dialog open={true} onClose={updateName} fullWidth maxWidth="sm">
          <TextField
            autoFocus
            fullWidth
            value={currentName}
            onChange={(e) => setCurrentName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') updateName();
            }}
          />
        </Dialog>
      )}

      {deletePrompt !== undefined && (
        <GameDialog
          id="auto-use-loadout-delete"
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
              {t("Are you sure you wish to delete '{name}'?", {
                name: deletePrompt.autoName
                  ? generateAutoUseLoadoutName(deletePrompt.slots)
                  : deletePrompt.name,
              })}
            </Typography>
            <GameButton
              onClick={() => {
                onDeleteLoadout(deletePrompt.id);
                setDeletePrompt(undefined);
                playSfx('Cancel');
              }}
            >
              {t('Delete Loadout')}
            </GameButton>
          </Box>
        </GameDialog>
      )}

      {pendingImport && pendingImportPlan && (
        <GameDialog
          id="auto-use-loadout-import-confirm"
          width="md"
          showBackdrop
          onClose={() => setPendingImport(undefined)}
          height="55vh"
          title={t('Import Loadout')}
        >
          <Box
            sx={{
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
              minHeight: 0,
              overflowY: 'auto',
              gap: 1.5,
              p: 2,
            }}
          >
            <Typography sx={{ textAlign: 'center' }}>
              {t('Import {name} as a new item use loadout?', {
                name:
                  pendingImport.autoName || !pendingImport.name
                    ? generateAutoUseLoadoutName(pendingImport.slots)
                    : pendingImport.name,
              })}
            </Typography>
            <AutoUseImportPanel plan={pendingImportPlan} delay={0} />
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mt: 'auto' }}>
              <GameButton onClick={() => setPendingImport(undefined)}>{t('Cancel')}</GameButton>
              <GameButton
                disabled={pendingImportPlan.kept.length === 0}
                onClick={() => {
                  onAddNewLoadout(autoUseLoadoutFromImport(pendingImport, pendingImportPlan.kept));
                  setPendingImport(undefined);
                  playSfx('Select');
                }}
              >
                {t('Import Loadout')}
              </GameButton>
            </Box>
          </Box>
        </GameDialog>
      )}

      {importError && (
        <GameDialog
          id="auto-use-loadout-import-error"
          width="sm"
          showBackdrop
          onClose={() => setImportError(false)}
          height="30vh"
          title={t('Import Loadout')}
        >
          <Box
            sx={{
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 2,
              p: 2,
            }}
          >
            <Typography sx={{ textAlign: 'center' }}>
              {t('This file is not a valid item use loadout export.')}
            </Typography>
            <GameButton onClick={() => setImportError(false)}>{t('Close')}</GameButton>
          </Box>
        </GameDialog>
      )}
    </>
  );
};

// ─── AutoUseItemRow ───────────────────────────────────────────────────────────

interface AutoUseItemRowProps {
  item: AutoUseItem;
  index: number;
  allItems: AutoUseItem[];
  onEdit: (index: number, item: AutoUseItem) => void;
  onDelete: (index: number) => void;
  onMove: (fromIndex: number, toIndex: number) => void;
  conditionKeys: string[];
  allStances: StoredStance[];
  hasQiDroplets: boolean;
}

const AutoUseItemRow: React.FC<AutoUseItemRowProps> = ({
  item,
  index,
  allItems: _allItems,
  onEdit,
  onDelete,
  onMove,
  conditionKeys,
  allStances: _allStances,
  hasQiDroplets: _hasQiDroplets,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const playSfx = usePlaySfx();
  const inventory = useSelector((state: RootState) => state.inventory);
  const player = useSelector((state: RootState) => state.player.player);
  const playerState = getPlayerCombatEntity();

  const [{ isDragging }, drag] = useDrag({
    type: 'AUTO_USE_ITEM',
    item: { index },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [, drop] = useDrop({
    accept: 'AUTO_USE_ITEM',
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

  // Anchored to the slot the player clicked. An empty slot has no focusable
  // icon, so anchoring to the focused element instead drops the picker in the
  // corner of the screen.
  const [pickerAnchor, setPickerAnchor] = useState<HTMLElement | null>(null);
  const [showRuleEditor, setShowRuleEditor] = useState(false);
  const [localMaxCount, setLocalMaxCount] = useState<number | undefined>(item.maxCount);
  const [localRuleBlocks, setLocalRuleBlocks] = useState<RuleBlocks>(() =>
    editableRuleBlocks(item),
  );

  const ruleBlocks = getRuleBlocks(item);
  const hasConditions = ruleBlocks.blocks.some((b) => b.conditions.length > 0);
  const conditionSummary = formatRuleBlocksText(ruleBlocks);

  const enumOptionsFor = React.useMemo(
    (): ((condition: string) => RuleConditionValueOption[] | undefined) => (condition) =>
      condition === 'Enemy Realm' ? enemyRealmConditionOptions() : undefined,
    [],
  );

  const fullItem = item.item ? getFullItem({ name: item.item }) : undefined;
  const itemEffects =
    fullItem && 'effects' in fullItem && Array.isArray(fullItem.effects)
      ? (fullItem.effects as Array<{
          kind: string;
          buff?: { canStack: boolean; allowMultipleInstances?: boolean };
        }>)
      : [];
  // Treat a buff as reusable in the "Max per combat" sense when it either stacks OR
  // allows multiple independent instances. A non-stackable, single-instance buff is
  // the only case where the cap input is meaningless.
  const buffCanStack = !itemEffects.some(
    (e) =>
      e.kind === 'buffSelf' &&
      e.buff?.canStack === false &&
      e.buff?.allowMultipleInstances !== true,
  );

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

  const isValidItemType = (e: Item) => {
    return (
      e.kind === 'concoction' ||
      (e.kind === 'pill' && e.pillKind === 'combat') ||
      e.kind === 'consumable'
    );
  };

  const getItemPicker = () => {
    if (!pickerAnchor) return null;

    const items = inventory.items.map((e) => getFullItem(e)).filter((e) => isValidItemType(e));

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
              key={
                e.name +
                e.enchantment?.kind +
                (e.harmonyAugment?.type ?? '') +
                (e.harmonyAugment?.quality ?? 0)
              }
              provider={() => (
                <ItemTooltip
                  item={e}
                  equipped={fullItem}
                  entity={playerState}
                  craftingEntity={undefined}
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
                entity={playerState}
                craftingEntity={undefined}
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
          {buffCanStack && (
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
                {t('Max per combat:')}
              </Typography>
              <NumericField
                allowEmpty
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
          )}
          {fullItem &&
            fullItem.kind === 'pill' &&
            fullItem.pillKind === 'combat' &&
            fullItem.oncePerFight && (
              <Typography
                sx={{
                  fontSize: '90%',
                  mt: 0.25,
                  opacity: 0.7,
                }}
              >
                {t('Max per combat: Once')}
              </Typography>
            )}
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
              '--afnm-manageautouseitemsdialog-81-0': hasConditions
                ? 'rgba(180,110,20,0.2)'
                : 'rgba(255,255,255,0.04)',
              '--afnm-manageautouseitemsdialog-81-1': hasConditions
                ? 'rgba(180,110,20,0.3)'
                : 'rgba(255,255,255,0.08)',
              '--afnm-manageautouseitemsdialog-81-2': hasConditions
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
              background: 'var(--afnm-manageautouseitemsdialog-81-0)',

              '&:hover': {
                background: 'var(--afnm-manageautouseitemsdialog-81-1)',
                borderColor: 'var(--afnm-manageautouseitemsdialog-81-2)',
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
          id="auto-use-rule-editor"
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
              enumOptionsFor={enumOptionsFor}
              leadIn={t('Use this item when')}
            />
            <Typography
              sx={{
                fontSize: '95%',
                color: 'rgba(255, 255, 255, 0.5)',
              }}
            >
              {t('Clear the conditions to use this item every round.')}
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

// ─── ManageAutoUseItemsDialog ─────────────────────────────────────────────────

interface ManageAutoUseItemsDialogProps {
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

export const ManageAutoUseItemsDialog: React.FC<ManageAutoUseItemsDialogProps> = ({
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
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const playSfx = usePlaySfx();
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);

  const slots = currentLoadout?.slots ?? [];

  const hasQiDroplets = getMaxQiDroplets(player, breakthrough) > 0;
  const playerCombatEntity = getPlayerCombatEntity();
  const conditionKeys = useMemo(() => {
    const keys = buildConditionDisplayNamesFromStances(
      player.stances,
      hasQiDroplets,
      undefined,
      undefined,
      [
        ...collectRealmConditionBuffs(player, breakthrough),
        ...collectEquippedItemConditionBuffs(player),
        ...playerCombatEntity.buffs,
      ],
    ).conditionKeys;
    const itemBuffNames = new Set<string>();
    for (const slot of slots) {
      if (!slot.item) continue;
      const full = getFullItem({ name: slot.item });
      if (!full || !('effects' in full) || !Array.isArray(full.effects)) continue;
      for (const effect of full.effects as Array<{
        kind: string;
        buff?: { name: string };
      }>) {
        if (effect.kind === 'buffSelf' && effect.buff?.name) {
          itemBuffNames.add(effect.buff.name);
        }
        if (effect.kind === 'buffTarget' && effect.buff?.name) {
          itemBuffNames.add(`Target: ${effect.buff.name}`);
        }
      }
    }
    const newKeys = [...keys];
    for (const name of Array.from(itemBuffNames).sort((a, b) => a.localeCompare(b))) {
      if (!newKeys.includes(name)) newKeys.push(name);
    }
    // Self-reference for the active auto-use item's own buff. Resolved at
    // expression-build time from the slot's item, so the rule tracks item
    // upgrades without manual rewrites (e.g. Replenishment (V) -> (VI)).
    // Always offered - empty slots simply fail the condition.
    if (!newKeys.includes(SELF_EFFECT_KEY)) newKeys.unshift(SELF_EFFECT_KEY);
    return newKeys;
  }, [player, playerCombatEntity.buffs, breakthrough, hasQiDroplets, slots]);

  const ensureLoadout = (): AutoUseLoadout => {
    return currentLoadout ?? { id: uuid(), name: '', autoName: true, slots: [] };
  };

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
    <GameDialog
      id="manage-auto-use-items"
      title={t('Edit Loadout')}
      onClose={onClose}
      showBackdrop
      width="lg"
    >
      <GameFlowBinding flow={() => {
        const items = autoUseItems(flowInventory, currentLoadout, (item) =>
          item.kind === 'concoction' || item.kind === 'consumable' ||
          (item.kind === 'pill' && item.pillKind === 'combat'));
        const conditions = [...new Set([...conditionKeys, ...combatItemConditionKeys(items)])];
        return autoUseFlow({ name: 'combat_auto_use', current: currentLoadout, maxSlots, items,
          conditions, itemConditions: () => conditions,
          values: (condition) => condition === 'Enemy Realm' ? enemyRealmConditionOptions() : undefined,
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
            'Items consumed at the start of each combat round when conditions are met. Drag to reorder. Higher slots trigger first.',
          )}
        </Typography>

        <Box
          ref={slotListRef}
          data-controller-region="combat-auto-use"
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
            slots.map((item, index) => (
              <AutoUseItemRow
                key={`${item.item ?? 'empty'}-${index}`}
                item={item}
                index={index}
                allItems={slots}
                onEdit={handleEditItem}
                onDelete={handleDeleteItem}
                onMove={handleMoveItem}
                conditionKeys={conditionKeys}
                allStances={player.stances}
                hasQiDroplets={hasQiDroplets}
              />
            ))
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
  );
};
