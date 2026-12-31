import React from 'react';
import { Box, Typography } from '@mui/material';
import { GameTooltip } from '../tooltip/GameTooltip';
import { GameTooltipBox } from '../tooltip/GameTooltipBox';
import { PinnedIngredientMap } from '../../util/buildPinnedIngredientMap';
import { InventoryItemState } from '../../types/reduxState';
import { t } from '../../util/translation';

interface PinnedIngredientBadgeProps {
  itemName: string;
  pinnedIngredientMap: PinnedIngredientMap;
  inventoryItems: InventoryItemState[];
  inventoryStorage: InventoryItemState[];
}

const PinnedIngredientBadge: React.FC<PinnedIngredientBadgeProps> = ({
  itemName,
  pinnedIngredientMap,
  inventoryItems,
  inventoryStorage,
}) => {
  const pinnedEntries = pinnedIngredientMap.get(itemName);
  if (!pinnedEntries || pinnedEntries.length === 0) return null;

  const totalNeeded = pinnedEntries.reduce((acc, entry) => acc + entry.quantity, 0);
  const alreadyHeld =
    (inventoryItems.find((e) => e.name === itemName)?.stacks ?? 0) +
    (inventoryStorage.find((e) => e.name === itemName)?.stacks ?? 0);
  const stillNeeded = Math.max(0, totalNeeded - alreadyHeld);

  return (
    <GameTooltip
      provider={() => (
        <GameTooltipBox>
          <Typography
            sx={{
              fontSize: '110%',
              fontWeight: 600,
              mb: 0.5,
            }}
          >
            {t('Pinned Recipe Ingredient')}
          </Typography>
          <Typography
            sx={{
              fontSize: '90%',
              mb: 0.5,
            }}
          >
            {t('Held: {held} / Total needed: {needed}', {
              held: alreadyHeld,
              needed: totalNeeded,
            })}
          </Typography>
          {pinnedEntries.map((entry) => {
            const displayName = t(entry.recipeDisplayName);
            return (
              <Typography
                key={entry.recipeName}
                sx={{
                  fontSize: '85%',
                  opacity: 0.8,
                }}
              >
                {t('{operationName}: {needed}', {
                  operationName: displayName,
                  needed: entry.quantity,
                })}
              </Typography>
            );
          })}
        </GameTooltipBox>
      )}
    >
      <Box
        style={{
          background: stillNeeded > 0 ? '#9fed3a' : '#15803d',
          animation: stillNeeded > 0 ? 'pinnedIngredientGlow 2s ease-in-out infinite' : undefined,
        }}
        sx={{
          position: 'absolute',
          top: 2,
          right: 2,
          zIndex: 5,
          width: '18px',
          height: '18px',
          borderRadius: '50%',
          border: '1px solid rgba(255,255,255,0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',

          '@keyframes pinnedIngredientGlow': {
            '0%': { boxShadow: '0 0 4px 1px rgba(139, 250, 144, 0.5)' },
            '50%': { boxShadow: '0 0 10px 3px rgba(207, 250, 139, 0.9)' },
            '100%': { boxShadow: '0 0 4px 1px rgba(148, 250, 139, 0.5)' },
          },
        }}
      >
        <Typography
          sx={{
            color: 'white',
            fontSize: '70%',
            fontWeight: 700,
            lineHeight: 1,
            textShadow: '0 0 4px rgba(0,0,0,0.8)',
          }}
        >
          {stillNeeded > 0 ? '!' : '✓'}
        </Typography>
      </Box>
    </GameTooltip>
  );
};

export default PinnedIngredientBadge;
