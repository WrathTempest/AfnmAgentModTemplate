import type { ComponentProps } from 'react';
import { OldPaper } from '../../components/mui/ThemeProvider';
import creationMaterial from '../newGame/creationMaterial.svg';

export function BattlePanel({ sx, ...props }: ComponentProps<typeof OldPaper>) {
  return (
    <OldPaper
      {...props}
      sx={[
        (theme) => ({
          backgroundColor: theme.palette.background.default,
          backgroundImage: `url("${creationMaterial}")`,
          border: `1px solid ${theme.palette.secondary.dark}`,
          borderRadius: '4px',
        }),
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  );
}
