import { Box } from '@mui/material';
import { LocationHerbFieldState } from '../../types/reduxState';
import { PlantGridTile } from './PlantGridTile';
import { HarvestGridTile } from './HarvestGridTile';
import { DependencyLines } from './DependencyLines';
import { DecorativeBorder } from './DecorativeBorder';
import { GRID_GAP } from './constants';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { herbGardenGrid } from '../../data/tutorial/tutorialIds';
import { t } from '../../util/translation';

import dirtFloating from '../../assets/screens/herbField/dirt-background.png';

interface HerbGardenGridProps {
  mode: 'harvest' | 'plant';
  herbField: LocationHerbFieldState;
  gridSize: number;
  gridBounds: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  };
  GRID_COLS: number;
  GRID_ROWS: number;
  gridContainerRef: React.RefObject<HTMLDivElement | null>;
  isTileUnlocked: (x: number, y: number) => boolean;
  liftedFromGrid: { x: number; y: number } | null;
  hoveredTile: { x: number; y: number } | null;
  hoveredDevice: { x: number; y: number } | null;
  isLifting: boolean;
  isLiftingDevice: boolean;
  onTileClick: (e: React.MouseEvent, x: number, y: number) => void;
  quickRemoveClick: (e: React.MouseEvent, x: number, y: number) => void;
  onRemoveCrop: (x: number, y: number) => void;
  onDeviceClick: (x: number, y: number) => void;
  setHoveredTile: (tile: { x: number; y: number } | null) => void;
  setHoveredDevice: (tile: { x: number; y: number } | null) => void;
  onHarvest?: (col: number, row: number) => void;
  onCancelLift?: () => void;
}

export const HerbGardenGrid: React.FC<HerbGardenGridProps> = ({
  mode,
  herbField,
  gridSize,
  gridBounds,
  GRID_COLS,
  GRID_ROWS,
  gridContainerRef,
  isTileUnlocked,
  liftedFromGrid,
  hoveredTile,
  hoveredDevice,
  isLifting,
  isLiftingDevice,
  onTileClick,
  quickRemoveClick,
  onRemoveCrop: _onRemoveCrop,
  onDeviceClick,
  setHoveredTile,
  setHoveredDevice,
  onHarvest,
  onCancelLift,
}) => {
  const maxDimension = Math.max(GRID_COLS, GRID_ROWS);
  const totalGapSize = GRID_GAP * (maxDimension - 1);
  const tileSize = (gridSize - totalGapSize) / maxDimension;

  const renderGrid = () => {
    const tiles: React.ReactNode[] = [];

    // Index tiles by position once, so each cell is an O(1) lookup instead of a
    // linear scan of the whole grid (previously O(cells^2) per render).
    const tileByPos = new Map<string, NonNullable<typeof herbField.cropGrid>[number]>();
    herbField.cropGrid?.forEach((t) => tileByPos.set(`${t.x},${t.y}`, t));

    for (let row = gridBounds.minY; row <= gridBounds.maxY; row++) {
      for (let col = gridBounds.minX; col <= gridBounds.maxX; col++) {
        const gridTile = tileByPos.get(`${col},${row}`);
        const hasCrop = gridTile?.crop;
        const isLifted = liftedFromGrid?.x === col && liftedFromGrid?.y === row;
        const isUnlocked = isTileUnlocked(col, row);

        const left = (col - gridBounds.minX) * (tileSize + GRID_GAP);
        const top = (row - gridBounds.minY) * (tileSize + GRID_GAP);

        // Get pre-calculated device boosts from crop
        const boosts = {
          growthBoost: hasCrop?.growthBoost || 0,
          yieldBoost: hasCrop?.yieldBoost || 0,
        };

        if (mode === 'harvest') {
          // Only render tiles that have crops or devices in harvest mode
          if (!hasCrop && !gridTile?.device) continue;

          tiles.push(
            <HarvestGridTile
              key={`${col}-${row}`}
              col={col}
              row={row}
              left={left}
              top={top}
              tileSize={tileSize}
              hasCrop={hasCrop}
              hasDevice={gridTile?.device}
              onHarvest={onHarvest}
              onDeviceClick={onDeviceClick}
            />,
          );
        } else {
          // Plant mode - render all unlocked tiles.
          // Handlers are passed as stable references (col/row bound inside the
          // memoized tile) so hover/lift/placement don't re-render every tile.
          tiles.push(
            <PlantGridTile
              key={`${col}-${row}`}
              col={col}
              row={row}
              left={left}
              top={top}
              tileSize={tileSize}
              isUnlocked={isUnlocked}
              hasCrop={hasCrop}
              hasDevice={gridTile?.device}
              growthBoost={boosts.growthBoost}
              yieldBoost={boosts.yieldBoost}
              isLifted={isLifted}
              isLifting={isLifting}
              isLiftingDevice={isLiftingDevice}
              onTileClick={onTileClick}
              onQuickRemove={quickRemoveClick}
              onHoverTile={setHoveredTile}
              onHoverDevice={setHoveredDevice}
              onDeviceStorageClick={onDeviceClick}
            />,
          );
        }
      }
    }

    return tiles;
  };

  return (
    <Box
      aria-label={t('Herb garden grid in {mode} mode', {
        mode: mode === 'plant' ? t('Plant', undefined, 'verb') : t('Harvest'),
      })}
      role="application"
      onClick={(e) => {
        // If clicking outside grid tiles (on background), cancel lift in plant mode
        // Check if the click is NOT on a grid tile by checking if target has no data-grid-tile attribute
        const target = e.target as HTMLElement;
        const isGridTile = target.closest('[data-grid-tile="true"]');

        if (mode === 'plant' && isLifting && onCancelLift && !isGridTile) {
          e.stopPropagation();
          onCancelLift();
        }
      }}
      sx={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
      }}
      style={{
        background: `url(${dirtFloating}) center/100% 100% no-repeat`,
      }}
    >
      <DecorativeBorder>
        <TutorialWrapper elementId={herbGardenGrid}>
          <Box
            ref={gridContainerRef}
            role="grid"
            aria-label={t('{cols} by {rows} herb garden plot', {
              cols: GRID_COLS,
              rows: GRID_ROWS,
            })}
            sx={{
              flexGrow: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '100px',
              position: 'relative',
            }}
          >
            <Box
              sx={{
                position: 'absolute',
              }}
              style={{
                width: `${gridSize}px`,
                height: `${gridSize}px`,
              }}
            >
              <Box
                sx={{
                  width: '100%',
                  height: '100%',
                  position: 'relative',
                }}
              >
                {/* SVG overlay for dependency lines - only in plant mode */}
                {/* Lines are rendered first (below tiles) but above dirt background */}
                {mode === 'plant' && gridSize > 0 && (
                  <svg
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      pointerEvents: 'none',
                      zIndex: 2,
                    }}
                  >
                    <DependencyLines
                      herbField={herbField}
                      tileSize={tileSize}
                      gap={GRID_GAP}
                      gridBounds={gridBounds}
                      hoveredTile={hoveredTile}
                    />
                  </svg>
                )}

                {/* Device area of effect overlay when hovered or lifting */}
                {gridSize > 0 &&
                  (() => {
                    // Show AoE at hoveredDevice (when hovering over a placed device)
                    // OR at hoveredTile (when lifting a device and hovering over a tile to place it)
                    const devicePosition =
                      isLiftingDevice && hoveredTile ? hoveredTile : hoveredDevice;

                    if (!devicePosition) return null;

                    return (
                      <>
                        {(() => {
                          // Get all 8 adjacent tiles for the device position
                          const adjacentPositions = [
                            { x: devicePosition.x - 1, y: devicePosition.y }, // left
                            { x: devicePosition.x + 1, y: devicePosition.y }, // right
                            { x: devicePosition.x, y: devicePosition.y - 1 }, // top
                            { x: devicePosition.x, y: devicePosition.y + 1 }, // bottom
                            {
                              x: devicePosition.x - 1,
                              y: devicePosition.y - 1,
                            }, // top-left
                            {
                              x: devicePosition.x + 1,
                              y: devicePosition.y - 1,
                            }, // top-right
                            {
                              x: devicePosition.x - 1,
                              y: devicePosition.y + 1,
                            }, // bottom-left
                            {
                              x: devicePosition.x + 1,
                              y: devicePosition.y + 1,
                            }, // bottom-right
                          ];

                          return adjacentPositions.map((pos, idx) => {
                            // Check if this position is in the visible grid
                            if (
                              pos.x < gridBounds.minX ||
                              pos.x > gridBounds.maxX ||
                              pos.y < gridBounds.minY ||
                              pos.y > gridBounds.maxY
                            ) {
                              return null;
                            }

                            const left = (pos.x - gridBounds.minX) * (tileSize + GRID_GAP);
                            const top = (pos.y - gridBounds.minY) * (tileSize + GRID_GAP);

                            return (
                              <Box
                                key={`device-aoe-${idx}`}
                                aria-hidden="true"
                                sx={{
                                  position: 'absolute',
                                  borderRadius: '6px',
                                  border: '2px solid rgba(255, 215, 0, 0.6)',
                                  background: 'rgba(255, 215, 0, 0.15)',
                                  pointerEvents: 'none',
                                  zIndex: 3,
                                  animation: 'deviceAoeBlink 1.5s ease-in-out infinite',
                                  '@keyframes deviceAoeBlink': {
                                    '0%, 100%': {
                                      opacity: 0.3,
                                    },
                                    '50%': {
                                      opacity: 0.7,
                                    },
                                  },
                                }}
                                style={{
                                  left: `${left}px`,
                                  top: `${top}px`,
                                  width: `${tileSize}px`,
                                  height: `${tileSize}px`,
                                }}
                              />
                            );
                          });
                        })()}
                      </>
                    );
                  })()}

                {renderGrid()}
              </Box>
            </Box>
          </Box>
        </TutorialWrapper>
      </DecorativeBorder>
    </Box>
  );
};
