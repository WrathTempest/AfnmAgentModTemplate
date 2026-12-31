import React, { useState } from 'react';
import { Box, Dialog, IconButton, TextField, Typography, useTheme } from '@mui/material';
import {
  AddOutlined,
  AutorenewOutlined,
  CancelOutlined,
  CheckCircleOutlined,
  ContentCopy,
  DeleteForever,
  DeleteOutlined,
  Done,
  EditOutlined,
  FileDownloadOutlined,
  FileUploadOutlined,
  KeyboardArrowDown,
  KeyboardArrowUp,
} from '@mui/icons-material';
import { AutoUseItem, AutoUseLoadout, StoredStyle, StoredStance } from '../../../types/entity';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { GameDialog } from '../GameDialog';
import { GameButton } from '../../mui/GameButton';
import { PopoverButton } from '../../mui/PopoverButton';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { generateStyleName } from '../../../util/generateTechniqueName';
import { Panel, DiamondBullet, DottedLeader } from '../../../screens/pillarGrid/pillarDialogStyle';
import { glow } from '../../../screens/pillarGrid/pillarDialogTheme';
import uuid from 'v4-uuid';
import { t } from '../../../util/translation';
import { itemMap } from '../../../data/items/items';
import {
  autoUseLoadoutForExport,
  autoUseLoadoutFromImport,
  ExportedAutoUseLoadout,
  parseExportedAutoUseLoadout,
  planAutoUseImport,
  validateAutoUseImport,
} from '../../../util/autoUseLoadoutTransfer';
import { AutoUseImportPanel } from './AutoUseImportPanel';

export interface StyleManagerProps {
  /** Current style being used */
  currentStyle: StoredStyle | undefined;
  /** List of stored/saved styles */
  storedStyles: StoredStyle[] | undefined;
  /** Current stances (used when no currentStyle exists) */
  stances: StoredStance[];
  /** Callback to update the current style */
  onUpdateCurrentStyle: (style: StoredStyle) => void;
  /** Callback to change to a different style */
  onChangeStyle: (styleId: string) => void;
  /** Callback to add a new style */
  onAddNewStyle: (style: StoredStyle) => void;
  /** Callback to delete a stored style */
  onDeleteStoredStyle: (styleId: string) => void;
  /** Callback to reorder stored styles */
  onReorderStyle?: (styleId: string, direction: 'up' | 'down') => void;
  /** Font size for the style name (default: '300%') */
  nameFontSize?: string;
  inlineName?: boolean;
  /** Optional keybinding handler for Enter key during name editing */
  onEnterKey?: () => void;
  /** Known technique names used to validate the imported stances. Techniques
   *  not in this list are shown in the import dialog as missing. */
  knownTechniqueNames?: string[];
  /** Stance slot capacity. When provided, the import dialog will validate
   *  that the player has enough free stance slots for the imported stances. */
  stanceLimit?: { max: number; current: number };
  /** Number of techniques each stance can contain at the player's realm. */
  techniqueSlotLimit?: number;
  /** Auto-use loadout currently paired with the style. Written into the export
   *  file so a shared style carries its pills and their conditions with it. */
  autoUseLoadout?: AutoUseLoadout;
  /** Auto-use slot capacity. Slots beyond this are dropped on import. */
  autoUseSlotLimit?: number;
  /** Applies the auto-use loadout that came with an imported style. Called
   *  straight after `onAddNewStyle` so the new loadout binds to the imported
   *  style rather than the one the player was on before. */
  onImportAutoUseLoadout?: (loadout: AutoUseLoadout) => void;
}

/** A parsed import file: the style plus the auto-use loadout it carried, if any. */
interface PendingStyleImport {
  style: StoredStyle;
  autoUse?: ExportedAutoUseLoadout;
}

export const StyleManager: React.FC<StyleManagerProps> = ({
  currentStyle,
  storedStyles,
  stances,
  onUpdateCurrentStyle,
  onChangeStyle,
  onAddNewStyle,
  onDeleteStoredStyle,
  onReorderStyle,
  nameFontSize = '300%',
  inlineName = false,
  onEnterKey,
  knownTechniqueNames,
  stanceLimit,
  techniqueSlotLimit,
  autoUseLoadout,
  autoUseSlotLimit,
  onImportAutoUseLoadout,
}) => {
  const playSfx = usePlaySfx();
  const p = useTheme().palette.pillar;

  const [editName, setEditName] = useState(false);
  const [currentName, setCurrentName] = useState('');
  const [deletePrompt, setDeletePrompt] = useState<StoredStyle | undefined>(undefined);
  const [pendingImport, setPendingImport] = useState<PendingStyleImport | undefined>(undefined);
  // Mirrors the crafting import dialog: lets the player skip auto-use items
  // when their save is missing a mod or item the loadout depends on. Reset
  // whenever the pending import goes away so the next import starts clean.
  const [autoUseOptOut, setAutoUseOptOut] = useState(false);
  const totalStyles = storedStyles?.length ?? 0;

  const displayStyleName =
    !currentStyle || currentStyle.autoName
      ? generateStyleName({
          name: '',
          id: '',
          autoName: true,
          stances: stances,
        })
      : t(currentStyle.name);
  const editableStyleName =
    currentStyle?.autoName || !currentStyle ? displayStyleName : currentStyle.name;

  const updateName = () => {
    setEditName(false);

    if (currentName !== editableStyleName) {
      playSfx('Select');

      const newStyle: StoredStyle = {
        ...(currentStyle ?? {
          name: '',
          id: uuid(),
          autoName: false,
          stances: stances,
        }),
      };

      if (currentName) {
        newStyle.name = currentName;
        newStyle.autoName = false;
      } else {
        newStyle.autoName = true;
      }

      onUpdateCurrentStyle(newStyle);
    }
  };

  const compactStances = (stancesToCompact: StoredStance[]): StoredStance[] => {
    return stancesToCompact.map((stance) => ({
      ...stance,
      techniques: stance.techniques.filter((tech) => tech !== ''),
    }));
  };

  const handleExport = () => {
    playSfx('ChangeTab');

    const style: StoredStyle = {
      ...(currentStyle ?? {
        name: '',
        id: uuid(),
        autoName: true,
        stances: stances,
      }),
    };

    if (!style.name || style.autoName) {
      style.name = generateStyleName(style);
    }

    const exportStyle = {
      ...style,
      id: undefined,
      // The auto-use loadout travels inline instead of by id: the importing save
      // has its own loadout ids, so a raw id would dangle or, worse, point at an
      // unrelated loadout.
      autoUseLoadoutId: undefined,
      stances: compactStances(style.stances),
      autoUseLoadout: autoUseLoadoutForExport(autoUseLoadout),
    };

    window.myFS?.writeFile(`${style.name.replaceAll(' ', '_')}.json`, JSON.stringify(exportStyle));
  };

  const handleImport = async () => {
    playSfx('ChangeTab');

    const styleJson = await window.myFS?.openFile();
    if (styleJson) {
      try {
        const parsed = JSON.parse(styleJson) as StoredStyle & {
          autoUseLoadout?: unknown;
        };

        if (parsed.name && parsed.stances) {
          const { autoUseLoadout: rawAutoUseLoadout, ...styleFields } = parsed;

          setPendingImport({
            style: { ...styleFields, id: uuid(), autoUseLoadoutId: undefined },
            autoUse: parseExportedAutoUseLoadout(rawAutoUseLoadout),
          });
        }
      } catch {
        // Ignore malformed files; the user can retry.
      }
    }
  };

  const confirmImport = (pending: PendingStyleImport, autoUseSlots: AutoUseItem[]) => {
    playSfx('Select');
    onAddNewStyle(pending.style);

    // Order matters: the style is added first so it becomes the current style,
    // and the auto-use loadout that follows binds itself to it. When the player
    // opted out of auto-use we still commit the style but skip the loadout
    // dispatch entirely - the requirements are waived, not partially applied.
    if (pending.autoUse && !autoUseOptOut && autoUseSlots.length > 0) {
      onImportAutoUseLoadout?.(autoUseLoadoutFromImport(pending.autoUse, autoUseSlots));
    }

    setPendingImport(undefined);
    setAutoUseOptOut(false);
  };

  // Collect every unique, non-empty technique name referenced by the stances
  // in the pending import. Used by the confirmation dialog to show what the
  // player needs to know before confirming.
  const collectReferencedTechniques = (style: StoredStyle): string[] => {
    const set = new Set<string>();
    for (const stance of style.stances) {
      for (const t of stance.techniques) {
        if (t) set.add(t);
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  };

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignSelf: 'center',
          width: '100%',
          minWidth: 0,
        }}
      >
        {!inlineName && (
          <Typography
            style={{
              opacity: !currentStyle || currentStyle.autoName ? 0.5 : undefined,
              fontSize: nameFontSize,
            }}
            sx={{
              width: '100%',
              minWidth: 0,
              lineHeight: 1.15,
              textAlign: 'center',
              overflowWrap: 'anywhere',
            }}
          >
            {displayStyleName}
          </Typography>
        )}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            flexWrap: 'wrap',
            minWidth: 0,
          }}
        >
          <Box
            sx={{
              display: 'flex',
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
                    {t('Set custom name')}
                  </Typography>
                </GameTooltipBox>
              )}
            >
              <IconButton
                onClick={() => {
                  setEditName(true);
                  setCurrentName(editableStyleName);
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
                    {t('Clear custom name')}
                  </Typography>
                </GameTooltipBox>
              )}
            >
              <IconButton
                disabled={!currentStyle || currentStyle.autoName}
                onClick={() => {
                  const newStyle: StoredStyle = {
                    ...(currentStyle ?? {
                      name: '',
                      id: uuid(),
                      autoName: false,
                      stances: stances,
                    }),
                  };
                  newStyle.autoName = true;
                  onUpdateCurrentStyle(newStyle);
                  playSfx('ChangeTab');
                }}
                onMouseEnter={() => playSfx('Hover')}
              >
                <DeleteOutlined sx={{ width: '16px', height: '16px' }} />
              </IconButton>
            </GameTooltip>

            <Box
              sx={{
                display: 'flex',
              }}
            >
              <PopoverButton
                disabled={!storedStyles?.length}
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
                          {t('Change Style')}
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
                  {storedStyles?.map((e, i) => (
                    <Box
                      key={e.id}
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
                          onChangeStyle(e.id);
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
                            opacity: e.id === currentStyle?.id ? 1 : 0,
                          }}
                        />
                        <Typography sx={{ pointerEvents: 'none', alignSelf: 'center' }}>
                          {e.autoName ? generateStyleName(e) : t(e.name)}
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
                          disabled={!onReorderStyle || i === 0}
                          onClick={() => {
                            onReorderStyle?.(e.id, 'up');
                            playSfx('ChangeTab');
                          }}
                          onMouseEnter={() => playSfx('Hover')}
                        >
                          <KeyboardArrowUp sx={{ width: '16px', height: '16px' }} />
                        </IconButton>
                        <IconButton
                          size="small"
                          disabled={!onReorderStyle || i === totalStyles - 1}
                          onClick={() => {
                            onReorderStyle?.(e.id, 'down');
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
                              {t('Delete style')}
                            </Typography>
                          </GameTooltipBox>
                        )}
                      >
                        <IconButton
                          disabled={currentStyle?.id === e.id}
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
            </Box>
          </Box>
          <Typography
            sx={{
              alignSelf: 'center',
              fontSize: '90%',
              opacity: 0.5,
              mx: 2,
            }}
          >
            {inlineName
              ? displayStyleName
              : currentStyle && !currentStyle.autoName
                ? t('Custom Named Style')
                : t('Auto Named Style')}
          </Typography>
          <Box
            sx={{
              display: 'flex',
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
                    {t('Create new Style')}
                  </Typography>
                </GameTooltipBox>
              )}
            >
              <IconButton
                onClick={() => {
                  onAddNewStyle({
                    name: '',
                    id: uuid(),
                    autoName: true,
                    stances: [],
                  });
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
                    {t('Duplicate Style')}
                  </Typography>
                </GameTooltipBox>
              )}
            >
              <IconButton
                onClick={() => {
                  const style: StoredStyle = {
                    ...(currentStyle ?? {
                      name: '',
                      id: uuid(),
                      autoName: true,
                      stances: stances,
                    }),
                    id: uuid(),
                  };
                  onAddNewStyle(style);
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
                    {t('Export style')}
                  </Typography>
                </GameTooltipBox>
              )}
            >
              <IconButton onClick={handleExport} onMouseEnter={() => playSfx('Hover')}>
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
                    {t('Import Style')}
                  </Typography>
                </GameTooltipBox>
              )}
            >
              <IconButton onClick={handleImport} onMouseEnter={() => playSfx('Hover')}>
                <FileDownloadOutlined sx={{ width: '16px', height: '16px' }} />
              </IconButton>
            </GameTooltip>
          </Box>
        </Box>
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
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                updateName();
                onEnterKey?.();
              }
            }}
            sx={{ minWidth: '30vw' }}
          />
        </Dialog>
      )}

      {deletePrompt !== undefined && (
        <GameDialog
          id="style-manager-delete"
          width="sm"
          showBackdrop
          onClose={() => setDeletePrompt(undefined)}
          height="30vh"
          title={t('Delete Style')}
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
              {t("Are you sure you wish to delete the style ' {conditional_value}'?", {
                conditional_value: deletePrompt.autoName
                  ? generateStyleName(deletePrompt)
                  : t(deletePrompt.name),
              })}
            </Typography>
            <GameButton
              onClick={() => {
                onDeleteStoredStyle(deletePrompt.id);
                setDeletePrompt(undefined);
                playSfx('Cancel');
              }}
            >
              {t('Delete Style')}
            </GameButton>
          </Box>
        </GameDialog>
      )}

      {pendingImport !== undefined &&
        (() => {
          const { style, autoUse } = pendingImport;
          const requiredStances = style.stances.length;
          // Importing a style replaces the player's current stances, so the
          // check is against the player's max stance slots rather than the
          // free slots. Comparing against the free count would block imports
          // whenever the player already has any stances defined.
          const maxStances = stanceLimit ? stanceLimit.max : requiredStances;
          const stancesAvailable = stanceLimit ? maxStances >= requiredStances : true;

          const referencedTechniques = collectReferencedTechniques(style);
          const knownSet = new Set(knownTechniqueNames ?? []);
          const techniqueRows = referencedTechniques.map((name) => ({
            name,
            known: knownSet.has(name),
          }));
          const allTechniquesKnown = techniqueRows.every((r) => r.known);
          const stanceTechniqueRows =
            techniqueSlotLimit !== undefined
              ? style.stances.map((stance, index) => {
                  const requiredSlots = stance.techniques.filter(Boolean).length;
                  return {
                    name: stance.name || t('Stance {number}', { number: index + 1 }),
                    requiredSlots,
                    fits: requiredSlots <= techniqueSlotLimit,
                  };
                })
              : [];
          const allStancesFitTechniqueSlots = stanceTechniqueRows.every((row) => row.fits);

          const autoUsePlan = autoUse
            ? planAutoUseImport(
                autoUse,
                (name) => itemMap[name] !== undefined,
                autoUseSlotLimit ?? 0,
              )
            : undefined;
          const autoUseValidation = autoUsePlan ? validateAutoUseImport(autoUsePlan) : undefined;
          // Strict by default: any unresolved item or missing slot blocks the
          // import until the player opts out via the checkbox.
          const autoUseOk =
            !autoUsePlan ||
            autoUseOptOut ||
            (autoUseValidation?.strict && autoUseValidation?.canApply);

          const canConfirm =
            stancesAvailable && allStancesFitTechniqueSlots && allTechniquesKnown && autoUseOk;

          return (
            <GameDialog
              id="style-manager-import-confirm"
              width="md"
              showBackdrop
              onClose={() => {
                setPendingImport(undefined);
                setAutoUseOptOut(false);
              }}
              height="70vh"
              title={t('Import Style')}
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
                  {t('This style requires the following stances and techniques')}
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
                  {stanceLimit && (
                    <Panel title={t('Stances')} delay={0.05}>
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
                          <DiamondBullet color={stancesAvailable ? p.jade : p.crimson} />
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
                            {t('Stance slots')}
                          </Typography>
                          <DottedLeader />
                          <Typography
                            style={{
                              color: stancesAvailable ? p.jade : p.crimson,
                              textShadow: glow(stancesAvailable ? p.jade : p.crimson, p.glowAlpha),
                            }}
                            sx={{
                              fontSize: '105%',
                              fontWeight: 700,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {maxStances} / {requiredStances}
                          </Typography>
                          {stancesAvailable ? (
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
                  )}

                  {techniqueSlotLimit !== undefined && stanceTechniqueRows.length > 0 && (
                    <Panel title={t('Technique slots per stance')} delay={0.09}>
                      <Box
                        sx={{
                          mt: 0.5,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 0.6,
                        }}
                      >
                        {stanceTechniqueRows.map((row, index) => (
                          <Box
                            key={`${index}-${row.name}`}
                            sx={{
                              display: 'flex',
                              alignItems: 'baseline',
                              gap: 1,
                            }}
                          >
                            <DiamondBullet color={row.fits ? p.jade : p.crimson} />
                            <Typography
                              style={{ color: p.parchment }}
                              sx={{ fontSize: '95%', opacity: 0.85, whiteSpace: 'nowrap' }}
                            >
                              {row.name}
                            </Typography>
                            <DottedLeader />
                            <Typography
                              style={{
                                color: row.fits ? p.jade : p.crimson,
                                textShadow: glow(row.fits ? p.jade : p.crimson, p.glowAlpha),
                              }}
                              sx={{ fontSize: '105%', fontWeight: 700, whiteSpace: 'nowrap' }}
                            >
                              {row.requiredSlots} / {techniqueSlotLimit}
                            </Typography>
                            {row.fits ? (
                              <CheckCircleOutlined
                                sx={{ fontSize: '1.05rem', alignSelf: 'center' }}
                                style={{
                                  color: p.jade,
                                  filter: `drop-shadow(${glow(p.jade, p.glowAlpha)})`,
                                }}
                              />
                            ) : (
                              <CancelOutlined
                                sx={{ fontSize: '1.05rem', alignSelf: 'center' }}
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

                  {techniqueRows.length > 0 && (
                    <Panel title={t('Techniques', {}, 'techniques')} delay={0.17}>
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
                      delay={0.25}
                      optOut={autoUseOptOut}
                      onToggleOptOut={setAutoUseOptOut}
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
                    setAutoUseOptOut(false);
                    playSfx('Select');
                  }}
                >
                  {t('Cancel')}
                </GameButton>
                <GameButton
                  disabled={!canConfirm}
                  onClick={() => {
                    confirmImport(pendingImport, autoUsePlan?.kept ?? []);
                  }}
                >
                  {t('Confirm')}
                </GameButton>
              </Box>
            </GameDialog>
          );
        })()}
    </>
  );
};
