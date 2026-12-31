import { cssVariableStyle } from '../../util/inlineStyles';
import React, { useMemo, useState } from 'react';
import { Box, Dialog, Divider, IconButton, TextField, Typography } from '@mui/material';
import {
  AddOutlined,
  Autorenew,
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
import { AppDispatch } from '../../store';
import { GameButton } from '../../components/mui/GameButton';
import { GameDialog } from '../../components/game/GameDialog';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { PopoverButton } from '../../components/mui/PopoverButton';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { SavedFormationLayout } from '../../types/formation';
import {
  addNewFormationLayout,
  deleteFormationLayout,
  reorderFormationLayout,
  updateCurrentFormationLayout,
} from '../../store/slices/formationPuzzleSlice';
import { getFormationNode } from '../../data/formations/formationNodes';
import { generateFormationLayoutName } from '../../util/generateLoadoutName';
import { FormationLayoutPlacement } from '../../util/formationLayout';
import { t } from '../../util/translation';
import { FORMATION_GOLD, FORMATION_GOLD_BRIGHT, FORMATION_GOLD_DEEP } from './FormationParchment';

interface FormationLayoutManagerProps {
  /** Puzzle this manager is scoped to. Every layout shown, saved, or imported here
   *  must match this prefix; layouts from other puzzles are never listed or accepted. */
  flagPrefix: string;
  /** The active saved layout for this puzzle, if any. */
  currentLayout?: SavedFormationLayout;
  /** Every saved layout that belongs to this puzzle. */
  savedLayouts: SavedFormationLayout[];
  /** Non-locked node placements currently on the grid, in absolute coordinates. */
  placements: FormationLayoutPlacement[];
  /** Clear the board and start editing a fresh layout. */
  onNewLayout: () => void;
  /** Load the chosen saved layout back onto the grid. */
  onSwitchLayout: (layout: SavedFormationLayout) => void;
}

/** Human name for a node id, falling back to the raw id if the node is unknown. */
const nodeDisplayName = (nodeId: string): string => {
  const node = getFormationNode(nodeId);
  return node ? t(node.displayName) : nodeId;
};

export const FormationLayoutManager: React.FC<FormationLayoutManagerProps> = ({
  flagPrefix,
  currentLayout,
  savedLayouts,
  placements,
  onNewLayout,
  onSwitchLayout,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();

  const [editName, setEditName] = useState(false);
  const [currentName, setCurrentName] = useState('');
  const [deletePrompt, setDeletePrompt] = useState<SavedFormationLayout | undefined>(undefined);
  const [importError, setImportError] = useState<string | undefined>(undefined);

  const layoutName = currentLayout?.name || t('Unsaved Formation');

  // Only ever surface layouts for the currently open puzzle. Each puzzle has its
  // own fixed grid and node pool, so a layout from another puzzle is meaningless here.
  const visibleLayouts = useMemo(
    () => savedLayouts.filter((l) => l.flagPrefix === flagPrefix),
    [savedLayouts, flagPrefix],
  );
  const visibleLayoutCount = visibleLayouts.length;

  // ── Name ─────────────────────────────────────────────────────────────────
  const updateName = () => {
    setEditName(false);
    if (!currentLayout) return;
    if (currentName === (currentLayout.name ?? '')) return;
    playSfx('Select');
    if (currentName) {
      dispatch(
        updateCurrentFormationLayout({
          ...currentLayout,
          name: currentName,
          autoName: false,
        }),
      );
    } else {
      // Cleared: revert to an auto-generated name drawn from the placed nodes.
      dispatch(
        updateCurrentFormationLayout({
          ...currentLayout,
          autoName: true,
          name: generateFormationLayoutName(
            currentLayout.placements.map((p) => nodeDisplayName(p.nodeId)),
          ),
        }),
      );
    }
  };

  // ── Export / Import ────────────────────────────────────────────────────────
  const handleExport = () => {
    playSfx('ChangeTab');
    // Export the active saved layout, or the live arrangement if nothing is saved yet.
    const layout: SavedFormationLayout = currentLayout ?? {
      id: uuid(),
      name: '',
      autoName: true,
      placements,
      flagPrefix,
    };
    const exportName =
      layout.name && !layout.autoName
        ? layout.name
        : generateFormationLayoutName(layout.placements.map((p) => nodeDisplayName(p.nodeId)));
    const exportLayout = { ...layout, id: undefined, flagPrefix };
    window.myFS?.writeFile(`${exportName.replaceAll(' ', '_')}.json`, JSON.stringify(exportLayout));
  };

  const handleImport = async () => {
    playSfx('ChangeTab');
    const layoutJson = await window.myFS?.openFile();
    if (!layoutJson) return;
    try {
      const parsed = JSON.parse(layoutJson) as Partial<SavedFormationLayout>;
      if (!Array.isArray(parsed.placements)) {
        setImportError(t('Invalid formation layout data in file'));
        return;
      }
      // Each puzzle has its own grid and pool, so a layout can only be loaded back
      // into the puzzle it was exported from.
      if (parsed.flagPrefix !== flagPrefix) {
        setImportError(
          t('This layout was exported from a different formation and cannot be imported here.'),
        );
        return;
      }
      const imported: SavedFormationLayout = {
        id: uuid(),
        name: parsed.name ?? '',
        autoName: parsed.autoName ?? true,
        placements: parsed.placements,
        flagPrefix,
      };
      dispatch(addNewFormationLayout(imported));
      onSwitchLayout(imported);
    } catch {
      setImportError(t('Failed to read formation layout from file'));
    }
  };

  return (
    <>
      <Divider sx={{ width: '100%', my: 0.5, opacity: 0.5 }} />

      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 0.5,
          width: '100%',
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
            style={{
              color: FORMATION_GOLD,
            }}
            sx={{
              fontSize: '85%',
              opacity: 0.8,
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
                  {t('Create new layout')}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <IconButton
              size="small"
              onClick={onNewLayout}
              onMouseEnter={() => playSfx('Hover')}
              sx={{ p: 0.3, color: 'var(--afnm-ring-formationlayoutmanager-7-0)' }}
              style={cssVariableStyle({
                '--afnm-ring-formationlayoutmanager-7-0': FORMATION_GOLD,
              })}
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
                  {t('Edit layout name')}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <IconButton
              size="small"
              disabled={!currentLayout}
              onClick={() => {
                setEditName(true);
                setCurrentName(currentLayout?.name ?? '');
                playSfx('ChangeTab');
              }}
              onMouseEnter={() => playSfx('Hover')}
              sx={{ p: 0.3, color: 'var(--afnm-ring-formationlayoutmanager-12-0)' }}
              style={cssVariableStyle({
                '--afnm-ring-formationlayoutmanager-12-0': FORMATION_GOLD,
              })}
            >
              <EditOutlined sx={{ width: '14px', height: '14px' }} />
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
              sx={{ p: 0.3, color: 'var(--afnm-ring-formationlayoutmanager-17-0)' }}
              style={cssVariableStyle({
                '--afnm-ring-formationlayoutmanager-17-0': FORMATION_GOLD,
              })}
            >
              <FileUploadOutlined sx={{ width: '14px', height: '14px' }} />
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
              sx={{ p: 0.3, color: 'var(--afnm-ring-formationlayoutmanager-22-0)' }}
              style={cssVariableStyle({
                '--afnm-ring-formationlayoutmanager-22-0': FORMATION_GOLD,
              })}
            >
              <FileDownloadOutlined sx={{ width: '14px', height: '14px' }} />
            </IconButton>
          </GameTooltip>

          <PopoverButton
            disabled={visibleLayoutCount === 0}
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
                <Autorenew
                  sx={{
                    width: '14px',
                    height: '14px',
                    color: 'var(--afnm-ring-formationlayoutmanager-28-0)',
                  }}
                  style={cssVariableStyle({
                    '--afnm-ring-formationlayoutmanager-28-0': FORMATION_GOLD,
                  })}
                />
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
                      {e.name || t('Unsaved Formation')}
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
                          reorderFormationLayout({
                            flagPrefix,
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
                      disabled={i === visibleLayoutCount - 1}
                      onClick={() => {
                        dispatch(
                          reorderFormationLayout({
                            flagPrefix,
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
          style={{
            color: FORMATION_GOLD_BRIGHT,
          }}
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
          id="formation-layout-delete"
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
              sx={{ color: '#d8a39a' }}
              onClick={() => {
                dispatch(deleteFormationLayout({ flagPrefix, id: deletePrompt.id }));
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
          id="formation-layout-import-failed"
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
              style={{
                color: FORMATION_GOLD_DEEP,
              }}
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
    </>
  );
};
