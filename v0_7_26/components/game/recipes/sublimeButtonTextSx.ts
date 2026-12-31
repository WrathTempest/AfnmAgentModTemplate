import { SystemStyleObject, Theme } from '@mui/system';

/** Shared gold shine styling for the button that opens the harmony picker. */
export const sublimeButtonTextSx = (): SystemStyleObject<Theme> => ({
  mx: 1,
  background:
    'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.4) 50%, transparent 100%), linear-gradient(45deg, #FFD700, #FFA500, #FFD700, #FFFF99)',
  backgroundSize: '200% 100%, 100% 100%',
  backgroundPosition: '-200% 0, 0 0',
  backgroundClip: 'text',
  WebkitBackgroundClip: 'text',
  color: 'transparent',
  textShadow: '0 0 10px rgba(255, 215, 0, 0.5)',
  animation: 'shine 3s infinite',
  '@keyframes shine': {
    '0%': {
      backgroundPosition: '-200% 0, 0 0',
    },
    '100%': {
      backgroundPosition: '200% 0, 0 0',
    },
  },
});
