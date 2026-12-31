import { IconButton, styled } from '@mui/material';
import { PushPin, PushPinOutlined } from '@mui/icons-material';
import { GameTooltip } from '../tooltip/GameTooltip';
import { GameTooltipBox } from '../tooltip/GameTooltipBox';
import { TooltipLine } from '../tooltip/TooltipLine';

const StyledPinButton = styled(IconButton, {
  shouldForwardProp: (prop) => prop !== 'isPinned',
})<{ isPinned: boolean }>(({ isPinned }) => ({
  position: 'relative',
  width: 40,
  height: 40,
  mt: 0.5,
  color: isPinned ? '#ffd700' : '#f4e4bc',
  '&:hover': {
    background:
      'radial-gradient(ellipse at center, rgba(35, 22, 14, 0.95) 0%, rgba(50, 32, 20, 0.95) 100%)',
    borderColor: '#ffd700',
    color: '#ffd700',
    boxShadow:
      'inset 0 2px 4px rgba(0,0,0,0.2), 0 0 20px rgba(212, 175, 55, 0.5), 0 0 30px rgba(255, 215, 0, 0.25)',
  },
}));

export interface PinButtonProps {
  isPinned: boolean;
  onToggle: () => void;
  tooltipPin: string;
  tooltipUnpin: string;
}

export const PinButton: React.FC<PinButtonProps> = ({
  isPinned,
  onToggle,
  tooltipPin,
  tooltipUnpin,
}) => (
  <GameTooltip
    provider={() => (
      <GameTooltipBox>
        <TooltipLine>{isPinned ? tooltipUnpin : tooltipPin}</TooltipLine>
      </GameTooltipBox>
    )}
  >
    <StyledPinButton isPinned={isPinned} onClick={onToggle}>
      {isPinned ? <PushPin /> : <PushPinOutlined sx={{ transform: 'rotate(45deg)' }} />}
    </StyledPinButton>
  </GameTooltip>
);
