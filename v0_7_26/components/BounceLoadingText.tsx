import { Box, Typography } from '@mui/material';

interface BounceLoadingTextProps {
  text: string;
}

/**
 * Renders a loading text string character-by-character with a staggered bounce animation.
 * Supports any language string, splitting by Unicode code points.
 */
export const BounceLoadingText: React.FC<BounceLoadingTextProps> = ({ text }) => {
  const chars = [...text];
  return (
    <Typography
      aria-label={text}
      sx={{
        color: 'white',
        textAlign: 'center',
        fontSize: '500%',
        fontWeight: 600,
        display: 'flex',
        justifyContent: 'center',
        textShadow: '-2px 2px 0 #000, 2px 2px 0 #000, 2px -2px 0 #000, -2px -2px 0 #000',

        '@keyframes bounce': {
          '0%, 40%': {
            transform: 'translate3d(0px, 0px, 0)',
          },
          '20%': {
            transform: 'translate3d(0px, -5px, 0)',
          },
        },
      }}
    >
      {chars.map((char, i) => (
        <Box
          key={`${i}-${char}`}
          aria-hidden="true"
          sx={{ animation: 'bounce 1000ms infinite' }}
          style={{
            animationDelay: `${i * 100}ms`,
          }}
        >
          {char}
        </Box>
      ))}
    </Typography>
  );
};
