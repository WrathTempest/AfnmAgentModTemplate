import { cssVariableStyle } from '../../util/inlineStyles';
import { Box, Avatar, Typography, useTheme } from '@mui/material';
import { memo } from 'react';
import { getFullItem } from '../../util/getFullItem';
import { soilConditionMap } from '../../data/crops/soilConditions';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { DeviceTooltip } from '../../components/tooltip/DeviceTooltip';
import { DeviceItem, ItemDesc } from '../../types/item';
import { CropReference } from '../../types/reduxState';
import { getCropByRef } from '../../util/getCropByRef';
import { DeviceAnimations, HarvesterAnimationWrapper } from './DeviceAnimations';
import { ConnectedCropTooltip } from './ConnectedCropTooltip';
import { GRID_GAP } from './constants';
import { t } from '../../util/translation';

import dirtFloating from '../../assets/screens/herbField/dirt-background.png';
import dirt4 from '../../assets/screens/herbField/dirt-4.png';

// Show a boost as a compact multiplier (base 1) so it stays ~4 characters at any
// magnitude: +50% -> "x1.5", +900% -> "x10", +8900% -> "x90", huge -> "x1.2k".
const formatMultiplier = (boost: number): string => {
  const m = 1 + boost;
  if (m < 10) return `x${m.toFixed(1)}`;
  if (m < 1000) return `x${Math.round(m)}`;
  if (m < 1_000_000) return `x${+(m / 1000).toFixed(1)}k`;
  return `x${+(m / 1_000_000).toFixed(1)}M`;
};

interface PlantGridTileProps {
  col: number;
  row: number;
  left: number;
  top: number;
  tileSize: number;
  isUnlocked: boolean;
  hasCrop:
    | {
        cropRef: CropReference;
        growthDays: number;
        infusionCount: number;
        isValid: boolean;
      }
    | undefined;
  hasDevice?:
    | {
        item: ItemDesc;
        daysSinceLastHarvest: number;
        storage?: Array<{ name: string; stacks: number }>;
      }
    | undefined;
  growthBoost: number;
  yieldBoost: number;
  isLifted: boolean;
  isLifting: boolean;
  isLiftingDevice: boolean;
  // Stable handlers (identity constant across renders) so this tile can be
  // memoized. col/row are bound internally rather than via per-tile closures.
  onTileClick: (e: React.MouseEvent, col: number, row: number) => void;
  onQuickRemove: (e: React.MouseEvent, col: number, row: number) => void;
  onHoverTile: (tile: { x: number; y: number } | null) => void;
  onHoverDevice: (tile: { x: number; y: number } | null) => void;
  onDeviceStorageClick: (col: number, row: number) => void;
}

const PlantGridTileInner: React.FC<PlantGridTileProps> = ({
  col,
  row,
  left,
  top,
  tileSize,
  isUnlocked,
  hasCrop,
  hasDevice,
  growthBoost,
  yieldBoost,
  isLifted,
  isLifting,
  isLiftingDevice,
  onTileClick,
  onQuickRemove,
  onHoverTile,
  onHoverDevice,
  onDeviceStorageClick,
}) => {
  const isValid = hasCrop ? hasCrop.isValid : true;
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';

  // Look up the crop data if we have a crop
  const cropData = hasCrop ? getCropByRef(hasCrop.cropRef) : undefined;

  // Generate accessible label for the tile
  const getTileLabel = (): string => {
    if (!isUnlocked) {
      return t('Locked tile at position {col}, {row}', { col, row });
    }

    if (hasCrop && cropData) {
      const fullItem = getFullItem({ name: cropData.item });
      const statusParts: string[] = [];

      statusParts.push(t('Crop tile at position {col}, {row}', { col, row }));
      statusParts.push(t('Growing {name}', { name: fullItem?.name || cropData.item }));

      if (cropData.cost) {
        statusParts.push(t('Requires {cost}', { cost: cropData.cost }));
      }
      if (cropData.change) {
        statusParts.push(t('Produces {change}', { change: cropData.change }));
      }
      if (growthBoost > 0) {
        statusParts.push(
          t('Growth boost: {percent}%', {
            percent: Math.round(growthBoost * 100),
          }),
        );
      }
      if (yieldBoost > 0) {
        statusParts.push(
          t('Yield boost: {percent}%', {
            percent: Math.round(yieldBoost * 100),
          }),
        );
      }
      if (!hasCrop.isValid) {
        statusParts.push(t('Invalid placement'));
      }

      return statusParts.join(', ');
    }

    if (hasDevice) {
      const fullItem = getFullItem(hasDevice.item);
      const statusParts: string[] = [];

      statusParts.push(t('Device tile at position {col}, {row}', { col, row }));
      statusParts.push(t('Placed {name}', { name: fullItem?.name || hasDevice.item.name }));

      if (hasDevice.storage && hasDevice.storage.length > 0) {
        const totalStacks = hasDevice.storage.reduce((sum, item) => sum + item.stacks, 0);
        statusParts.push(
          t('Storage contains {count} [[{count} | 1 : item | items]]', {
            count: totalStacks,
          }),
        );
      }

      return statusParts.join(', ');
    }

    return t('Empty tile at position {col}, {row}', { col, row });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isUnlocked) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onTileClick(e as unknown as React.MouseEvent, col, row);
    } else if (
      e.key === 'ArrowUp' ||
      e.key === 'ArrowDown' ||
      e.key === 'ArrowLeft' ||
      e.key === 'ArrowRight'
    ) {
      e.preventDefault();
      let nextCol = col;
      let nextRow = row;
      if (e.key === 'ArrowUp') nextRow--;
      else if (e.key === 'ArrowDown') nextRow++;
      else if (e.key === 'ArrowLeft') nextCol--;
      else if (e.key === 'ArrowRight') nextCol++;

      const nextTile = document.querySelector(
        `[data-grid-tile="true"][data-col="${nextCol}"][data-row="${nextRow}"]`,
      );
      if (nextTile instanceof HTMLElement) {
        nextTile.focus();
      }
    }
  };

  return (
    <Box
      key={`${col}-${row}`}
      data-grid-tile="true"
      data-col={col}
      data-row={row}
      role={isUnlocked ? 'button' : undefined}
      tabIndex={isUnlocked ? 0 : undefined}
      aria-label={getTileLabel()}
      aria-pressed={isLifted}
      aria-disabled={!isUnlocked}
      onClick={isUnlocked ? (e) => onTileClick(e, col, row) : undefined}
      onMouseDown={isUnlocked ? (e) => onQuickRemove(e, col, row) : undefined}
      onKeyDown={isUnlocked ? handleKeyDown : undefined}
      onMouseEnter={isUnlocked ? () => onHoverTile({ x: col, y: row }) : undefined}
      onFocus={isUnlocked ? () => onHoverTile({ x: col, y: row }) : undefined}
      onMouseLeave={isUnlocked ? () => onHoverTile(null) : undefined}
      sx={{
        position: 'absolute',
        borderRadius: '6px',
        background: 'transparent',
        transition: 'border-color 0.25s ease, box-shadow 0.25s ease',
        overflow: 'hidden',
        '&:where([data-afnm-plantgridtile-style-1-0="true"]):hover': {
          borderColor: 'var(--afnm-selector-plantgridtile-0-0)',
          boxShadow: 'var(--afnm-selector-plantgridtile-0-1)',
        },
        '&:focus-visible': { outline: 'none' },
        boxShadow: 'var(--afnm-cascade-plantgridtile-0-0)',
      }}
      style={cssVariableStyle({
        '--afnm-selector-plantgridtile-0-0': isDarkMode
          ? 'rgba(120, 90, 60, 1)'
          : 'rgba(200, 170, 130, 0.8)',
        '--afnm-selector-plantgridtile-0-1': isDarkMode
          ? '0 4px 10px rgba(0, 0, 0, 0.6)'
          : '0 4px 10px rgba(0, 0, 0, 0.2)',
        ...cssVariableStyle({
          left: `${left}px`,
          top: `${top}px`,
          width: `${tileSize}px`,
          height: `${tileSize}px`,
          border: isUnlocked
            ? isDarkMode
              ? '3px solid rgba(80, 60, 40, 0.8)'
              : '3px solid rgba(160, 130, 90, 0.6)'
            : isDarkMode
              ? '3px solid rgba(50, 50, 50, 0.8)'
              : '3px solid rgba(120, 120, 120, 0.5)',
          '--afnm-cascade-plantgridtile-0-0': isUnlocked
            ? isDarkMode
              ? '0 2px 6px rgba(0, 0, 0, 0.5)'
              : '0 2px 6px rgba(0, 0, 0, 0.15)'
            : isDarkMode
              ? '0 2px 4px rgba(0, 0, 0, 0.3)'
              : '0 2px 4px rgba(0, 0, 0, 0.1)',
          opacity: isLifted ? 0.5 : isUnlocked ? 1 : 0.35,
          filter:
            !isValid && hasCrop
              ? 'grayscale(70%) brightness(0.7)'
              : isUnlocked
                ? 'none'
                : 'grayscale(100%)',
          cursor: isUnlocked ? 'pointer' : 'default',
        }),
      })}
      data-afnm-plantgridtile-style-1-0={isUnlocked ? 'true' : 'false'}
    >
      {/* Dirt base background */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'transparent',
          zIndex: 0,
        }}
      />

      {/* Base dirt background */}
      <Box
        component="img"
        src={dirtFloating}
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
        }}
        style={{
          opacity: isUnlocked ? 1 : 0.4,
        }}
      />

      {/* Growth stage 4 overlay for planted crops in plant mode */}
      {hasCrop && (
        <Box
          component="img"
          src={dirt4}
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
          }}
        />
      )}

      {/* Crop if present - always show with stage 4 dirt in plant mode */}
      {/* Lines appear at z-index 2 (from HerbGardenGrid SVG overlay) */}
      {hasCrop && cropData && (
        <>
          <GameTooltip
            disabled={isLifting}
            provider={() => (
              <ConnectedCropTooltip
                cropRef={hasCrop.cropRef}
                growthBoost={growthBoost}
                yieldBoost={yieldBoost}
                showEffectPreview={true}
                showItemPreview={false}
              />
            )}
          >
            <Box
              id="crop"
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: '60%',
                height: '60%',
                pointerEvents: 'fall',
                zIndex: 4,
              }}
            >
              <Box
                component="img"
                src={getFullItem({ name: cropData.item })!.icon}
                alt=""
                aria-hidden="true"
                sx={{
                  maxWidth: '100%',
                  maxHeight: '100%',
                  objectFit: 'contain',
                  pointerEvents: 'none',
                }}
              />
            </Box>
          </GameTooltip>

          {/* Device boost indicators as a compact multiplier row at the bottom.
              Each pill is ~4 characters (e.g. "⚡x5.3"), so both fit side by side
              without covering the crop in the centre. */}
          {(growthBoost > 0 || yieldBoost > 0) && (
            <Box
              sx={{
                position: 'absolute',
                bottom: '2px',
                left: '50%',
                transform: 'translateX(-50%)',
                display: 'flex',
                gap: '3px',
                pointerEvents: 'none',
                zIndex: 5,
              }}
            >
              {growthBoost > 0 && (
                <Box
                  sx={{
                    backgroundColor: 'rgba(34, 197, 94, 0.9)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    borderRadius: '4px',
                    padding: '1px 3px',
                    display: 'flex',
                    alignItems: 'center',
                    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.6)',
                  }}
                >
                  <Typography
                    sx={{
                      color: '#fff',
                      fontWeight: 'bold',
                      lineHeight: 1,
                      whiteSpace: 'nowrap',
                      textShadow: '0 1px 2px rgba(0, 0, 0, 0.8)',
                    }}
                    style={{
                      fontSize: tileSize > 80 ? '13px' : '11px',
                    }}
                  >
                    {formatMultiplier(growthBoost)}
                  </Typography>
                </Box>
              )}

              {yieldBoost > 0 && (
                <Box
                  sx={{
                    backgroundColor: 'rgba(59, 130, 246, 0.9)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    borderRadius: '4px',
                    padding: '1px 3px',
                    display: 'flex',
                    alignItems: 'center',
                    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.6)',
                  }}
                >
                  <Typography
                    sx={{
                      color: '#fff',
                      fontWeight: 'bold',
                      lineHeight: 1,
                      whiteSpace: 'nowrap',
                      textShadow: '0 1px 2px rgba(0, 0, 0, 0.8)',
                    }}
                    style={{
                      fontSize: tileSize > 80 ? '13px' : '11px',
                    }}
                  >
                    {formatMultiplier(yieldBoost)}
                  </Typography>
                </Box>
              )}
            </Box>
          )}
        </>
      )}

      {/* Device if present */}
      {hasDevice &&
        getFullItem(hasDevice.item) &&
        (() => {
          const deviceItem = getFullItem(hasDevice.item) as DeviceItem;
          if (deviceItem?.kind !== 'device') return null;

          const universalSoilEffect = deviceItem.deviceEffects.find(
            (effect) => effect.type === 'universalSoil',
          );
          const soilConditions = universalSoilEffect?.soilConditions || [];

          // Check if this is a harvester for floating animation
          const isHarvester = deviceItem.deviceEffects.some(
            (effect) => effect.type === 'harvester',
          );

          return (
            <>
              {/* Device animations (pulses and floating wrapper) */}
              <DeviceAnimations
                device={deviceItem}
                col={col}
                row={row}
                baseZIndex={2}
                tileSize={tileSize}
                gap={GRID_GAP}
              />

              <GameTooltip
                disabled={isLifting}
                provider={() => <DeviceTooltip device={deviceItem} />}
              >
                <Box
                  role={hasDevice.storage?.length ? 'button' : undefined}
                  tabIndex={hasDevice.storage?.length ? 0 : undefined}
                  aria-label={t('Collect stored items')}
                  onClick={
                    hasDevice.storage && hasDevice.storage.length > 0
                      ? (e) => {
                          e.stopPropagation();
                          onDeviceStorageClick(col, row);
                        }
                      : undefined
                  }
                  onMouseEnter={
                    !isLiftingDevice
                      ? () => onHoverDevice({ x: col, y: row })
                      : () => onHoverDevice(null)
                  }
                  onMouseLeave={() => onHoverDevice(null)}
                  sx={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: '100%',
                    height: '100%',
                    cursor: 'pointer',
                    border: '3px solid #A67C52',
                    borderRadius: '8px',
                    background:
                      'linear-gradient(135deg, rgba(139, 115, 85, 0.3), rgba(212, 175, 55, 0.3))',
                    boxShadow: 'var(--afnm-plantgridtile-16-0)',
                    zIndex: 4,
                    pointerEvents: 'auto',
                    '&:hover': {
                      boxShadow:
                        '0 0 30px rgba(255, 215, 0, 0.7), inset 0 0 20px rgba(0, 0, 0, 0.4)',
                    },
                  }}
                  style={cssVariableStyle({
                    '--afnm-plantgridtile-16-0':
                      hasDevice.storage && hasDevice.storage.length > 0
                        ? '0 0 30px rgba(255, 215, 0, 0.8), inset 0 0 15px rgba(0, 0, 0, 0.3)'
                        : '0 0 20px rgba(212, 175, 55, 0.5), inset 0 0 15px rgba(0, 0, 0, 0.3)',
                  })}
                >
                  {/* Device image with harvester animation if applicable */}
                  {isHarvester ? (
                    <HarvesterAnimationWrapper col={col} row={row} iconSrc={deviceItem.icon} />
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
                        width: 'calc(100% - 16px)',
                        height: 'calc(100% - 16px)',
                        objectFit: 'contain',
                        pointerEvents: 'none',
                      }}
                    />
                  )}
                  {/* Storage indicator badge for harvesters */}
                  {hasDevice.storage && hasDevice.storage.length > 0 && (
                    <Box
                      sx={{
                        position: 'absolute',
                        bottom: '-6px',
                        right: '-6px',
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        backgroundColor: '#FFD700',
                        border: '2px solid rgba(0, 0, 0, 0.8)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.6)',
                        pointerEvents: 'none',
                      }}
                    >
                      <Typography
                        sx={{
                          color: '#000',
                          fontSize: '11px',
                          fontWeight: 'bold',
                          lineHeight: 1,
                          textShadow: '0 1px 1px rgba(255, 255, 255, 0.5)',
                        }}
                      >
                        {hasDevice.storage.reduce((sum, item) => sum + item.stacks, 0)}
                      </Typography>
                    </Box>
                  )}
                </Box>
              </GameTooltip>

              {/* Provided soil conditions - displayed at bottom of device */}
              {soilConditions.length > 0 && (
                <Box
                  sx={{
                    position: 'absolute',
                    bottom: '2px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '2px',
                    justifyContent: 'center',
                    maxWidth: '90%',
                    pointerEvents: 'none',
                    zIndex: 5,
                  }}
                >
                  {soilConditions.map((conditionName) => {
                    const condition = soilConditionMap[conditionName];
                    if (!condition) return null;

                    return (
                      <Box
                        key={conditionName}
                        sx={{
                          position: 'relative',
                          display: 'inline-block',
                        }}
                      >
                        <Avatar
                          src={condition.icon}
                          sx={{
                            border: '1.5px solid rgba(100, 220, 100, 0.9)',
                            backgroundColor: 'rgba(20, 80, 30, 0.85)',
                            boxShadow:
                              '0 0 8px rgba(100, 220, 100, 0.6), 0 2px 4px rgba(0, 0, 0, 0.6)',
                          }}
                          alt={t('Provides {condition}', {
                            condition: conditionName,
                          })}
                          style={{
                            width: tileSize > 80 ? '22px' : '18px',
                            height: tileSize > 80 ? '22px' : '18px',
                          }}
                        />
                        {/* Plus badge */}
                        <Box
                          sx={{
                            position: 'absolute',
                            bottom: '-3px',
                            right: '-3px',
                            width: '12px',
                            height: '12px',
                            borderRadius: '50%',
                            backgroundColor: '#22C55E',
                            border: '1.5px solid rgba(0, 0, 0, 0.8)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.6)',
                          }}
                        >
                          <Typography
                            sx={{
                              color: 'white',
                              fontSize: '9px',
                              fontWeight: 'bold',
                              lineHeight: 1,
                              textShadow: '0 1px 2px rgba(0, 0, 0, 0.8)',
                            }}
                          >
                            +
                          </Typography>
                        </Box>
                      </Box>
                    );
                  })}
                </Box>
              )}
            </>
          );
        })()}

      {/* Consumption indicator - top left with minus badge */}
      {hasCrop && cropData && cropData.cost && (
        <Box
          sx={{
            position: 'absolute',
            top: '4px',
            left: '4px',
            pointerEvents: 'none',
            zIndex: 5,
          }}
        >
          <Box
            sx={{
              position: 'relative',
              display: 'inline-block',
            }}
          >
            <Avatar
              src={soilConditionMap[cropData.cost].icon}

              alt={t('Consumes {cost}', { cost: cropData.cost })}
              style={{
                width: tileSize > 80 ? '30px' : '24px',
                height: tileSize > 80 ? '30px' : '24px',
                border: isValid
                  ? '2px solid rgba(255, 140, 0, 0.9)'
                  : '2px solid rgba(220, 50, 50, 0.9)',
                backgroundColor: isValid ? 'rgba(80, 50, 20, 0.85)' : 'rgba(80, 20, 20, 0.85)',
                boxShadow: isValid
                  ? '0 0 12px rgba(255, 140, 0, 0.6), 0 2px 6px rgba(0, 0, 0, 0.6)'
                  : '0 0 12px rgba(220, 50, 50, 0.6), 0 2px 6px rgba(0, 0, 0, 0.6)',
              }}
            />
            {/* Minus badge */}
            <Box
              sx={{
                position: 'absolute',
                bottom: '-4px',
                right: '-4px',
                width: '16px',
                height: '16px',
                borderRadius: '50%',
                border: '2px solid rgba(0, 0, 0, 0.8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.6)',
              }}
              style={{
                backgroundColor: isValid ? '#FF8C00' : '#EF4444',
              }}
            >
              <Typography
                sx={{
                  color: 'white',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  lineHeight: 1,
                  textShadow: '0 1px 2px rgba(0, 0, 0, 0.8)',
                }}
              >
                −
              </Typography>
            </Box>
          </Box>
        </Box>
      )}

      {/* Production indicator - top right with plus badge */}
      {hasCrop && cropData && cropData.change && (
        <Box
          sx={{
            position: 'absolute',
            top: '4px',
            right: '4px',
            pointerEvents: 'none',
            zIndex: 5,
          }}
        >
          <Box
            sx={{
              position: 'relative',
              display: 'inline-block',
            }}
          >
            <Avatar
              src={soilConditionMap[cropData.change].icon}

              alt={t('Produces {change}', { change: cropData.change })}
              style={{
                width: tileSize > 80 ? '30px' : '24px',
                height: tileSize > 80 ? '30px' : '24px',
                border: isValid
                  ? '2px solid rgba(100, 220, 100, 0.9)'
                  : '2px solid rgba(220, 50, 50, 0.9)',
                backgroundColor: isValid ? 'rgba(20, 80, 30, 0.85)' : 'rgba(80, 20, 20, 0.85)',
                boxShadow: isValid
                  ? '0 0 12px rgba(100, 220, 100, 0.6), 0 2px 6px rgba(0, 0, 0, 0.6)'
                  : '0 0 12px rgba(220, 50, 50, 0.6), 0 2px 6px rgba(0, 0, 0, 0.6)',
              }}
            />
            {/* Plus badge */}
            <Box
              sx={{
                position: 'absolute',
                bottom: '-4px',
                right: '-4px',
                width: '16px',
                height: '16px',
                borderRadius: '50%',
                border: '2px solid rgba(0, 0, 0, 0.8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.6)',
              }}
              style={{
                backgroundColor: isValid ? '#22C55E' : '#EF4444',
              }}
            >
              <Typography
                sx={{
                  color: 'white',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  lineHeight: 1,
                  textShadow: '0 1px 2px rgba(0, 0, 0, 0.8)',
                }}
              >
                +
              </Typography>
            </Box>
          </Box>
        </Box>
      )}

      {/* Invalid indicator - center overlay */}
      {!isValid && hasCrop && (
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
            zIndex: 6,
          }}
        >
          <Typography
            sx={{
              color: 'rgba(255, 50, 50, 0.95)',
              fontSize: '40px',
              fontWeight: 'bold',
              textShadow: '2px 2px 6px rgba(0, 0, 0, 0.9)',
            }}
          >
            ✕
          </Typography>
        </Box>
      )}

      {/* Lock icon overlay for locked tiles */}
      {!isUnlocked && (
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            color: 'rgba(200, 200, 200, 0.6)',
            fontSize: '32px',
            pointerEvents: 'none',
            zIndex: 5,
          }}
        >
          🔒
        </Box>
      )}
    </Box>
  );
};

// Memoized: with stable handler props and no direct redux subscriptions, a tile
// only re-renders when its own data (crop/device/boosts/lift state) changes.
// This stops the whole-grid re-render storm on hover, lift, and placement.
export const PlantGridTile = memo(PlantGridTileInner);
