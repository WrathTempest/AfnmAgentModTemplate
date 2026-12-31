import { Box } from '@mui/material';
import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store';
import { getAllowedSlotItems } from '../../../util/getAllowedSlotItems';
import { getFullItem } from '../../../util/getFullItem';
import { BreakthroughSlot } from '../BreakthroughSlot';
import { t } from '../../../util/translation';

export const MundaneBodySlots: React.FC = () => {
  const inventory = useSelector((state: RootState) => state.inventory);

  const allowedItems = useMemo(() => getAllowedSlotItems('mundane'), []);
  const allowedPillItems = useMemo(
    () => new Set(allowedItems.awakeningPill ?? []),
    [allowedItems.awakeningPill],
  );

  return (
    <Box
      sx={{
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <BreakthroughSlot
          title={t('Pill', {}, 'itemKind')}
          valid={inventory.items.map(getFullItem).filter((e) => allowedPillItems.has(e.name))}
          currentSelector={(breakthrough) =>
            breakthrough.mundane?.pill ? { name: breakthrough.mundane.pill } : undefined
          }
          equipTransform={(breakthrough, pill) => {
            breakthrough.mundane = {
              pill: pill?.name,
            };
          }}
          size={75}
        />
      </Box>
    </Box>
  );
};
