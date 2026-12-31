import React, { useState } from 'react';
import { Box, Typography, IconButton, Dialog, TextField } from '@mui/material';
import { useTheme } from '@mui/material';
import { EditOutlined } from '@mui/icons-material';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { t } from '../../util/translation';

interface FigmentNameEditorProps {
  displayName: string;
  isAutoName: boolean;
  isEvoked: boolean;
  onRename: (newName: string) => void;
}

export const FigmentNameEditor: React.FC<FigmentNameEditorProps> = ({
  displayName,
  isAutoName,
  isEvoked,
  onRename,
}) => {
  const theme = useTheme();
  const playSfx = usePlaySfx();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');

  const submit = () => {
    setEditing(false);
    if (draft !== displayName) {
      playSfx('Select');
      onRename(draft);
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 0.75,
        }}
      >
        <Typography
          sx={{
            fontFamily: 'fancyFont',
            fontSize: '180%',
          }}
          style={{
            color: isEvoked ? 'gold' : theme.palette.text.primary,
            textShadow: isEvoked
              ? '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000, 0 0 14px rgba(255, 215, 0, 0.6)'
              : '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000, 0 0 10px rgba(0, 0, 0, 0.85)',
            opacity: isAutoName ? 0.85 : 1,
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
                {t('Edit figment name')}
              </Typography>
            </GameTooltipBox>
          )}
        >
          <IconButton
            size="small"
            onClick={() => {
              setEditing(true);
              setDraft(displayName);
              playSfx('ChangeTab');
            }}
            onMouseEnter={() => playSfx('Hover')}
            sx={{ p: 0.5 }}
          >
            <EditOutlined sx={{ width: 18, height: 18 }} />
          </IconButton>
        </GameTooltip>
      </Box>
      {isAutoName && (
        <Typography
          sx={{
            fontSize: '11px',
            opacity: 0.6,
          }}
        >
          {t('Auto name')}
        </Typography>
      )}

      {editing && (
        <Dialog open onClose={submit}>
          <TextField
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submit();
            }}
            sx={{ minWidth: '30vw' }}
          />
        </Dialog>
      )}
    </Box>
  );
};
