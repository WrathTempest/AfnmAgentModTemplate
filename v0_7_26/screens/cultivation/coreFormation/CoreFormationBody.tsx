import { Box } from '@mui/material';
import TwinkleStars from '../../../components/effects/TwinkleStars';

export const CoreFormationBody: React.FC = () => {
  return (
    <Box
      sx={{
        flexGrow: 1,
        position: 'relative',
        background: `linear-gradient(to bottom,black 0%,#070016 100%)`,
      }}
    >
      <TwinkleStars count={100} size={2} />
    </Box>
  );
};
