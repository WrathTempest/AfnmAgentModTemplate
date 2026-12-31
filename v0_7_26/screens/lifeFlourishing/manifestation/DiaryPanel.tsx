import React, { useCallback } from 'react';
import { Box, IconButton, Typography } from '@mui/material';
import { FileDownload } from '@mui/icons-material';
import type { ManifestationLogEntry, ManifestationAspect } from '../../../types/breakthrough';
import { ASPECT_COLOUR } from '../../../data/life/manifestationAspects';
import { t, tr } from '../../../util/translation';
import TutorialWrapper from '../../../components/tutorial/TutorialWrapper';
import { lifeManifestDiary } from '../../../data/tutorial/tutorialIds';
import { GameTooltip } from '../../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../../components/tooltip/TooltipLine';
import { usePlaySfx } from '../../../components/audio/usePlaySfx';
import { buildDiaryExportFilename, buildDiaryExportText } from './diaryExport';

const aspectToName: Record<ManifestationAspect, ReturnType<typeof tr>> = {
  creativity: tr('Creativity'),
  empathy: tr('Empathy'),
  agency: tr('Agency'),
};

interface DiaryPanelProps {
  log: ManifestationLogEntry[];
  manifestationName: string;
}

const formatDate = (entry: ManifestationLogEntry): string =>
  `Year ${entry.year} · Month ${entry.month}`;

export const DiaryPanel: React.FC<DiaryPanelProps> = ({ log, manifestationName }) => {
  const playSfx = usePlaySfx();
  const newest = [...log].reverse();

  // The export button is disabled when the diary has nothing to write, so we
  // don't prompt the player to save an empty file.
  const canExport = log.length > 0;

  const handleExport = useCallback(() => {
    if (!canExport) return;
    const body = buildDiaryExportText(log, manifestationName);
    if (body.length === 0) return;
    const filename = buildDiaryExportFilename(manifestationName);
    window.myFS?.writeFile(filename, body);
  }, [canExport, log, manifestationName]);

  return (
    <TutorialWrapper elementId={lifeManifestDiary}>
      <Box
        sx={{
          position: 'absolute',
          right: 24,
          top: 100,
          bottom: 90,
          width: 480,
          display: 'flex',
          flexDirection: 'column',
          background:
            'linear-gradient(180deg, rgba(28, 22, 14, 0.92) 0%, rgba(14, 10, 6, 0.94) 100%)',
          border: '1px solid rgba(220, 180, 100, 0.45)',
          borderRadius: '8px',
          boxShadow:
            '0 0 24px rgba(0, 0, 0, 0.55), inset 0 0 14px rgba(0, 0, 0, 0.45), 0 0 18px rgba(220, 180, 100, 0.18)',
          zIndex: 5,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            py: 1.2,
            borderBottom: '1px solid rgba(220, 180, 100, 0.35)',
            background:
              'linear-gradient(180deg, rgba(220, 180, 100, 0.12) 0%, rgba(0, 0, 0, 0) 100%)',
          }}
        >
          <Typography
            sx={{
              fontFamily: 'fancyFont',
              fontSize: '135%',
              color: '#f3e3b8',
              letterSpacing: '3px',
              textShadow: '0 0 8px rgba(220, 180, 100, 0.4)',
            }}
          >
            {t('Diary')}
          </Typography>
          <Box
            sx={{
              position: 'absolute',
              right: 8,
              top: '50%',
              transform: 'translateY(-50%)',
            }}
          >
            <GameTooltip
              disabled={!canExport}
              provider={() => (
                <GameTooltipBox>
                  <TooltipLine>{t('Export Diary')}</TooltipLine>
                </GameTooltipBox>
              )}
            >
              <IconButton
                disabled={!canExport}
                onClick={() => {
                  playSfx('ChangeTab');
                  handleExport();
                }}
              >
                <FileDownload sx={{ fontSize: 18 }} />
              </IconButton>
            </GameTooltip>
          </Box>
        </Box>

        <Box
          sx={{
            flex: 1,
            overflowY: 'auto',
            px: 2,
            py: 1.5,
            display: 'flex',
            flexDirection: 'column',
            gap: 1.5,
            maskImage:
              'linear-gradient(180deg, transparent 0%, black 4%, black 96%, transparent 100%)',
          }}
        >
          <Box sx={{
            pt: 1
          }} />
          {newest.length === 0 ? (
            <Typography
              sx={{
                textAlign: 'center',
                opacity: 0.65,
                fontStyle: 'italic',
                fontSize: '105%',
                mt: 4,
                color: '#f3e3b8',
                textShadow: '0 0 6px rgba(220, 180, 100, 0.4)',
              }}
            >
              {t('{name} is taking their first breath.', {
                name: manifestationName,
              })}
            </Typography>
          ) : (
            newest.map((entry, idx) => {
              const aspectColour = entry.aspect ? ASPECT_COLOUR[entry.aspect] : undefined;
              return (
                <Box
                  key={`${entry.year}-${entry.month}-${entry.day}-${idx}`}
                  sx={{
                    paddingBottom: 1.2,
                  }}
                  style={{
                    borderBottom:
                      idx === newest.length - 1 ? 'none' : '1px solid rgba(220, 180, 100, 0.18)',
                  }}
                >
                  <Typography
                    sx={{
                      fontFamily: 'fancyFont',
                      fontSize: '90%',
                      color: '#c9a86a',
                      letterSpacing: '1px',
                      opacity: 0.8,
                    }}
                  >
                    {formatDate(entry)}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: '100%',
                      color: '#f6ecd0',
                      lineHeight: 1.45,
                      mt: 0.3,
                    }}
                  >
                    {t(entry.text)}
                  </Typography>
                  {entry.aspect && entry.delta !== undefined && entry.delta > 0 && (
                    <Box
                      sx={{
                        fontSize: '110%',
                      }}
                      style={{
                        color: aspectColour,
                        textShadow: `0 0 6px ${aspectColour}`,
                      }}
                    >
                      {t(aspectToName[entry.aspect])} +{entry.delta}
                    </Box>
                  )}
                </Box>
              );
            })
          )}
        </Box>
      </Box>
    </TutorialWrapper>
  );
};
