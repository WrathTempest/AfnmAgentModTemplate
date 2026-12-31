import { cssVariableStyle } from '../../util/inlineStyles';
import React, { useState } from 'react';
import { Box, Typography, IconButton, Divider, Dialog, TextField, useTheme } from '@mui/material';
import {
  Visibility,
  GridOn,
  Clear,
  Autorenew,
  Build,
  Add,
  EditOutlined,
  AddOutlined,
  Done,
  DeleteOutlined,
  ContentCopy,
  FileUploadOutlined,
  FileDownloadOutlined,
  KeyboardArrowDown,
  KeyboardArrowUp,
  LayersClear,
  Layers,
  Insights,
} from '@mui/icons-material';
import { OldPaper } from '../../components/mui/ThemeProvider';
import { GameButton } from '../../components/mui/GameButton';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store';
import { isPillarAtMaxSize } from './pillarUtils';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { asAmount, parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { PopoverButton } from '../../components/mui/PopoverButton';
import { GameDialog } from '../../components/game/GameDialog';
import { PillarDetailedViewDialog } from './PillarDetailedViewDialog';
import { Panel, RequirementRow } from './pillarDialogStyle';
import { motion } from 'motion/react';
import { StoredPillarLayout } from '../../types/entity';
import {
  updateCurrentPillarLayout,
  addNewPillarLayout,
  changePillarLayout,
  reorderPillarLayout,
  deletePillarLayout,
} from '../../store/slices/playerSlice';
import { generatePillarLayoutName } from '../../util/generateLoadoutName';
import { getPillarCreationStats } from '../../util/getPillarCreationStats';
import { getFullItem } from '../../util/getFullItem';
import uuid from 'v4-uuid';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { t } from '../../util/translation';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { getPillarBonusTileCount, MAX_PILLAR_BONUS_TILES } from '../../util/pillarTileLimits';

interface PillarControlPanelProps {
  onShowOverview: () => void;
  onExpandGrid: () => void;
  canUndo: boolean;
  onUndo: () => void;
  onRemoveAll: () => void;
  onShatterPillar: () => void;
  isPlacingTiles: boolean;
  onTogglePlaceTiles: () => void;
  isBreakingTiles: boolean;
  onToggleBreaking: () => void;
  autoRemoveTile: boolean;
  onToggleAutoRemoveTile: () => void;
  placedShardsCount: number;
  gridSimulation: {
    beams: {
      start: { x: number; y: number };
      end: { x: number; y: number };
      power: number;
    }[];
    activatedShards: {
      shardId: string;
      variantIndex?: number;
      position: string;
    }[];
  };
  tilePool?: number;
  onSwitchLayout: (layout: StoredPillarLayout) => void;
}

export const PillarControlPanel: React.FC<PillarControlPanelProps> = ({
  onShowOverview,
  onExpandGrid,
  canUndo,
  onUndo,
  onRemoveAll,
  onShatterPillar,
  isPlacingTiles,
  onTogglePlaceTiles,
  isBreakingTiles,
  onToggleBreaking,
  autoRemoveTile,
  onToggleAutoRemoveTile,
  placedShardsCount,
  gridSimulation: _gridSimulation,
  tilePool = 0,
  onSwitchLayout,
}) => {
  const dispatch = useDispatch();
  const playSfx = usePlaySfx();
  const p = useTheme().palette.pillar;
  const { flags } = useGameFlags();
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const player = useSelector((state: RootState) => state.player.player);
  const inventoryItems = useSelector((state: RootState) => state.inventory.items);
  const grid = breakthrough.pillarCreation?.grid ?? [];
  const placedShards = breakthrough.pillarCreation?.shards ?? [];
  const isMaxSize = isPillarAtMaxSize(grid.length, tilePool, flags);
  const bonusTileCount = getPillarBonusTileCount(flags);

  const [editName, setEditName] = useState<boolean>(false);
  const [currentName, setCurrentName] = useState<string>('');
  const [deletePrompt, setDeletePrompt] = useState<StoredPillarLayout | undefined>(undefined);
  const [showDetails, setShowDetails] = useState<boolean>(false);
  const [importError, setImportError] = useState<string | undefined>(undefined);
  const [pendingImport, setPendingImport] = useState<StoredPillarLayout | undefined>(undefined);
  const pillarLayoutCount = player.storedPillarLayouts?.length ?? 0;

  const pillarLayoutName = player.currentPillarLayout?.name || t('Empty Pillar (0)');

  const updateName = () => {
    setEditName(false);

    if (currentName !== player.currentPillarLayout?.name) {
      playSfx('Select');

      if (currentName) {
        const newLayout = {
          ...(player.currentPillarLayout ?? {
            name: '',
            id: uuid(),
            autoName: true,
            layout: {
              grid: [],
              shards: [],
            },
          }),
        };
        newLayout.name = currentName;
        newLayout.autoName = false;
        dispatch(updateCurrentPillarLayout(newLayout));
      } else {
        const newLayout = {
          ...(player.currentPillarLayout ?? {
            name: '',
            id: uuid(),
            autoName: true,
            layout: {
              grid: [],
              shards: [],
            },
          }),
        };
        newLayout.autoName = true;
        dispatch(updateCurrentPillarLayout(newLayout));
      }
    }
  };

  const handleExport = () => {
    playSfx('ChangeTab');

    const layout: StoredPillarLayout = {
      ...(player.currentPillarLayout ?? {
        name: '',
        id: uuid(),
        autoName: true,
        layout: {
          grid: [],
          shards: [],
        },
      }),
    };

    const exportName =
      layout.name && !layout.autoName
        ? layout.name
        : generatePillarLayoutName(
            layout.layout.shards.map((s) => s.shard),
            getPillarCreationStats(breakthrough).stability,
          );

    const exportLayout = { ...layout, id: undefined };

    window.myFS?.writeFile(`${exportName.replaceAll(' ', '_')}.json`, JSON.stringify(exportLayout));
  };

  const handleImport = async () => {
    playSfx('ChangeTab');

    const layoutJson = await window.myFS?.openFile();
    if (!layoutJson) return;

    try {
      const parsed = JSON.parse(layoutJson) as Partial<StoredPillarLayout>;

      if (
        !parsed.layout ||
        !Array.isArray(parsed.layout.grid) ||
        !Array.isArray(parsed.layout.shards)
      ) {
        setImportError(t('Invalid pillar layout data in file'));
        return;
      }

      const newLayout: StoredPillarLayout = {
        name: parsed.name ?? '',
        id: uuid(),
        autoName: parsed.autoName ?? true,
        layout: {
          grid: parsed.layout.grid,
          shards: parsed.layout.shards,
        },
      };

      setPendingImport(newLayout);
    } catch {
      setImportError(t('Failed to read pillar layout from file'));
    }
  };

  // Aggregate required shards by name from a layout
  const aggregateRequiredShards = (
    layout: StoredPillarLayout,
  ): { name: string; count: number }[] => {
    const counts = new Map<string, number>();
    layout.layout.shards.forEach((s) => {
      counts.set(s.shard, (counts.get(s.shard) ?? 0) + 1);
    });
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name));
  };

  // Count shards currently in inventory (only pillar_shard items)
  const inventoryShardCount = (shardName: string): number => {
    const item = getFullItem({ name: shardName });
    if (item.kind !== 'pillar_shard') return 0;
    const invItem = inventoryItems.find((i) => i.name === shardName);
    return invItem?.stacks ?? 0;
  };

  // Count shards currently placed in the grid
  const placedShardCount = (shardName: string): number =>
    placedShards.filter((s) => s.shard === shardName).length;

  // Resolve a display name for a shard
  const shardDisplayName = (shardName: string): string => {
    const item = getFullItem({ name: shardName });
    if (item.displayName) return t(item.displayName);
    return shardName;
  };

  const confirmImport = (layout: StoredPillarLayout) => {
    playSfx('Select');
    dispatch(addNewPillarLayout(layout));
    onSwitchLayout(layout);
    setPendingImport(undefined);
  };

  return (
    <Box
      data-controller-region="pillar-controls"
      data-controller-axis="vertical"
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      sx={{
        position: 'absolute',
        top: '50%',
        right: 20,
        transform: 'translateY(-50%)',
        zIndex: 300,
        maxWidth: 280,
        minWidth: 240,
        pointerEvents: 'auto',
      }}
    >
      <Box
        sx={{
          position: 'relative',
        }}
      >
        <OldPaper
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            opacity: 0.9,
          }}
        />

        <Box sx={{ position: 'relative', p: 2 }}>
          {/* Actions */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 1,
            }}
          >
            <GameButton
              onClick={onShowOverview}
              sx={{
                width: '100%',
                justifyContent: 'space-between',
                px: 2,
                gap: 3,
              }}
            >
              <Visibility fontSize="small" />
              <Typography>{t('Pillar Overview')}</Typography>
            </GameButton>

            <GameButton
              onClick={() => {
                setShowDetails(true);
                playSfx('ChangeTab');
              }}
              sx={{
                width: '100%',
                justifyContent: 'space-between',
                px: 2,
                gap: 3,
              }}
            >
              <Insights fontSize="small" />
              <Typography>{t('Pillar Details')}</Typography>
            </GameButton>

            <Divider sx={{ my: 1, opacity: 0.5 }} />

            {/* Layout Management */}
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
                      setCurrentName(player.currentPillarLayout?.name ?? '');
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
                        {t('Create new Pillar Layout')}
                      </Typography>
                    </GameTooltipBox>
                  )}
                >
                  <IconButton
                    size="small"
                    onClick={() => {
                      // This should work like "Shatter Pillar" - restore to initial grid
                      const newLayout: StoredPillarLayout = {
                        name: '',
                        id: uuid(),
                        autoName: true,
                        layout: {
                          grid: [],
                          shards: [],
                        },
                      };
                      dispatch(addNewPillarLayout(newLayout));
                      // Pass the newLayout to trigger the restoration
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
                        {t('Duplicate current Layout')}
                      </Typography>
                    </GameTooltipBox>
                  )}
                >
                  <IconButton
                    size="small"
                    disabled={!breakthrough.pillarCreation}
                    onClick={() => {
                      const pillarCreation = breakthrough.pillarCreation;
                      if (!pillarCreation) return;
                      const currentLayout = player.currentPillarLayout;
                      const isAutoName = currentLayout?.autoName ?? true;
                      const shardNames = pillarCreation.shards.map((s) => s.shard);
                      const pillarStats = getPillarCreationStats(breakthrough);
                      const duplicatedLayout: StoredPillarLayout = {
                        name: isAutoName
                          ? generatePillarLayoutName(shardNames, pillarStats.stability)
                          : `${currentLayout?.name ?? ''} (${t('Copy')})`,
                        id: uuid(),
                        autoName: isAutoName,
                        layout: {
                          grid: [...pillarCreation.grid],
                          shards: pillarCreation.shards.map((s) => ({
                            shard: s.shard,
                            pos: { ...s.pos },
                            variantIndex: s.variantIndex,
                          })),
                        },
                      };
                      dispatch(addNewPillarLayout(duplicatedLayout));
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
                        {t('Export pillar layout to file')}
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
                        {t('Import pillar layout from file')}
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
                  disabled={
                    !player.storedPillarLayouts?.length || player.storedPillarLayouts.length === 1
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
                            {t('Change Pillar Layout')}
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
                    {player.storedPillarLayouts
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
                              dispatch(changePillarLayout(e.id));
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
                                opacity: e.id === player.currentPillarLayout?.id ? 1 : 0,
                              }}
                            />
                            <Typography sx={{ pointerEvents: 'none', alignSelf: 'center' }}>
                              {e.name}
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
                                  reorderPillarLayout({
                                    id: e.id,
                                    direction: 'up',
                                  }),
                                );
                                playSfx('ChangeTab');
                              }}
                              onMouseEnter={() => playSfx('Hover')}
                              sx={{ p: 0.3 }}
                            >
                              <KeyboardArrowUp sx={{ width: '14px', height: '14px' }} />
                            </IconButton>
                            <IconButton
                              size="small"
                              disabled={i === pillarLayoutCount - 1}
                              onClick={() => {
                                dispatch(
                                  reorderPillarLayout({
                                    id: e.id,
                                    direction: 'down',
                                  }),
                                );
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
                              disabled={e.id === player.currentPillarLayout?.id}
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
                {pillarLayoutName}
              </Typography>
            </Box>

            <Divider sx={{ my: 1, opacity: 0.5 }} />

            <GameButton
              onClick={onExpandGrid}
              sx={{
                width: '100%',
                justifyContent: 'space-between',
                px: 2,
                gap: 3,
              }}
            >
              <Add fontSize="small" />
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  textAlign: 'right',
                }}
              >
                <Typography
                  sx={{
                    whiteSpace: 'nowrap',
                  }}
                >
                  {t('Expand Pillar')}
                </Typography>
                <Typography
                  sx={{
                    fontSize: '70%',
                    opacity: 0.7,
                  }}
                >
                  {tilePool > 0
                    ? t('{tilePool} tiles available', { tilePool })
                    : isMaxSize
                      ? t('Pillar at maximum size')
                      : t('No tiles in pool')}
                </Typography>
                <Typography sx={{ fontSize: '70%', opacity: 0.7 }}>
                  {parseTooltipLine(
                    t('Bonus pillar tiles: {current} / {max}', {
                      current: asAmount(bonusTileCount),
                      max: asAmount(MAX_PILLAR_BONUS_TILES),
                    }),
                  )}
                </Typography>
              </Box>
            </GameButton>

            <GameButton
              onClick={onTogglePlaceTiles}
              disabled={(tilePool === 0 && !isPlacingTiles) || isBreakingTiles}
              sx={{
                width: '100%',
                justifyContent: 'space-between',
                px: 2,
                gap: 3,
              }}
            >
              <GridOn fontSize="small" />
              <Typography
                sx={{
                  fontSize: '90%',
                }}
              >
                {isPlacingTiles ? t('Stop Placing') : t('Place Tiles')}
              </Typography>
            </GameButton>

            <Divider sx={{ my: 1, opacity: 0.5 }} />

            <GameButton
              onClick={onToggleBreaking}
              disabled={isPlacingTiles}
              sx={{
                width: '100%',
                justifyContent: 'space-between',
                px: 2,
                gap: 3,
              }}
            >
              <Build fontSize="small" />
              <Typography
                sx={{
                  fontSize: '90%',
                }}
              >
                {isBreakingTiles ? t('Cancel Fracturing') : t('Fracture Tiles')}
              </Typography>
            </GameButton>

            <GameButton
              onClick={onToggleAutoRemoveTile}
              sx={{
                width: '100%',
                justifyContent: 'space-between',
                px: 2,
                gap: 3,
                color: 'var(--afnm-pillarcontrolpanel-74-0)',
                '&:hover': {
                  color: 'var(--afnm-pillarcontrolpanel-74-1)',
                },
              }}
              style={cssVariableStyle({
                '--afnm-pillarcontrolpanel-74-0': autoRemoveTile ? '#88ff88' : undefined,
                '--afnm-pillarcontrolpanel-74-1': autoRemoveTile ? '#21c021' : undefined,
              })}
            >
              {autoRemoveTile ? <Layers fontSize="small" /> : <LayersClear fontSize="small" />}

              <Typography
                sx={{
                  fontSize: '90%',
                  whiteSpace: 'nowrap',
                }}
              >
                {t('Auto Remove Tiles')}
              </Typography>
            </GameButton>

            <GameButton onClick={onUndo} disabled={!canUndo} sx={{ width: '100%' }}>
              {t('Undo')}
            </GameButton>

            <GameButton
              onClick={onRemoveAll}
              disabled={placedShardsCount === 0}
              sx={{
                width: '100%',
                justifyContent: 'space-between',
                px: 2,
                gap: 3,
              }}
            >
              <Clear fontSize="small" />
              <Typography
                sx={{
                  fontSize: '90%',
                }}
              >
                {t('Remove All Shards')}
              </Typography>
            </GameButton>

            <GameButton
              onClick={onShatterPillar}
              sx={{
                width: '100%',
                justifyContent: 'space-between',
                px: 2,
                gap: 3,
              }}
            >
              <Autorenew fontSize="small" />
              <Typography
                sx={{
                  fontSize: '90%',
                }}
              >
                {t('Shatter Pillar')}
              </Typography>
            </GameButton>
          </Box>
        </Box>
      </Box>

      {/* Edit Name Dialog */}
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

      {/* Detailed View Dialog */}
      {showDetails && <PillarDetailedViewDialog onClose={() => setShowDetails(false)} />}

      {/* Delete Layout Dialog */}
      {deletePrompt !== undefined && (
        <GameDialog
          id="pillar-control-delete-layout"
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
              position: 'relative',
              zIndex: 2,
            }}
          >
            <Typography
              sx={{
                textAlign: 'center',
                fontSize: '120%',
              }}
            >
              {t("Are you sure you wish to delete the pillar layout '{deletePrompt_name}'?", {
                deletePrompt_name: deletePrompt.name,
              })}
            </Typography>
            <GameButton
              onClick={() => {
                dispatch(deletePillarLayout(deletePrompt.id));
                setDeletePrompt(undefined);
                playSfx('Cancel');
              }}
            >
              {t('Delete Pillar Layout')}
            </GameButton>
          </Box>
        </GameDialog>
      )}

      {/* Import Error Dialog */}
      {importError !== undefined && (
        <GameDialog
          id="pillar-control-import-failed"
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

      {/* Import Confirmation Dialog */}
      {pendingImport !== undefined &&
        (() => {
          const requiredTiles = pendingImport.layout.grid.length;
          const availableTiles = tilePool + grid.length;
          const tilesAvailable = availableTiles >= requiredTiles;

          const requiredShards = aggregateRequiredShards(pendingImport);
          const shardRows = requiredShards.map((req) => {
            const available = inventoryShardCount(req.name) + placedShardCount(req.name);
            return {
              ...req,
              available,
              hasEnough: available >= req.count,
              displayName: shardDisplayName(req.name),
            };
          });
          const allShardsAvailable = shardRows.every((r) => r.hasEnough);
          const canConfirm = tilesAvailable && allShardsAvailable;

          return (
            <GameDialog
              id="pillar-control-import-confirm"
              width="md"
              showBackdrop
              onClose={() => setPendingImport(undefined)}
              height="70vh"
              title={t('Import Pillar Layout')}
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
                  {t('This layout requires the following tiles and shards')}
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
                  {/* Tiles */}
                  <Panel title={t('Tiles')} delay={0.05}>
                    <Box
                      sx={{
                        mt: 0.5,
                      }}
                    >
                      <RequirementRow
                        label={t('Pillar tiles')}
                        available={availableTiles}
                        required={requiredTiles}
                        hasEnough={tilesAvailable}
                      />
                    </Box>
                  </Panel>

                  {/* Shards */}
                  {shardRows.length > 0 && (
                    <Panel title={t('Shards')} delay={0.13}>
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
    </Box>
  );
};
