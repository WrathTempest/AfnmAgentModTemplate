import React, { useMemo, useState } from 'react';
import { Box, Dialog, Divider, IconButton, TextField, Typography, useTheme } from '@mui/material';
import {
  AddOutlined,
  Autorenew,
  ContentCopy,
  DeleteOutlined,
  Done,
  EditOutlined,
  FileDownloadOutlined,
  FileUploadOutlined,
  KeyboardArrowDown,
  KeyboardArrowUp,
} from '@mui/icons-material';
import uuid from 'v4-uuid';
import { useDispatch } from 'react-redux';
import { motion } from 'motion/react';
import { GameButton } from '../../components/mui/GameButton';
import { GameDialog } from '../../components/game/GameDialog';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { PopoverButton } from '../../components/mui/PopoverButton';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { PersistedPlacedShard, SavedDelveLayout } from '../../types/soulShardDelve';
import { InventoryItemState } from '../../types/reduxState';
import {
  addNewDelveLayout,
  changeDelveLayout,
  deleteDelveLayout,
  reorderDelveLayout,
  updateCurrentDelveLayout,
} from '../../store/slices/soulShardDelveSlice';
import { AppDispatch } from '../../store';
import { getFullItem } from '../../util/getFullItem';
import { generateDelveLayoutName } from '../../util/generateLoadoutName';
import { t } from '../../util/translation';
import { Panel, RequirementRow } from '../pillarGrid/pillarDialogStyle';

interface DelveLayoutManagerProps {
  /** Key of the currently open delve. Every layout shown in the switch list must match
   *  this key, and every layout created or imported here is tagged with it. */
  delveKey: string;
  /** The active layout (auto-synced from the live grid). */
  currentLayout?: SavedDelveLayout;
  /** Every stored layout for the active delve. */
  savedLayouts: SavedDelveLayout[];
  /** Shards currently placed on the grid, used for duplicating and import checks. */
  placedShards: PersistedPlacedShard[];
  /** Inventory items keyed for shard availability checks. */
  inventoryItems: InventoryItemState[];
  /** Load the chosen layout onto the grid, reconciling inventory in the parent. */
  onSwitchLayout: (layout: SavedDelveLayout) => void;
}

/** An empty layout seed used whenever there is no active layout yet. */
const emptyLayout = (delveKey: string): SavedDelveLayout => ({
  name: '',
  id: uuid(),
  autoName: true,
  placedShards: [],
  delveKey,
});

export const DelveLayoutManager: React.FC<DelveLayoutManagerProps> = ({
  delveKey,
  currentLayout,
  savedLayouts,
  placedShards,
  inventoryItems,
  onSwitchLayout,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const p = useTheme().palette.pillar;

  const [editName, setEditName] = useState(false);
  const [currentName, setCurrentName] = useState('');
  const [deletePrompt, setDeletePrompt] = useState<SavedDelveLayout | undefined>(undefined);
  const [importError, setImportError] = useState<string | undefined>(undefined);
  const [pendingImport, setPendingImport] = useState<SavedDelveLayout | undefined>(undefined);

  const layoutName = currentLayout?.name || t('Empty Lattice');

  // Only show layouts belonging to the currently open delve. Every delve has its own
  // procedurally generated grid (unique cell coordinates), so a layout from another
  // delve would land its shards on cells that don't exist here.
  const visibleLayouts = useMemo(
    () => savedLayouts.filter((l) => l.delveKey === delveKey),
    [savedLayouts, delveKey],
  );
  const visibleLayoutCount = visibleLayouts.length;

  const inventoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of inventoryItems) {
      map.set(item.name, (map.get(item.name) ?? 0) + (item.stacks ?? 0));
    }
    return map;
  }, [inventoryItems]);

  // ── Name ───────────────────────────────────────────────────────────────────
  const updateName = () => {
    setEditName(false);
    if (currentName === (currentLayout?.name ?? '')) return;
    playSfx('Select');
    const base = currentLayout ?? emptyLayout(delveKey);
    if (currentName) {
      dispatch(
        updateCurrentDelveLayout({
          ...base,
          name: currentName,
          autoName: false,
        }),
      );
    } else {
      // Cleared: revert to an auto-generated name drawn from the placed shards.
      dispatch(
        updateCurrentDelveLayout({
          ...base,
          autoName: true,
          name: generateDelveLayoutName(placedShards.map((s) => s.shardName)),
        }),
      );
    }
  };

  // ── Export / Import ──────────────────────────────────────────────────────────
  const handleExport = () => {
    playSfx('ChangeTab');
    const layout = currentLayout ?? emptyLayout(delveKey);
    const exportName =
      layout.name && !layout.autoName
        ? layout.name
        : generateDelveLayoutName(layout.placedShards.map((s) => s.shardName));
    const exportLayout = { ...layout, id: undefined, delveKey };
    window.myFS?.writeFile(`${exportName.replaceAll(' ', '_')}.json`, JSON.stringify(exportLayout));
  };

  const handleImport = async () => {
    playSfx('ChangeTab');
    const layoutJson = await window.myFS?.openFile();
    if (!layoutJson) return;
    try {
      const parsed = JSON.parse(layoutJson) as Partial<SavedDelveLayout>;
      if (!Array.isArray(parsed.placedShards)) {
        setImportError(t('Invalid soul shard layout data in file'));
        return;
      }
      // Every delve has its own procedurally generated grid (unique cell coordinates),
      // so a layout file can only be loaded back into the delve it was exported from.
      if (parsed.delveKey !== delveKey) {
        setImportError(
          t('This layout was exported from a different delve and cannot be imported here.'),
        );
        return;
      }
      setPendingImport({
        name: parsed.name ?? '',
        id: uuid(),
        autoName: parsed.autoName ?? true,
        placedShards: parsed.placedShards,
        delveKey,
      });
    } catch {
      setImportError(t('Failed to read soul shard layout from file'));
    }
  };

  // ── Import requirement check ─────────────────────────────────────────────────
  const aggregateRequiredShards = (layout: SavedDelveLayout): { name: string; count: number }[] => {
    const counts = new Map<string, number>();
    layout.placedShards.forEach((s) => counts.set(s.shardName, (counts.get(s.shardName) ?? 0) + 1));
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name));
  };

  const placedShardCount = (shardName: string): number =>
    placedShards.filter((s) => s.shardName === shardName).length;

  const shardDisplayName = (shardName: string): string => {
    const item = getFullItem({ name: shardName });
    return item.displayName ? t(item.displayName) : shardName;
  };

  const confirmImport = (layout: SavedDelveLayout) => {
    playSfx('Select');
    dispatch(addNewDelveLayout(layout));
    onSwitchLayout(layout);
    setPendingImport(undefined);
  };

  return (
    <>
      <Divider sx={{ my: 0.5, opacity: 0.5 }} />

      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 0.5,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
          }}
        >
          <Typography
            sx={{
              fontSize: '85%',
              opacity: 0.7,
              flexGrow: 1,
            }}
          >
            {t('Layout:')}
          </Typography>

          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {t('Edit layout name')}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <IconButton
              size="small"
              onClick={() => {
                setEditName(true);
                setCurrentName(currentLayout?.name ?? '');
                playSfx('ChangeTab');
              }}
              onMouseEnter={() => playSfx('Hover')}
              sx={{ p: 0.3 }}
            >
              <EditOutlined sx={{ width: '12px', height: '12px' }} />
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
                  {t('Create new layout')}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <IconButton
              size="small"
              onClick={() => {
                const newLayout = emptyLayout(delveKey);
                dispatch(addNewDelveLayout(newLayout));
                onSwitchLayout(newLayout);
                playSfx('ChangeTab');
              }}
              onMouseEnter={() => playSfx('Hover')}
              sx={{ p: 0.3 }}
            >
              <AddOutlined sx={{ width: '12px', height: '12px' }} />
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
                  {t('Duplicate current layout')}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <IconButton
              size="small"
              disabled={!currentLayout}
              onClick={() => {
                if (!currentLayout) return;
                const isAutoName = currentLayout.autoName ?? true;
                const shardNames = placedShards.map((s) => s.shardName);
                dispatch(
                  addNewDelveLayout({
                    name: isAutoName
                      ? generateDelveLayoutName(shardNames)
                      : `${currentLayout.name} (${t('Copy')})`,
                    id: uuid(),
                    autoName: isAutoName,
                    placedShards: placedShards.map((s) => ({ ...s })),
                    delveKey,
                  }),
                );
                playSfx('ChangeTab');
              }}
              onMouseEnter={() => playSfx('Hover')}
              sx={{ p: 0.3 }}
            >
              <ContentCopy sx={{ width: '12px', height: '12px' }} />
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
                  {t('Export layout to file')}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <IconButton
              size="small"
              onClick={handleExport}
              onMouseEnter={() => playSfx('Hover')}
              sx={{ p: 0.3 }}
            >
              <FileUploadOutlined sx={{ width: '12px', height: '12px' }} />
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
                  {t('Import layout from file')}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <IconButton
              size="small"
              onClick={() => {
                void handleImport();
              }}
              onMouseEnter={() => playSfx('Hover')}
              sx={{ p: 0.3 }}
            >
              <FileDownloadOutlined sx={{ width: '12px', height: '12px' }} />
            </IconButton>
          </GameTooltip>

          <PopoverButton
            disabled={visibleLayoutCount <= 1}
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
                      {t('Switch layout')}
                    </Typography>
                  </GameTooltipBox>
                )}
              >
                <Autorenew sx={{ width: '12px', height: '12px' }} />
              </GameTooltip>
            }
            buttonStyle="icon"
            size="small"
            sx={{ p: 0.3 }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: '5px',
              }}
            >
              {visibleLayouts.map((e, i) => (
                <Box
                  key={e.id}
                  sx={{
                    display: 'flex',
                    p: 1,
                    background: 'rgba(0,0,0,0.1)',
                    cursor: 'pointer',
                    '&:hover': { background: 'rgba(0,0,0,0.2)' },
                    '&:hover .reorderButtons': { opacity: 1 },
                  }}
                >
                  <Box
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      dispatch(changeDelveLayout(e.id));
                      onSwitchLayout(e);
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
                        opacity: e.id === currentLayout?.id ? 1 : 0,
                      }}
                    />
                    <Typography sx={{ pointerEvents: 'none', alignSelf: 'center' }}>
                      {e.name || t('Empty Lattice')}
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
                        dispatch(reorderDelveLayout({ id: e.id, direction: 'up' }));
                        playSfx('ChangeTab');
                      }}
                      onMouseEnter={() => playSfx('Hover')}
                      sx={{ p: 0.3 }}
                    >
                      <KeyboardArrowUp sx={{ width: '14px', height: '14px' }} />
                    </IconButton>
                    <IconButton
                      size="small"
                      disabled={i === visibleLayoutCount - 1}
                      onClick={() => {
                        dispatch(reorderDelveLayout({ id: e.id, direction: 'down' }));
                        playSfx('ChangeTab');
                      }}
                      onMouseEnter={() => playSfx('Hover')}
                      sx={{ p: 0.3 }}
                    >
                      <KeyboardArrowDown sx={{ width: '14px', height: '14px' }} />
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
                          {t('Delete Layout')}
                        </Typography>
                      </GameTooltipBox>
                    )}
                  >
                    <IconButton
                      disabled={e.id === currentLayout?.id}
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

        <Typography
          sx={{
            fontSize: '85%',
            fontWeight: 600,
            ml: 0.5,
          }}
        >
          {layoutName}
        </Typography>
      </Box>

      {/* Edit name dialog */}
      {editName && (
        <Dialog open onClose={updateName}>
          <TextField
            autoFocus
            value={currentName}
            onChange={(e) => setCurrentName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') updateName();
            }}
            sx={{ minWidth: '30vw' }}
          />
        </Dialog>
      )}

      {/* Delete confirmation */}
      {deletePrompt !== undefined && (
        <GameDialog
          id="delve-layout-delete"
          width="sm"
          showBackdrop
          onClose={() => setDeletePrompt(undefined)}
          height="30vh"
          title={t('Delete Layout')}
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
              {t("Are you sure you wish to delete the layout '{name}'?", {
                name: deletePrompt.name,
              })}
            </Typography>
            <GameButton
              onClick={() => {
                dispatch(deleteDelveLayout(deletePrompt.id));
                setDeletePrompt(undefined);
                playSfx('Cancel');
              }}
            >
              {t('Delete Layout')}
            </GameButton>
          </Box>
        </GameDialog>
      )}

      {/* Import error */}
      {importError !== undefined && (
        <GameDialog
          id="delve-layout-import-failed"
          width="sm"
          showBackdrop
          onClose={() => setImportError(undefined)}
          height="30vh"
          title={t('Import Failed')}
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
              {importError}
            </Typography>
            <GameButton onClick={() => setImportError(undefined)}>{t('Close')}</GameButton>
          </Box>
        </GameDialog>
      )}

      {/* Import confirmation */}
      {pendingImport !== undefined &&
        (() => {
          const shardRows = aggregateRequiredShards(pendingImport).map((req) => {
            const available = (inventoryCounts.get(req.name) ?? 0) + placedShardCount(req.name);
            return {
              ...req,
              available,
              hasEnough: available >= req.count,
              displayName: shardDisplayName(req.name),
            };
          });
          const canConfirm = shardRows.every((r) => r.hasEnough);

          return (
            <GameDialog
              id="delve-layout-import-confirm"
              width="md"
              showBackdrop
              onClose={() => setPendingImport(undefined)}
              height="70vh"
              title={t('Import Soul Shard Layout')}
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
                  component={motion.div}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.45 }}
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
                  {t('This layout requires the following shards')}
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
                  {shardRows.length > 0 ? (
                    <Panel title={t('Shards')} delay={0.05}>
                      <Box
                        sx={{
                          mt: 0.5,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 0.6,
                        }}
                      >
                        {shardRows.map((row) => (
                          <RequirementRow
                            key={row.name}
                            label={row.displayName}
                            available={row.available}
                            required={row.count}
                            hasEnough={row.hasEnough}
                          />
                        ))}
                      </Box>
                    </Panel>
                  ) : (
                    <Typography
                      style={{
                        color: p.parchment,
                      }}
                      sx={{
                        fontSize: '95%',
                        opacity: 0.85,
                        textAlign: 'center',
                      }}
                    >
                      {t('This layout is empty.')}
                    </Typography>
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
                <GameButton onClick={() => setPendingImport(undefined)}>{t('Cancel')}</GameButton>
                <GameButton disabled={!canConfirm} onClick={() => confirmImport(pendingImport)}>
                  {t('Confirm')}
                </GameButton>
              </Box>
            </GameDialog>
          );
        })()}
    </>
  );
};
