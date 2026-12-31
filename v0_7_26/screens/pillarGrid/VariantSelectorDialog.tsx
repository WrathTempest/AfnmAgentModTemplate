import React from 'react';
import { Box, Typography, styled } from '@mui/material';
import { PillarShardItem, PillarShardVariant } from '../../types';
import { GameDialog } from '../../components/game/GameDialog';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { physicalStatToName, socialStatToName } from '../../types/stat';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { BuffTooltip } from '../../components/tooltip/BuffTooltip';
import { CraftingBuffTooltip } from '../../components/tooltip/CraftingBuffTooltip';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import {
  defaultRecipeStats,
  defaultProgressState,
} from '../../components/tooltip/defaultCraftingState';
import { createGoldenCrosshatchPreset } from '../../util/crosshatchPatterns';
import { t, translateEachCombatBuffGain, translateEachCraftBuffGain } from '../../util/translation';

interface VariantSelectorDialogProps {
  shard: PillarShardItem;
  onSelect: (variantIndex: number) => void;
  onCancel: () => void;
}

const PremiumVariantCard = styled(Box)({
  cursor: 'pointer',
  transition: 'all 0.3s',
  background: 'linear-gradient(135deg, rgb(15,12,10) 0%, rgb(25,20,15) 50%, rgb(15,12,10) 100%)',
  border: '2px solid #8b7355',
  borderRadius: '12px',
  position: 'relative',
  overflow: 'hidden',
  width: '240px',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: '0',
    left: '0',
    right: '0',
    bottom: '0',
    background: createGoldenCrosshatchPreset('smallBox'),
    opacity: 0.15,
    pointerEvents: 'none',
  },
  '&::after': {
    content: '""',
    position: 'absolute',
    top: '1px',
    left: '1px',
    right: '1px',
    bottom: '1px',
    border: '1px solid rgba(212, 175, 55, 0.2)',
    borderRadius: '10px',
    pointerEvents: 'none',
  },
  '&:hover': {
    boxShadow: `
      0 0 30px rgba(212, 175, 55, 0.6),
      0 0 60px rgba(212, 175, 55, 0.3),
      inset 0 1px 0 rgba(255, 255, 255, 0.1)
    `,
    border: '2px solid #d4af37',
    background: 'linear-gradient(135deg, rgb(20,16,12) 0%, rgb(35,28,20) 50%, rgb(20,16,12) 100%)',
    '&::before': {
      opacity: 0.25,
    },
  },
  '& > *': {
    position: 'relative',
    zIndex: 1,
  },
});

const IconCircle = styled(Box)({
  width: '64px',
  height: '64px',
  borderRadius: '50%',
  background: `radial-gradient(
    ellipse at center,
    rgb(40, 35, 30) 0%,
    rgb(50, 42, 35) 30%,
    rgb(60, 50, 40) 50%,
    rgb(70, 58, 45) 70%,
    rgb(80, 65, 50) 100%
  )`,
  border: '3px solid #d4af37',
  boxShadow: `
    inset 0 2px 4px rgba(0, 0, 0, 0.3),
    inset 0 -2px 4px rgba(0, 0, 0, 0.5),
    0 2px 4px rgba(0, 0, 0, 0.3),
    0 0 12px rgba(212, 175, 55, 0.3)
  `,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  position: 'relative',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: '0',
    left: '0',
    right: '0',
    bottom: '0',
    background: createGoldenCrosshatchPreset('iconButton'),
    mask: `radial-gradient(
      ellipse at center,
      transparent 0%,
      transparent 30%,
      black 70%,
      black 100%
    )`,
    WebkitMask: `radial-gradient(
      ellipse at center,
      transparent 0%,
      transparent 30%,
      black 70%,
      black 100%
    )`,
    borderRadius: '50%',
    pointerEvents: 'none',
  },
  '& img': {
    width: '40px',
    height: '40px',
    objectFit: 'contain',
    filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.8))',
    position: 'relative',
    zIndex: 1,
  },
});

export const VariantSelectorDialog: React.FC<VariantSelectorDialogProps> = ({
  shard,
  onSelect,
  onCancel,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const playSfx = usePlaySfx();

  // If only one variant, auto-select it
  React.useEffect(() => {
    if (!shard.variants || shard.variants.length === 0) {
      // No variants, cancel
      onCancel();
    } else if (shard.variants.length === 1) {
      onSelect(0);
    }
  }, [shard.variants, onSelect, onCancel]);

  if (!shard.variants || shard.variants.length <= 1) {
    return null;
  }

  const createVariantTooltipContent = (variant: PillarShardVariant) => {
    const stats: React.ReactNode[] = [];

    // Physical stats
    if (variant.physicalStats) {
      Object.entries(variant.physicalStats).forEach(([stat, value]) => {
        if (value) {
          stats.push(
            <Typography key={`phys-${stat}`} sx={{
              fontSize: "100%"
            }}>
              {parseTooltipLine(
                t('<name>{stat}</name> <num>+{value}</num>', {
                  stat: t(physicalStatToName[stat], {}, 'physicalStat'),
                  value,
                }),
              )}
            </Typography>,
          );
        }
      });
    }

    // Social stats
    if (variant.socialStats) {
      Object.entries(variant.socialStats).forEach(([stat, value]) => {
        if (value) {
          stats.push(
            <Typography key={`soc-${stat}`} sx={{
              fontSize: "100%"
            }}>
              {parseTooltipLine(
                t('<name>{stat}</name> <num>+{value}</num>', {
                  stat: t(socialStatToName[stat], {}, 'socialStat'),
                  value,
                }),
              )}
            </Typography>,
          );
        }
      });
    }

    // Combat Buffs
    if (variant.combatBuffs && variant.combatBuffs.length > 0) {
      variant.combatBuffs.forEach((buffData, _i) => {
        const stacks = buffData.buffStacks.value;
        const combatEntity = getPlayerCombatEntity();

        stats.push(
          <>
            <BuffTooltip buff={buffData.buff} entity={combatEntity} isAux />
            <Typography
              sx={{
                fontSize: "100%",
                cursor: 'pointer'
              }}>
              {parseTooltipLine(
                translateEachCombatBuffGain(stacks, buffData.buff.displayName ?? buffData.buff.name),
              )}
            </Typography>
          </>,
        );
      });
    }

    // Crafting Buffs
    if (variant.craftingBuffs && variant.craftingBuffs.length > 0) {
      variant.craftingBuffs.forEach((buffData, _i) => {
        const stacks = buffData.buffStacks.value;
        const craftingEntity = getPlayerCraftingEntity();

        stats.push(
          <>
            <CraftingBuffTooltip
              buff={buffData.buff}
              entity={craftingEntity}
              recipe={defaultRecipeStats}
              progressState={defaultProgressState}
              isAux
            />
            <Typography
              sx={{
                fontSize: "100%",
                cursor: 'pointer'
              }}>
              {parseTooltipLine(
                translateEachCraftBuffGain(stacks, buffData.buff.displayName ?? buffData.buff.name),
              )}
            </Typography>
          </>,
        );
      });
    }

    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 0.5
        }}>
        {stats}
      </Box>
    );
  };

  return (
    <GameDialog
      id="shard-attunement"
      onClose={onCancel}
      showBackdrop
      width="md"
      height="60vh"
      title={t('Shard Attunement')}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
          p: 3,
          pt: 1
        }}>
        {/* Title Section */}
        <Box
          sx={{
            textAlign: "center",
            mb: 3
          }}>
          <Typography
            variant="h6"
            sx={{
              color: '#f4e4bc',
              fontStyle: 'italic',
              textShadow: `
                0 2px 4px rgba(0,0,0,0.9),
                0 1px 2px rgba(0,0,0,0.8),
                -1px 1px 0 #000,
                1px 1px 0 #000,
                1px -1px 0 #000,
                -1px -1px 0 #000
              `,
            }}
          >
            {shard.name}
          </Typography>
        </Box>

        {/* Variant Grid Container */}
        <Box
          sx={{
            display: "flex",
            flexGrow: 1,
            alignItems: "center",
            justifyContent: "center"
          }}>
          <Box
            sx={{
              display: "grid",

              gridTemplateColumns: {
                xs: '240px',
                sm: 'repeat(2, 240px)',
                md: shard.variants.length > 2 ? 'repeat(3, 240px)' : 'repeat(2, 240px)',
              },

              gap: 2,
              justifyItems: "center"
            }}>
            {shard.variants.map((variant, index) => (
              <GameTooltip
                key={index}
                provider={() => (
                  <GameTooltipBox>
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column"
                      }}>
                      <Typography
                        sx={{
                          fontSize: "130%",
                          fontWeight: 600,
                          mb: 1
                        }}>
                        {t(variant.displayName ?? variant.title)}
                      </Typography>
                      {createVariantTooltipContent(variant)}
                    </Box>
                  </GameTooltipBox>
                )}
              >
                <PremiumVariantCard
                  onClick={() => {
                    playSfx('Confirm');
                    onSelect(index);
                  }}
                  sx={{ p: 2 }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 2
                    }}>
                    {/* Icon */}
                    <IconCircle>
                      <img
                        src={variant.icon || shard.icon}
                        alt={t(variant.displayName ?? variant.title)}
                      />
                    </IconCircle>

                    {/* Title */}
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 600,
                        textAlign: "center",
                        color: '#f4e4bc',

                        textShadow: `
                        0 2px 4px rgba(0,0,0,0.9),
                        0 1px 2px rgba(0,0,0,0.8),
                        -1px 1px 0 #000,
                        1px 1px 0 #000,
                        1px -1px 0 #000,
                        -1px -1px 0 #000
                      `,

                        letterSpacing: '0.5px'
                      }}>
                      {t(variant.displayName ?? variant.title)}
                    </Typography>
                  </Box>
                </PremiumVariantCard>
              </GameTooltip>
            ))}
          </Box>
        </Box>
      </Box>
    </GameDialog>
  );
};
