import { inlineDimension } from '../../util/inlineStyles';
import { Box } from '@mui/material';
import type { Item } from '../../types/item';

export const TreasurePile = ({ items, compact = false }: { items: Item[]; compact?: boolean }) => {
  const columns = Math.ceil(Math.sqrt(items.length));
  const rows = Math.ceil(items.length / Math.max(1, columns));
  return (
    <Box
      component="span"
      aria-hidden="true"
      sx={{
        position: 'relative',
        display: 'block',
        flexShrink: 0,
      }}
      style={{
        width: inlineDimension(compact ? 130 : '100%'),
        height: inlineDimension(compact ? 104 : 165),
      }}
    >
      {items.map((item, index) => {
        const row = Math.floor(index / columns);
        const rowLength = Math.min(columns, items.length - row * columns);
        return (
          <Box
            component="span"
            key={`${item.name}-${index}`}
            sx={{
              position: 'absolute',
              transform: 'translate(-50%, -50%)',
            }}
            style={{
              left: `${50 + ((index % columns) - (rowLength - 1) / 2) * (90 / (columns + 1))}%`,
              top: `${50 + (row - (rows - 1) / 2) * (75 / (rows + 1))}%`,
              width: `${Math.min(90, 160 / (columns + 1))}%`,
              height: `${Math.min(90, 150 / (rows + 1))}%`,
            }}
          >
            <Box
              component="img"
              src={item.icon}
              alt=""
              sx={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                filter: 'drop-shadow(0 4px 5px #000a)',
              }}
              style={{
                transform: items.length > 1 ? `rotate(${index % 2 ? 9 : -9}deg)` : undefined,
              }}
            />
            {(item.stacks ?? 1) > 1 && (
              <Box
                component="span"
                sx={{
                  position: 'absolute',
                  right: '8%',
                  bottom: 0,
                  color: '#ffe3a0',
                  fontSize: '80%',
                  background: '#101518e8',
                  borderRadius: 1,
                  px: 0.5,
                }}
              >
                ×{item.stacks}
              </Box>
            )}
          </Box>
        );
      })}
      {items.length === 0 && (
        <Box
          component="span"
          sx={{
            display: 'grid',
            placeItems: 'center',
            height: '100%',
            fontSize: '250%',
            color: 'var(--creation-gold)',
          }}
        >
          ✦
        </Box>
      )}
    </Box>
  );
};
