import React, { useMemo, useState } from 'react';
import { Box, IconButton, Typography, useTheme } from '@mui/material';
import {
  CheckCircleOutlined,
  CancelOutlined,
  FileDownloadOutlined,
  FileUploadOutlined,
} from '@mui/icons-material';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { StoredFigment } from '../../types/breakthrough';
import { StoredStance } from '../../types/entity';
import { lifeformMap } from '../../data/life/forms/forms';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { GameButton } from '../../components/mui/GameButton';
import { GameDialog } from '../../components/game/GameDialog';
import { Panel, DiamondBullet, DottedLeader } from '../pillarGrid/pillarDialogStyle';
import { glow } from '../pillarGrid/pillarDialogTheme';
import uuid from 'v4-uuid';
import { t } from '../../util/translation';
import { computeFigmentImportRequirements } from './figmentImportRequirements';

interface FigmentExportImportProps {
  /** The currently selected figment to export. Disabled when null. */
  current: StoredFigment | null;
  /** Called once the player confirms the requirements dialog. The id has
   *  already been reassigned; the parent dispatches addImportedFigment. */
  onImported: (figment: StoredFigment) => void;
}

/** Build the file name used when exporting a figment. Falls back to
 *  primary species, then to a generic "Figment" so the player always gets a
 *  sane filename even for empty/speciesless figments. */
const buildExportName = (figment: StoredFigment): string => {
  const raw =
    figment.customName ??
    figment.autoName ??
    (figment.primarySpecies ? lifeformMap[figment.primarySpecies]?.species : undefined);
  const base = raw && raw.length > 0 ? raw : 'Figment';
  return base.replaceAll(' ', '_');
};

/** Strip empty-string techniques from each stance so the exported file is
 *  not bloated with placeholder slots. Matches the approach used by
 *  StyleManager for stance exports. */
const compactStances = (stances: StoredStance[]): StoredStance[] =>
  stances.map((stance) => ({
    ...stance,
    techniques: stance.techniques.filter((tech) => tech !== ''),
  }));

export const FigmentExportImport: React.FC<FigmentExportImportProps> = ({
  current,
  onImported,
}) => {
  const playSfx = usePlaySfx();
  const p = useTheme().palette.pillar;
  const unlockedSpecies = useSelector(
    (state: RootState) => state.breakthrough.lifeFlourishing?.unlockedSpecies ?? [],
  );
  const essenceTiersUnlocked = useSelector(
    (state: RootState) => state.breakthrough.lifeFlourishing?.essenceTiersUnlocked ?? {},
  );

  const [pendingImport, setPendingImport] = useState<StoredFigment | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const handleExport = () => {
    if (!current) return;
    playSfx('ChangeTab');
    const exportFigment = {
      ...current,
      id: undefined,
      stances: compactStances(current.stances),
    };
    const filename = `${buildExportName(current)}.json`;
    window.myFS?.writeFile(filename, JSON.stringify(exportFigment));
  };

  const handleImport = async () => {
    playSfx('ChangeTab');
    const json = await window.myFS?.openFile();
    if (!json) return;
    try {
      const parsed = JSON.parse(json) as StoredFigment;
      if (!parsed || !Array.isArray(parsed.stances)) {
        setImportError(t('Invalid figment data in file'));
        return;
      }
      // Reassign the id here so duplicates are impossible and the export/import
      // round trip doesn't fight the player's existing roster. The reducer
      // also re-assigns, but doing it in one place keeps the dialog payload
      // consistent.
      parsed.id = uuid();
      // Trim optional fields back to the shape StoredFigment actually uses so
      // older files or hand-edited ones don't smuggle in garbage.
      const cleaned: StoredFigment = {
        id: parsed.id,
        primarySpecies: parsed.primarySpecies,
        secondarySpecies: parsed.secondarySpecies,
        customName: parsed.customName,
        autoName: parsed.autoName,
        stances: parsed.stances,
        currentStyle: parsed.currentStyle,
        storedStyles: parsed.storedStyles,
        assignedTiers: parsed.assignedTiers,
        customImages: parsed.customImages,
      };
      setPendingImport(cleaned);
    } catch {
      setImportError(t('Failed to read figment from file'));
    }
  };

  // Build the requirements for the pending import. Memoised so we only
  // recompute when the dialog's contents actually change.
  const requirements = useMemo(() => {
    if (!pendingImport) return null;
    return computeFigmentImportRequirements(pendingImport, unlockedSpecies, essenceTiersUnlocked);
  }, [pendingImport, unlockedSpecies, essenceTiersUnlocked]);

  const canConfirm =
    !!pendingImport &&
    !!requirements &&
    requirements.lifeformRows.every((row) => row.unlocked) &&
    requirements.tierRows.every((row) => row.unlocked) &&
    requirements.techniqueRows.every((row) => row.known);

  const confirmImport = () => {
    if (!pendingImport || !canConfirm) return;
    playSfx('Select');
    onImported(pendingImport);
    setPendingImport(null);
  };

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
        }}
      >
        <GameTooltip
          disabled={!current}
          provider={() => (
            <GameTooltipBox>
              <Typography
                sx={{
                  fontSize: '120%',
                }}
              >
                {t('Export figment to file')}
              </Typography>
            </GameTooltipBox>
          )}
        >
          <Box>
            <IconButton
              size="small"
              disabled={!current}
              onClick={handleExport}
              onMouseEnter={() => playSfx('Hover')}
              sx={{ p: 0.4 }}
            >
              <FileUploadOutlined sx={{ fontSize: 18 }} />
            </IconButton>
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
                {t('Import figment from file')}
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
            sx={{ p: 0.4 }}
          >
            <FileDownloadOutlined sx={{ fontSize: 18 }} />
          </IconButton>
        </GameTooltip>
      </Box>

      {importError !== null && (
        <GameDialog
          id="figment-import-failed"
          width="sm"
          showBackdrop
          onClose={() => setImportError(null)}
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
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              <GameButton onClick={() => setImportError(null)}>{t('Close')}</GameButton>
            </Box>
          </Box>
        </GameDialog>
      )}

      {pendingImport && requirements && (
        <GameDialog
          id="figment-import-confirm"
          width="md"
          showBackdrop
          onClose={() => setPendingImport(null)}
          height="70vh"
          title={t('Import Figment')}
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
              {t('This figment requires the following lifeforms, essence tiers, and techniques')}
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
              {/* Lifeforms */}
              {requirements.lifeformRows.length > 0 && (
                <Panel title={t('Lifeforms')} delay={0.05}>
                  <Box
                    sx={{
                      mt: 0.5,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 0.6,
                    }}
                  >
                    {requirements.lifeformRows.map((row) => (
                      <Box
                        key={row.label}
                        sx={{
                          display: 'flex',
                          alignItems: 'baseline',
                          gap: 1,
                        }}
                      >
                        <DiamondBullet color={row.unlocked ? p.jade : p.crimson} />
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
                          {row.label}
                        </Typography>
                        <DottedLeader />
                        <Typography
                          style={{
                            color: row.unlocked ? p.jade : p.crimson,
                            textShadow: glow(row.unlocked ? p.jade : p.crimson, p.glowAlpha),
                          }}
                          sx={{
                            fontSize: '105%',
                            fontWeight: 700,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {row.unlocked ? t('Unlocked') : t('Locked')}
                        </Typography>
                        {row.unlocked ? (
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

              {/* Essence tiers */}
              {requirements.tierRows.length > 0 && (
                <Panel title={t('Essence Tiers')} delay={0.1}>
                  <Box
                    sx={{
                      mt: 0.5,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 0.6,
                    }}
                  >
                    {requirements.tierRows.map((row) => (
                      <Box
                        key={row.essence}
                        sx={{
                          display: 'flex',
                          alignItems: 'baseline',
                          gap: 1,
                        }}
                      >
                        <DiamondBullet color={row.unlocked ? p.jade : p.crimson} />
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
                          {`${row.essence} Tier ${row.tier}`}
                        </Typography>
                        <DottedLeader />
                        <Typography
                          style={{
                            color: row.unlocked ? p.jade : p.crimson,
                            textShadow: glow(row.unlocked ? p.jade : p.crimson, p.glowAlpha),
                          }}
                          sx={{
                            fontSize: '105%',
                            fontWeight: 700,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {row.unlocked ? t('Unlocked') : t('Locked')}
                        </Typography>
                        {row.unlocked ? (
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

              {/* Techniques */}
              {requirements.techniqueRows.length > 0 && (
                <Panel title={t('Techniques', {}, 'techniques')} delay={0.15}>
                  <Box
                    sx={{
                      mt: 0.5,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 0.6,
                    }}
                  >
                    {requirements.techniqueRows.map((row) => (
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
                setPendingImport(null);
                playSfx('Select');
              }}
            >
              {t('Cancel')}
            </GameButton>
            <GameButton disabled={!canConfirm} onClick={confirmImport}>
              {t('Confirm')}
            </GameButton>
          </Box>
        </GameDialog>
      )}
    </>
  );
};
