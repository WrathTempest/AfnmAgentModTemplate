import { Box, TextField } from '@mui/material';
import { useState } from 'react';
import { GameDialog } from '../game/GameDialog';
import { GameButton } from '../mui/GameButton';
import { t } from '../../util/translation';

interface ControllerTextEntryProps {
  label: string;
  value: string;
  maxLength: number;
  multiline?: boolean;
  password?: boolean;
  numeric?: boolean;
  onSubmit: (value: string) => void;
  onClose: () => void;
}

export function ControllerTextEntry({
  label,
  value,
  maxLength,
  multiline,
  password,
  numeric,
  onSubmit,
  onClose,
}: ControllerTextEntryProps) {
  const [text, setText] = useState(value);
  const [upper, setUpper] = useState(true);
  const letters = upper ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' : 'abcdefghijklmnopqrstuvwxyz';
  const keys = numeric ? '0123456789.-' : `${letters}0123456789-_'.,!?@:/+()`;
  return (
    <GameDialog
      id="controller-text-entry"
      title={label || t('Enter text')}
      width="md"
      height="min(82vh, 640px)"
      onClose={onClose}
      dialogZIndex={2147483647}
      portalContainer={document.querySelector<HTMLDialogElement>('dialog[open]') ?? undefined}
    >
      <Box
        data-controller-text-entry
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          p: 2,
          minHeight: 0,
          overflow: 'auto',
        }}
      >
        <TextField
          label={label || t('Text')}
          value={text}
          multiline={multiline}
          type={password ? 'password' : 'text'}
          onChange={(event) => setText(event.target.value.slice(0, maxLength))}
          fullWidth
        />
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(10,minmax(0,1fr))', gap: 1 }}>
          {[...keys].map((key) => (
            <GameButton
              key={key}
              data-controller-default={
                key === (numeric ? '0' : upper ? 'A' : 'a') ? 'true' : undefined
              }
              onClick={() => setText((previous) => (previous + key).slice(0, maxLength))}
            >
              {key}
            </GameButton>
          ))}
        </Box>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {!numeric && (
            <GameButton onClick={() => setUpper((previous) => !previous)}>{t('Shift')}</GameButton>
          )}
          {!numeric && (
            <GameButton onClick={() => setText((previous) => (previous + ' ').slice(0, maxLength))}>
              {t('Space')}
            </GameButton>
          )}
          {multiline && (
            <GameButton
              onClick={() => setText((previous) => (previous + '\n').slice(0, maxLength))}
            >
              {t('New line')}
            </GameButton>
          )}
          <GameButton onClick={() => setText((previous) => [...previous].slice(0, -1).join(''))}>
            {t('Backspace')}
          </GameButton>
          <GameButton onClick={() => setText('')}>{t('Clear')}</GameButton>
          <GameButton onClick={onClose}>{t('Cancel')}</GameButton>
          <GameButton onClick={() => onSubmit(text)}>{t('Done')}</GameButton>
        </Box>
      </Box>
    </GameDialog>
  );
}
