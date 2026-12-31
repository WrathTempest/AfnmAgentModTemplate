import React, { useState } from 'react';
import { Box, Typography, IconButton } from '@mui/material';
import { AddOutlined, Autorenew, DeleteOutlined, Done } from '@mui/icons-material';
import { PopoverButton } from '../../components/mui/PopoverButton';
import { GameDialog } from '../../components/game/GameDialog';
import { GameButton } from '../../components/mui/GameButton';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { lifeformMap } from '../../data/life/forms/forms';
import { StoredFigment } from '../../types/breakthrough';
import { t } from '../../util/translation';

interface FigmentManagementBarProps {
  current: StoredFigment | null;
  figments: StoredFigment[];
  onCreate: () => void;
  onSwitch: (figmentId: string) => void;
  onDelete: () => void;
}

export const FigmentManagementBar: React.FC<FigmentManagementBarProps> = ({
  current,
  figments,
  onCreate,
  onSwitch,
  onDelete,
}) => {
  const playSfx = usePlaySfx();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const displayName =
    current?.customName ??
    current?.autoName ??
    (current?.primarySpecies ? lifeformMap[current.primarySpecies]?.role : undefined) ??
    t('this figment');

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1.5,
        flexWrap: 'wrap',
      }}
    >
      <GameButton
        onClick={() => {
          playSfx('ChangeTab');
          onCreate();
        }}
        onMouseEnter={() => playSfx('Hover')}
      >
        <AddOutlined sx={{ mr: 1 }} />
        <Typography>{t('New Figment')}</Typography>
      </GameButton>

      <PopoverButton
        disabled={figments.length <= 1}
        onMouseEnter={() => playSfx('Hover')}
        buttonContent={
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <Autorenew />
            <Typography>{t('Switch')}</Typography>
          </Box>
        }
        buttonStyle="button"
        size="medium"
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: '5px',
            minWidth: 220,
          }}
        >
          {figments.map((figment, i) => {
            const fPrimary = figment.primarySpecies ? lifeformMap[figment.primarySpecies] : null;
            const figName =
              figment.customName ?? figment.autoName ?? fPrimary?.role ?? t('New Figment');
            const isCurrent = figment.id === current?.id;
            return (
              <Box
                role="button"
                tabIndex={0}
                key={i}
                onClick={() => {
                  if (!isCurrent) {
                    onSwitch(figment.id);
                    playSfx('ChangeTab');
                  }
                }}
                onMouseEnter={() => playSfx('Hover')}
                style={{
                  cursor: isCurrent ? 'default' : 'pointer',
                }}
                data-afnm-figmentmanagementbar-style-10-0={isCurrent ? 'true' : 'false'}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  p: 1,
                  background: 'rgba(0,0,0,0.15)',

                  '&:where([data-afnm-figmentmanagementbar-style-10-0="false"]):hover': {
                    background: 'rgba(0,0,0,0.3)',
                  },
                }}
              >
                <Done
                  sx={{ mr: 1 }}
                  style={{
                    opacity: isCurrent ? 1 : 0,
                  }}
                />
                <Typography>{figName}</Typography>
              </Box>
            );
          })}
        </Box>
      </PopoverButton>

      <GameTooltip
        disabled={!current}
        provider={() => (
          <GameTooltipBox>
            <Typography
              sx={{
                fontSize: '120%',
              }}
            >
              {t('Delete current figment')}
            </Typography>
          </GameTooltipBox>
        )}
      >
        <Box>
          <IconButton
            disabled={!current}
            onClick={() => {
              playSfx('Cancel');
              setConfirmDelete(true);
            }}
            onMouseEnter={() => playSfx('Hover')}
            sx={{ p: 1.5 }}
          >
            <DeleteOutlined />
          </IconButton>
        </Box>
      </GameTooltip>

      {confirmDelete && (
        <GameDialog
          id="figment-delete-confirm"
          width="sm"
          showBackdrop
          onClose={() => setConfirmDelete(false)}
          height="30vh"
          title={t('Delete Figment')}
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
              {t("Are you sure you wish to delete '{displayName}'?", {
                displayName,
              })}
            </Typography>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                gap: 2,
              }}
            >
              <GameButton
                onClick={() => {
                  onDelete();
                  setConfirmDelete(false);
                  playSfx('Cancel');
                }}
              >
                {t('Delete')}
              </GameButton>
              <GameButton
                onClick={() => {
                  setConfirmDelete(false);
                  playSfx('Select');
                }}
              >
                {t('Cancel')}
              </GameButton>
            </Box>
          </Box>
        </GameDialog>
      )}
    </Box>
  );
};
