import styled from '@emotion/styled';
import { GameButton } from '../../mui/GameButton';

export const CharacterInteractionButton = styled(GameButton)({
  fontSize: '150%',
  whiteSpace: 'nowrap',
  width: '250px',
  height: '50px',
  fontWeight: 100,
  border: '3px solid #d4af37',
  color: '#f4e4bc',
  position: 'relative',
  '&:hover': {
    border: '3px solid #ffd700',
  },
  '&:disabled': {
    background: 'rgb(10,10,10)',
    border: '3px solid rgba(212, 175, 55, 0.5)',
  },
});
