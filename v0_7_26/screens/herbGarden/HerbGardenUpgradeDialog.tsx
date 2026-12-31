import { addMetric, maxMetric } from '../../util/playerMetrics';
import { Box, Divider, Typography } from '@mui/material';
import { GameButton } from '../../components/mui/GameButton';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { GameDialog } from '../../components/game/GameDialog';
import type { RootState } from '../../store';
import { getUpgradeRequirements } from './constants';
import { getFullItem } from '../../util/getFullItem';
import ItemComponent from '../../components/game/ItemComponent';
import { removeItemBatch, removeMoney } from '../../store/slices/inventorySlice';
import { updateHerbField, getLocationHerbField } from '../../store/slices/herbFieldSlice';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { realmToTier } from '../../types/realm';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import { getGlobalLanguage, t } from '../../util/translation';

interface HerbGardenUpgradeDialogProps {
  isOpen: boolean;
  onClose: () => void;
  currentLocation: string;
  currentGridSize: number;
}

export const HerbGardenUpgradeDialog: React.FC<HerbGardenUpgradeDialogProps> = ({
  isOpen,
  onClose,
  currentLocation,
  currentGridSize,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const dispatch = useDispatch();
  const playSfx = usePlaySfx();
  const inventory = useSelector((state: RootState) => state.inventory);
  const herbFieldState = useSelector((state: RootState) => state.herbField);
  const player = useSelector((state: RootState) => state.player.player);

  if (!isOpen) {
    return null;
  }

  const herbField = getLocationHerbField(herbFieldState, currentLocation);
  const currentLevel = herbField.upgradeLevel ?? 0;
  const requirements = getUpgradeRequirements(currentLevel);

  // Check if max level reached
  if (!requirements) {
    return (
      <GameDialog
        id="herb-garden-expand-max"
        showBackdrop
        onClose={onClose}
        title={t('Expand Herb Garden')}
        aria-label={t('Maximum garden size reached')}
        height="50vh"
        width="sm"
      >
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: 2,
            minWidth: '500px',
          }}
        >
          <Typography
            variant="body1"
            sx={{
              textAlign: 'center',
              color: 'text.secondary',
            }}
          >
            {t('Your herb garden has reached maximum size!')}
          </Typography>
        </Box>
      </GameDialog>
    );
  }

  // Check if player has all required materials
  const hasAllMaterials = requirements.materials.every((req) => {
    const inventoryItem = inventory.items.find((item) => item.name === req.name);
    return inventoryItem && inventoryItem.stacks >= req.stacks;
  });

  // Check if player has enough spirit stones
  const hasEnoughSpiritStones = inventory.money >= requirements.spiritStones;

  // Can upgrade if has all materials and spirit stones
  const canUpgrade = hasAllMaterials && hasEnoughSpiritStones;

  const handleUpgrade = () => {
    if (!canUpgrade) {
      return;
    }

    // Remove required materials from inventory
    if (requirements.materials.length > 0) {
      dispatch(removeItemBatch(requirements.materials));
    }

    // Remove spirit stones
    if (requirements.spiritStones > 0) {
      dispatch(removeMoney(requirements.spiritStones));
    }

    // Expand the grid by 1 tile in every direction
    const currentGrid = herbField.cropGrid || [];

    // Find current bounds
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    currentGrid.forEach((tile) => {
      minX = Math.min(minX, tile.x);
      maxX = Math.max(maxX, tile.x);
      minY = Math.min(minY, tile.y);
      maxY = Math.max(maxY, tile.y);
    });

    // If no grid exists, start from center
    if (currentGrid.length === 0) {
      minX = 0;
      maxX = 0;
      minY = 0;
      maxY = 0;
    }

    // Expand by 1 right and bottom
    const newMinX = minX;
    const newMaxX = maxX + 1;
    const newMinY = minY;
    const newMaxY = maxY + 1;

    // Create new tiles for the expanded border
    const newTiles: typeof currentGrid = [];

    for (let y = newMinY; y <= newMaxY; y++) {
      for (let x = newMinX; x <= newMaxX; x++) {
        // Check if this tile already exists
        const existingTile = currentGrid.find((t) => t.x === x && t.y === y);
        if (existingTile) {
          newTiles.push(existingTile);
        } else {
          // Add new empty tile
          newTiles.push({
            x,
            y,
            crop: undefined,
          });
        }
      }
    }

    // Update the herb field with the new grid and increment the upgrade level
    dispatch(
      updateHerbField({
        location: currentLocation,
        data: { cropGrid: newTiles, upgradeLevel: currentLevel + 1 },
      }),
    );

    addMetric('gardenExpansions/' + currentLocation);
    maxMetric('largestGarden/' + currentLocation, newTiles.length);
    playSfx('Confirm');
    onClose();
  };

  return (
    <GameDialog
      id="herb-garden-expand"
      showBackdrop
      onClose={onClose}
      title={t('Expand Herb Garden')}
      width="sm"
      height="60vh"
      aria-label={t('Upgrade herb garden from level {currentLevel} to level {nextLevel}', {
        currentLevel,
        nextLevel: currentLevel + 1,
      })}
      removePad
    >
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          m: 2,
        }}
      >
        <Typography
          variant="body1"
          sx={{
            textAlign: 'center',
          }}
        >
          {t('Expand your herb garden.')}
        </Typography>
        <Typography
          variant="body2"
          sx={{
            textAlign: 'center',
            color: 'text.secondary',
          }}
        >
          {t('Current: Level {level} ({size}x{size})', {
            level: currentLevel,
            size: currentGridSize,
          })}{' '}
          →{' '}
          {t('Next: Level {level} ({size}x{size})', {
            level: currentLevel + 1,
            size: currentGridSize + 1,
          })}
        </Typography>
        <Typography
          variant="body2"
          sx={{
            textAlign: 'center',
            fontWeight: 600,
          }}
        >
          {t(`Upgrade Tier: ${realmToTier[requirements.realm]}`)}
        </Typography>

        <Box
          sx={{
            flexGrow: 1,
          }}
        />

        <Divider />

        <Typography
          variant="h6"
          sx={{
            fontWeight: 600,
          }}
        >
          {t('Required Materials')}:
        </Typography>

        {requirements.materials.length === 0 ? (
          <Typography
            variant="body2"
            sx={{
              color: 'text.secondary',
            }}
          >
            {t('No materials required')}
          </Typography>
        ) : (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'row',
              gap: 3,
              justifyContent: 'center',
              flexWrap: 'wrap',
            }}
          >
            {requirements.materials.map((req) => {
              const item = getFullItem({ name: req.name });
              const inventoryItem = inventory.items.find((item) => item.name === req.name);
              const hasEnough = inventoryItem && inventoryItem.stacks >= req.stacks;

              return (
                <Box
                  key={req.name}
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 1,
                  }}
                >
                  {item && (
                    <GameTooltip
                      provider={() => (
                        <ItemTooltip
                          item={item}
                          equipped={undefined}
                          entity={getPlayerCombatEntity()}
                          craftingEntity={getPlayerCraftingEntity()}
                          player={player}
                        />
                      )}
                    >
                      <Box
                        sx={{
                          alignSelf: 'center',
                        }}
                      >
                        <ItemComponent item={{ ...item, stacks: 1 }} equipped={false} />
                      </Box>
                    </GameTooltip>
                  )}
                  <Typography
                    variant="body2"
                    sx={{
                      color: hasEnough ? 'success.main' : 'error.main',
                      fontWeight: 500,
                    }}
                  >
                    {t('{current} / {required}', {
                      current: inventoryItem?.stacks ?? 0,
                      required: req.stacks,
                    })}
                  </Typography>
                </Box>
              );
            })}
          </Box>
        )}

        <Divider />

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
            }}
          >
            {t('Spirit Stones')}:
          </Typography>
          <Typography
            variant="h6"
            sx={{
              color: hasEnoughSpiritStones ? 'success.main' : 'error.main',
              fontWeight: 600,
            }}
          >
            {t('{current} / {required}', {
              current: inventory.money.toLocaleString(getGlobalLanguage()),
              required: requirements.spiritStones.toLocaleString(getGlobalLanguage()),
            })}
          </Typography>
        </Box>

        <Divider />

        <Box
          sx={{
            flexGrow: 1,
          }}
        />

        <Box
          sx={{
            display: 'flex',
            gap: 2,
            justifyContent: 'flex-end',
            mt: 2,
          }}
        >
          <GameButton
            fancyBorder
            onClick={handleUpgrade}
            disabled={!canUpgrade}
            aria-label={
              !canUpgrade
                ? hasAllMaterials
                  ? t('Cannot upgrade: Need {amount} more spirit stones', {
                      amount: requirements.spiritStones - inventory.money,
                    })
                  : t('Cannot upgrade: Missing required materials')
                : t('Upgrade herb garden to level {level}, costs {cost} spirit stones', {
                    level: currentLevel + 1,
                    cost: requirements.spiritStones.toLocaleString(getGlobalLanguage()),
                  })
            }
          >
            {t('Upgrade to Level {level}', { level: currentLevel + 1 })}
          </GameButton>
        </Box>
      </Box>
    </GameDialog>
  );
};
