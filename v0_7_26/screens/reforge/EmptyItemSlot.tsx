import { cssVariableStyle } from '../../util/inlineStyles';
import { Typography } from '@mui/material';
import { GameButton } from '../../components/mui/GameButton';
import { t } from '../../util/translation';
import type { SoundEffectName } from '../../types/audio';

export interface EmptyItemSlotProps {
  onSelect: () => void;
  playSfx: (sfx: SoundEffectName) => void;
  shadowColor: string;
}

export const EmptyItemSlot: React.FC<EmptyItemSlotProps> = ({ onSelect, playSfx, shadowColor }) => (
  <GameButton
    onClick={() => {
      onSelect();
      playSfx('ChangeTab');
    }}
    fancyBorder
    sx={{
      width: '75px',
      height: '75px',
      alignSelf: 'center',
      pointerEvents: 'all',
      cursor: 'pointer',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      boxShadow: 'var(--afnm-emptyitemslot-0-0)',
    }}
    onMouseEnter={() => playSfx('Hover')}
    aria-label="Add Item"
    style={cssVariableStyle({
      '--afnm-emptyitemslot-0-0': `0 0 1px 2px ${shadowColor}`,
    })}
  >
    <Typography
      sx={{
        color: 'white',
        textAlign: 'center',
        opacity: 0.5,
        lineHeight: '20px',
      }}
    >
      {t('Select Item')}
    </Typography>
  </GameButton>
);
