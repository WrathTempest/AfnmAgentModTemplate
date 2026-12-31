import { cssVariableStyle } from '../../util/inlineStyles';
import { Box, Typography, useTheme } from '@mui/material';
import { useSelector } from 'react-redux';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { auctionCurrentItem } from '../../data/tutorial/tutorialIds';
import type { RootState } from '../../store';
import { rarityToColour } from '../../types/rarity';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import { formatNumber } from '../../util/formatNumber';
import { getFullItem } from '../../util/getFullItem';
import { BidText } from './BidText';
import { t } from '../../util/translation';

import pedestal from '../../assets/ui/auctionPedestal.png';

interface BoxPositions {
  playerBox: DOMRect | undefined;
  characterBoxes: (DOMRect | undefined)[];
}

interface CurrentItemDisplayProps {
  boxPositions: BoxPositions;
  soldTo: string | undefined;
}

export const CurrentItemDisplay: React.FC<CurrentItemDisplayProps> = ({ boxPositions, soldTo }) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';

  const player = useSelector((state: RootState) => state.player.player);
  const currentItem = useSelector(
    (state: RootState) => state.auction.auction?.items[state.auction.itemIndex],
  );
  const stackCount = currentItem?.item.stacks ?? 1;
  const inventoryItems = useSelector((state: RootState) => state.inventory.items);
  const storageItems = useSelector((state: RootState) => state.inventory.storage ?? []);

  // For pillar patterns the player should only see the full schema once they own it.
  const currentItemName = currentItem?.item.name;
  const isCurrentItemOwned = currentItemName
    ? inventoryItems.some((inv) => inv.name === currentItemName) ||
      storageItems.some((inv) => inv.name === currentItemName)
    : true;

  // Convert hex color to RGB for gradients
  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : { r: 100, g: 200, b: 255 }; // Default cyan
  };

  const getGlowColor = () => {
    if (!currentItem) return { r: 100, g: 200, b: 255 };
    const item = getFullItem(currentItem.item);
    const rarityColor = rarityToColour[item.rarity];
    return hexToRgb(rarityColor);
  };

  const glowColor = getGlowColor();

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        pb: 0,
      }}
    >
      {soldTo ? (
        <Box
          sx={{
            position: 'relative',
            width: '100%',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              width: '100%',
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <Box
              sx={{
                borderRadius: '10px',
                border: 'black',
                p: 1,
                mb: 1,
                zIndex: 10,
                transform: 'translate3d(0, -110%, 0)',
              }}
              style={{
                background: isDarkMode ? 'rgba(0, 0, 0, 1)' : 'rgba(200,200,200,0.8)',
              }}
            >
              <Typography
                sx={{
                  fontSize: '150%',
                  whiteSpace: 'nowrap',
                }}
              >
                {t('Sold to {buyer} for {price} spirit stones!', {
                  buyer: soldTo,
                  price: formatNumber(currentItem?.currentPrice),
                })}
              </Typography>
            </Box>
          </Box>
        </Box>
      ) : (
        <Box
          sx={{
            position: 'relative',
            width: '100%',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              zIndex: 10,
              transform: 'translate3d(0, -90%, 0)',
            }}
          >
            <Typography
              sx={{
                color: 'goldenrod',
                textAlign: 'center',
                fontSize: '130%',
                lineHeight: '5px',
                textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
              }}
            >
              {t('Current Bid')}
            </Typography>

            <BidText boxPositions={boxPositions} />
          </Box>
        </Box>
      )}
      <Box
        sx={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        {/* YOUR ITEM label - positioned over pedestal */}
        {currentItem?.isPlayerItem && (
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              background: 'gold',
              color: 'black',
              px: 2,
              py: 0.75,
              borderRadius: '5px',
              fontSize: '110%',
              fontWeight: 600,
              zIndex: 3,
              whiteSpace: 'nowrap',
            }}
          >
            {t('YOUR ITEM')}
          </Box>
        )}

        {/* Floating item with colored background */}
        <GameTooltip
          disabled={!currentItem}
          provider={() =>
            currentItem ? (
              <ItemTooltip
                item={getFullItem(currentItem.item)}
                equipped={undefined}
                entity={getPlayerCombatEntity()}
                craftingEntity={getPlayerCraftingEntity()}
                player={player}
                isOwned={isCurrentItemOwned}
              />
            ) : null
          }
        >
          {/* Static outer wrapper - tooltip anchors to this stable element */}
          <Box
            data-auction-current-item
            sx={{
              position: 'relative',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: 2,
              pointerEvents: 'all',
              mb: '-70px',
            }}
          >
            {/* Animated box - float animation is INSIDE the tooltip wrapper */}
            <Box
              sx={{
                position: 'relative',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                animation: 'float 3s ease-in-out infinite',

                '@keyframes float': {
                  '0%, 100%': {
                    transform: 'translateY(0px)',
                  },
                  '50%': {
                    transform: 'translateY(-5px)',
                  },
                },
              }}
            >
              {/* Multiple layered glow effects */}
              <Box
                style={{
                  background: `radial-gradient(circle, rgba(${glowColor.r}, ${glowColor.g}, ${glowColor.b}, 0.6) 0%, rgba(${glowColor.r}, ${glowColor.g}, ${glowColor.b}, 0.3) 40%, transparent 70%)`,
                }}
                sx={{
                  position: 'absolute',
                  width: '240px',
                  height: '240px',
                  borderRadius: '50%',
                  filter: 'blur(25px)',
                  animation: 'pulse 2s ease-in-out infinite',

                  '@keyframes pulse': {
                    '0%, 100%': {
                      opacity: 0.7,
                      transform: 'scale(1)',
                    },
                    '50%': {
                      opacity: 1,
                      transform: 'scale(1.15)',
                    },
                  },
                }}
              />

              {/* Inner bright glow */}
              <Box
                style={{
                  background: `radial-gradient(circle, rgba(${Math.min(255, glowColor.r + 55)}, ${Math.min(255, glowColor.g + 40)}, ${Math.min(255, glowColor.b + 55)}, 0.8) 0%, rgba(${glowColor.r}, ${glowColor.g}, ${glowColor.b}, 0.4) 30%, transparent 60%)`,
                }}
                sx={{
                  position: 'absolute',
                  width: '160px',
                  height: '160px',
                  borderRadius: '50%',
                  filter: 'blur(12px)',
                  animation: 'innerPulse 1.5s ease-in-out infinite',

                  '@keyframes innerPulse': {
                    '0%, 100%': {
                      opacity: 0.6,
                      transform: 'scale(0.9)',
                    },
                    '50%': {
                      opacity: 1,
                      transform: 'scale(1.05)',
                    },
                  },
                }}
              />

              {/* Particle effects */}
              {[...Array(8)].map((_, i) => (
                <Box
                  key={i}
                  style={cssVariableStyle({
                    '--afnm-currentitemdisplay-17-0': `translate(${Math.cos((i * Math.PI) / 4) * 80}px, ${Math.sin((i * Math.PI) / 4) * 80}px) scale(1.5)`,
                    background: `rgba(${glowColor.r}, ${glowColor.g}, ${glowColor.b}, 0.8)`,
                    boxShadow: `0 0 10px rgba(${glowColor.r}, ${glowColor.g}, ${glowColor.b}, 0.6)`,
                    animation: `afnm-currentitemdisplay-17-animation-0 ${3 + i * 0.3}s ease-in-out infinite`,
                  })}
                  sx={{
                    position: 'absolute',
                    width: '5px',
                    height: '5px',
                    borderRadius: '50%',

                    '@keyframes afnm-currentitemdisplay-17-animation-0': {
                      '0%': {
                        transform: `translate(0, 0) scale(0)`,
                        opacity: 0,
                      },
                      '20%': {
                        opacity: 1,
                      },
                      '80%': {
                        opacity: 0.5,
                      },
                      '100%': {
                        transform: 'var(--afnm-currentitemdisplay-17-0)',
                        opacity: 0,
                      },
                    },
                  }}
                />
              ))}

              {/* Item container - just the icon, no background */}
              <Box
                sx={{
                  position: 'relative',
                  zIndex: 1,
                }}
              >
                {currentItem && (
                  <TutorialWrapper elementId={auctionCurrentItem}>
                    <Box
                      component="img"
                      src={getFullItem(currentItem.item).icon}
                      alt={getFullItem(currentItem.item).name}
                      sx={{
                        width: '160px',
                        height: '160px',
                        objectFit: 'contain',
                        filter: 'drop-shadow(0 0 15px rgba(0, 0, 0, 0.5))',
                      }}
                    />
                  </TutorialWrapper>
                )}
              </Box>
            </Box>
          </Box>
        </GameTooltip>

        <Box sx={{ position: 'relative', zIndex: 1 }}>
          <Box
            component="img"
            src={pedestal}
            alt={t('Pedestal')}
            sx={{ display: 'block', width: '380px', height: 'auto' }}
          />
          {stackCount > 1 && (
            <Typography
              sx={{
                position: 'absolute',
                top: '90px',
                left: '51%',
                transform: 'translate(-50%, -50%)',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '1px 9px',
                background: 'linear-gradient(#532f1c, #27130e 55%, #402013)',
                border: '2px solid #be8951',
                borderRadius: '5px',
                boxShadow: '0 1px 3px 2px #1c0b06, inset 0 0 0 2px #23100a',
                color: '#ffe39a',
                fontSize: '24px',
                lineHeight: '28px',
                textShadow: '0 2px 1px #160904',
                pointerEvents: 'none',
                '&::before, &::after': {
                  content: '""',
                  width: '5px',
                  height: '5px',
                  transform: 'rotate(45deg)',
                  background: 'linear-gradient(135deg, #ffdc91, #966134)',
                },
              }}
            >
              <Box component="span" sx={{ transform: 'translateY(3px)' }}>
                {formatNumber(stackCount)}
              </Box>
            </Typography>
          )}
        </Box>
      </Box>
    </Box>
  );
};
