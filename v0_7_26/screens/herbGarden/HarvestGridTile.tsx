import { Box } from '@mui/material';
import { memo, useState } from 'react';
import { getFullItem } from '../../util/getFullItem';
import { CropReference } from '../../types/reduxState';
import { getCropByRef } from '../../util/getCropByRef';
import { ItemDesc, DeviceItem } from '../../types/item';
import { DeviceAnimations, HarvesterAnimationWrapper } from './DeviceAnimations';
import { t } from '../../util/translation';

import dirt1 from '../../assets/screens/herbField/dirt-1.png';
import dirt2 from '../../assets/screens/herbField/dirt-2.png';
import dirt3 from '../../assets/screens/herbField/dirt-3.png';
import dirt4 from '../../assets/screens/herbField/dirt-4.png';

interface HarvestGridTileProps {
  col: number;
  row: number;
  left: number;
  top: number;
  tileSize: number;
  hasCrop:
    | {
        cropRef: CropReference;
        growthDays: number;
        infusionCount: number;
        isValid: boolean;
      }
    | undefined;
  hasDevice?: {
    item: ItemDesc;
    daysSinceLastHarvest: number;
    storage?: Array<{ name: string; stacks: number }>;
  };
  onHarvest?: (col: number, row: number) => void;
  onDeviceClick?: (col: number, row: number) => void;
}

const HarvestGridTileInner: React.FC<HarvestGridTileProps> = ({
  col,
  row,
  left,
  top,
  tileSize,
  hasCrop,
  hasDevice,
  onHarvest,
  onDeviceClick,
}) => {
  const [isBursting, setIsBursting] = useState(false);

  if (!hasCrop && !hasDevice) return null;

  // Look up the crop data if we have a crop
  const cropData = hasCrop ? getCropByRef(hasCrop.cropRef) : undefined;
  const isFullyGrown = hasCrop && cropData ? hasCrop.growthDays >= cropData.growthDays : false;

  const handleClick = () => {
    if (!isFullyGrown || !onHarvest || !hasCrop) return;

    // Trigger burst animation
    setIsBursting(true);

    // Call harvest callback after burst animation completes
    setTimeout(() => {
      onHarvest(col, row);
      setIsBursting(false);
    }, 200);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isFullyGrown || !onHarvest || !hasCrop) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  // Generate accessible label
  const getTileLabel = (): string => {
    if (hasCrop && cropData) {
      const fullItem = getFullItem({ name: cropData.item });
      const statusParts: string[] = [];

      if (isFullyGrown) {
        statusParts.push(t('Harvestable crop at position {col}, {row}', { col, row }));
        statusParts.push(`${fullItem?.name || cropData.item}`);
        statusParts.push(t('Yield: {yield}', { yield: cropData.yield }));
        statusParts.push(t('Press Enter or Space to harvest'));
      } else {
        statusParts.push(t('Growing crop at position {col}, {row}', { col, row }));
        statusParts.push(`${fullItem?.name || cropData.item}`);
        statusParts.push(
          t('Growth: {growthDays} of {totalDays} [[{totalDays} | 1 : day | days]]', {
            growthDays: hasCrop.growthDays,
            totalDays: cropData.growthDays,
          }),
        );
      }

      return statusParts.join(', ');
    }

    if (hasDevice) {
      const fullItem = getFullItem(hasDevice.item);
      const statusParts: string[] = [];

      statusParts.push(t('Device at position {col}, {row}', { col, row }));
      statusParts.push(`${fullItem?.name || hasDevice.item.name}`);

      if (hasDevice.storage && hasDevice.storage.length > 0) {
        const totalStacks = hasDevice.storage.reduce((sum, item) => sum + item.stacks, 0);
        statusParts.push(
          t('Storage contains {totalStacks} [[{totalStacks} | 1 : item | items]]', { totalStacks }),
        );
        statusParts.push(t('Press Enter or Space to collect'));
      }

      return statusParts.join(', ');
    }

    return t('Tile at position {col}, {row}', { col, row });
  };

  // Calculate growth stage (1-4) based on growth progress
  let dirtImage = dirt1;
  if (hasCrop && cropData) {
    const progress = hasCrop.growthDays / cropData.growthDays;
    if (progress >= 1) {
      dirtImage = dirt4;
    } else if (progress >= 0.66) {
      dirtImage = dirt3;
    } else if (progress >= 0.33) {
      dirtImage = dirt2;
    } else {
      dirtImage = dirt1;
    }
  }

  return (
    <Box
      key={`${col}-${row}`}
      role={isFullyGrown ? 'button' : undefined}
      tabIndex={isFullyGrown ? 0 : undefined}
      aria-label={getTileLabel()}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      sx={{
        position: 'absolute',
        borderRadius: '6px',
        background: 'transparent',
        transition: 'all 0.25s ease',
        overflow: 'visible',
        '&:where([data-afnm-harvestgridtile-style-1-0="true"]):hover': {
          transform: 'scale(1.05)',
        },
      }}
      style={{
        left: `${left}px`,
        top: `${top}px`,
        width: `${tileSize}px`,
        height: `${tileSize}px`,
        cursor: isFullyGrown ? 'pointer' : 'default',
      }}
      data-afnm-harvestgridtile-style-1-0={isFullyGrown ? 'true' : 'false'}
    >
      {hasCrop && (
        <>
          {/* Growth stage dirt overlay */}
          <Box
            component="img"
            src={dirtImage}
            alt=""
            aria-hidden="true"
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              imageRendering: 'pixelated',
              zIndex: 1,
              borderRadius: '6px',
            }}
            style={{
              filter: `drop-shadow(0 0 8px rgba(0, 0, 0, 0.8)) ${hasCrop.isValid ? '' : 'grayscale(100%) brightness(60%)'}`,
            }}
          />

          {/* Only render crop image when fully grown (stage 4) */}
          {isFullyGrown && cropData && getFullItem({ name: cropData.item }) && (
            <>
              {/* Glow mask behind the crop - duplicate image with blur */}
              <Box
                sx={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: '60%',
                  height: '60%',
                  zIndex: 2,
                  filter: 'blur(12px) brightness(1.5)',
                  opacity: 0.8,
                  animation: 'glowPulse 2s ease-in-out infinite',
                  '@keyframes glowPulse': {
                    '0%, 100%': {
                      opacity: 0.6,
                      filter: 'blur(12px) brightness(1.5)',
                    },
                    '50%': {
                      opacity: 1,
                      filter: 'blur(15px) brightness(2)',
                    },
                  },
                }}
                aria-hidden="true"
              >
                <Box
                  component="img"
                  src={getFullItem({ name: cropData.item })!.icon}
                  alt=""
                  sx={{
                    maxWidth: '100%',
                    maxHeight: '100%',
                    objectFit: 'contain',
                    pointerEvents: 'none',
                  }}
                />
              </Box>

              {/* Actual crop image */}
              <Box
                sx={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: '60%',
                  height: '60%',
                  zIndex: 3,
                  '@keyframes cropBurst': {
                    '0%': {
                      transform: 'translate(-50%, -50%) scale(1)',
                      opacity: 1,
                    },
                    '50%': {
                      transform: 'translate(-50%, -50%) scale(1.8)',
                      opacity: 0.8,
                    },
                    '100%': {
                      transform: 'translate(-50%, -50%) scale(0.2)',
                      opacity: 0,
                    },
                  },
                }}
                aria-hidden="true"
                style={{
                  animation: isBursting ? 'cropBurst 0.2s ease-out forwards' : 'none',
                }}
              >
                <Box
                  component="img"
                  src={getFullItem({ name: cropData.item })!.icon}
                  alt=""
                  sx={{
                    maxWidth: '100%',
                    maxHeight: '100%',
                    objectFit: 'contain',
                    pointerEvents: 'none',
                  }}
                />
              </Box>

              {/* Small blinking sparkles around the crop */}
              {[
                { x: '15%', y: '20%', delay: 0 },
                { x: '85%', y: '25%', delay: 0.3 },
                { x: '20%', y: '80%', delay: 0.6 },
                { x: '80%', y: '75%', delay: 0.9 },
                { x: '50%', y: '10%', delay: 1.2 },
                { x: '10%', y: '50%', delay: 1.5 },
                { x: '90%', y: '50%', delay: 1.8 },
                { x: '50%', y: '90%', delay: 2.1 },
              ].map((sparkle, idx) => (
                <Box
                  key={`sparkle-${idx}`}
                  aria-hidden="true"
                  sx={{
                    position: 'absolute',
                    transform: 'translate(-50%, -50%)',
                    width: '3px',
                    height: '3px',
                    pointerEvents: 'none',
                    zIndex: 4,
                  }}
                  style={{
                    left: sparkle.x,
                    top: sparkle.y,
                  }}
                >
                  {/* Four-pointed star sparkle */}
                  <Box
                    sx={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      width: '8px',
                      height: '8px',
                      transform: 'translate(-50%, -50%)',
                      opacity: 0,
                      '&::before, &::after': {
                        content: '""',
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        background: 'linear-gradient(90deg, transparent, #FFD700, transparent)',
                        boxShadow: '0 0 4px #FFD700',
                      },
                      '&::before': {
                        width: '8px',
                        height: '1.5px',
                        transform: 'translate(-50%, -50%)',
                      },
                      '&::after': {
                        width: '1.5px',
                        height: '8px',
                        transform: 'translate(-50%, -50%)',
                      },
                      '@keyframes afnm-harvestgridtile-7-animation-0': {
                        '0%, 100%': {
                          opacity: 0,
                          transform: 'translate(-50%, -50%) scale(0.5) rotate(0deg)',
                        },
                        '50%': {
                          opacity: 1,
                          transform: 'translate(-50%, -50%) scale(1) rotate(180deg)',
                        },
                      },
                    }}
                    style={{
                      animation: 'afnm-harvestgridtile-7-animation-0 2.4s ease-in-out infinite',
                      animationDelay: `${sparkle.delay}s`,
                    }}
                  />
                </Box>
              ))}
            </>
          )}
        </>
      )}

      {/* Render device if present */}
      {hasDevice &&
        (() => {
          const deviceItem = getFullItem(hasDevice.item) as DeviceItem;
          if (!deviceItem || deviceItem.kind !== 'device') return null;

          // Check if this is a harvester for floating animation
          const isHarvester = deviceItem.deviceEffects.some(
            (effect) => effect.type === 'harvester',
          );

          return (
            <>
              {/* Device animations (pulses) */}
              <DeviceAnimations device={deviceItem} col={col} row={row} baseZIndex={2} />

              {/* Static container for device */}
              <Box
                role={hasDevice.storage?.length && onDeviceClick ? 'button' : undefined}
                tabIndex={hasDevice.storage?.length && onDeviceClick ? 0 : undefined}
                aria-label={t('Collect stored items')}
                onClick={(e) => {
                  if (hasDevice.storage && hasDevice.storage.length > 0 && onDeviceClick) {
                    e.stopPropagation();
                    onDeviceClick(col, row);
                  }
                }}
                sx={{
                  position: 'absolute',
                  bottom: '0%',
                  right: '0%',
                  width: '100%',
                  height: '100%',
                  transform: 'scale(0.8)',
                  zIndex: 5,
                  '&:where([data-afnm-harvestgridtile-style-10-0="true"]):hover': {
                    transform: 'scale(0.9)',
                  },
                }}
                style={{
                  cursor: hasDevice.storage && hasDevice.storage.length > 0 ? 'pointer' : 'default',
                }}
                data-afnm-harvestgridtile-style-10-0={
                  hasDevice.storage && hasDevice.storage.length > 0 ? 'true' : 'false'
                }
              >
                {/* Device image with harvester animation if applicable */}
                {isHarvester ? (
                  <HarvesterAnimationWrapper
                    col={col}
                    row={row}
                    iconSrc={deviceItem.icon}
                    additionalImageStyle={{
                      filter:
                        hasDevice.storage && hasDevice.storage.length > 0
                          ? 'drop-shadow(0 0 6px rgba(255, 215, 0, 0.8)) drop-shadow(0 0 12px rgba(255, 215, 0, 0.5))'
                          : 'drop-shadow(0 0 4px rgba(0, 0, 0, 0.6))',
                    }}
                  />
                ) : (
                  <Box
                    component="img"
                    src={deviceItem.icon}
                    alt=""
                    aria-hidden="true"
                    sx={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      pointerEvents: 'none',
                    }}
                    style={{
                      filter:
                        hasDevice.storage && hasDevice.storage.length > 0
                          ? 'drop-shadow(0 0 6px rgba(255, 215, 0, 0.8)) drop-shadow(0 0 12px rgba(255, 215, 0, 0.5))'
                          : 'drop-shadow(0 0 4px rgba(0, 0, 0, 0.6))',
                    }}
                  />
                )}
              </Box>

              {/* Golden glow ring for devices with storage */}
              {hasDevice.storage && hasDevice.storage.length > 0 && (
                <>
                  <Box
                    aria-hidden="true"
                    sx={{
                      position: 'absolute',
                      bottom: '5%',
                      right: '5%',
                      width: '70%',
                      height: '70%',
                      zIndex: 4,
                      pointerEvents: 'none',
                      borderRadius: '50%',
                      background:
                        'radial-gradient(circle, rgba(255, 215, 0, 0.3) 0%, transparent 70%)',
                      animation: 'deviceGlowPulse 2s ease-in-out infinite',
                      '@keyframes deviceGlowPulse': {
                        '0%, 100%': {
                          opacity: 0.6,
                          transform: 'scale(1)',
                        },
                        '50%': {
                          opacity: 1,
                          transform: 'scale(1.2)',
                        },
                      },
                    }}
                  />

                  {/* Sparkles for devices with storage */}
                  {[
                    { x: '80%', y: '20%', delay: 0 },
                    { x: '85%', y: '50%', delay: 0.6 },
                    { x: '75%', y: '80%', delay: 1.2 },
                    { x: '95%', y: '35%', delay: 1.8 },
                  ].map((sparkle, idx) => (
                    <Box
                      key={`device-sparkle-${idx}`}
                      aria-hidden="true"
                      sx={{
                        position: 'absolute',
                        transform: 'translate(-50%, -50%)',
                        width: '3px',
                        height: '3px',
                        pointerEvents: 'none',
                        zIndex: 6,
                      }}
                      style={{
                        left: sparkle.x,
                        top: sparkle.y,
                      }}
                    >
                      <Box
                        sx={{
                          position: 'absolute',
                          top: '50%',
                          left: '50%',
                          width: '8px',
                          height: '8px',
                          transform: 'translate(-50%, -50%)',
                          opacity: 0,
                          '&::before, &::after': {
                            content: '""',
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            background: 'linear-gradient(90deg, transparent, #FFD700, transparent)',
                            boxShadow: '0 0 4px #FFD700',
                          },
                          '&::before': {
                            width: '8px',
                            height: '1.5px',
                            transform: 'translate(-50%, -50%)',
                          },
                          '&::after': {
                            width: '1.5px',
                            height: '8px',
                            transform: 'translate(-50%, -50%)',
                          },
                          '@keyframes afnm-harvestgridtile-14-animation-0': {
                            '0%, 100%': {
                              opacity: 0,
                              transform: 'translate(-50%, -50%) scale(0.5) rotate(0deg)',
                            },
                            '50%': {
                              opacity: 1,
                              transform: 'translate(-50%, -50%) scale(1) rotate(180deg)',
                            },
                          },
                        }}
                        style={{
                          animation:
                            'afnm-harvestgridtile-14-animation-0 2.4s ease-in-out infinite',
                          animationDelay: `${sparkle.delay}s`,
                        }}
                      />
                    </Box>
                  ))}
                </>
              )}
            </>
          );
        })()}
    </Box>
  );
};

// Memoized so the harvest grid does not re-render every tile on unrelated
// screen state changes. Handler props are passed as stable references.
export const HarvestGridTile = memo(HarvestGridTileInner);
