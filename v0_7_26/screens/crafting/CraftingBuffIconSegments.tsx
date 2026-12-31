import { Box } from '@mui/material';
import type { CraftingBuff } from '../../types/craftingBuff';

export function CraftingBuffIconSegments({
  buff,
  scale = 1,
}: {
  buff: CraftingBuff;
  scale?: number;
}) {
  const segments = buff.iconSegments;
  if (!segments?.length) {
    return null;
  }

  const angle = (2 * Math.PI) / segments.length;
  const endX = 50 + 50 * Math.sin(angle);
  const endY = 50 - 50 * Math.cos(angle);
  const sector =
    segments.length === 1
      ? 'M 50 0 A 50 50 0 0 1 50 100 A 50 50 0 0 1 50 0 Z'
      : `M 50 50 V 0 A 50 50 0 0 1 ${endX} ${endY} Z`;

  return (
    <Box
      component="svg"
      viewBox="0 0 100 100"
      aria-hidden="true"
      style={{ transform: `scale(${scale})`, maskImage: `url(${JSON.stringify(buff.icon)})` }}
      sx={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        mixBlendMode: 'overlay',
        transition: '250ms transform',
        maskSize: '100% 100%',
        '& path': { transition: 'opacity 200ms ease-out' },
        '@media (prefers-reduced-motion: reduce)': { '& path': { transition: 'none' } },
      }}
    >
      {segments.map(({ stateKey, litAt, color }, index) => (
        <path
          key={index}
          d={sector}
          transform={`rotate(${(360 * index) / segments.length} 50 50)`}
          fill={color}
          opacity={(buff.internalState?.[stateKey] ?? 0) === litAt ? 1 : 0}
        />
      ))}
    </Box>
  );
}
