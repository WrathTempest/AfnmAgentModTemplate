import { inlineDimension } from '../../util/inlineStyles';
import { Box, Divider, Typography } from '@mui/material';
import React from 'react';
import { DelveSourceGlow } from './DelveSourceGlow';
import { DelveNodeGlow } from './DelveNodeGlow';
import { PillarShardComponent } from '../../components/game/PillarShardComponent';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { FixedGridCell, GridSimulationResult } from '../../types/soulShardDelve';
import { fixedCellToShard } from './soulShardDelveSimulation';
import { t } from '../../util/translation';
import { allDelveRewardPools } from '../../data/soulShardDelve/rewardPools/allDelveRewardPools';

function hashPosKey(posKey: string): number {
  let h = 0;
  for (let i = 0; i < posKey.length; i++) h = (Math.imul(31, h) + posKey.charCodeAt(i)) | 0;
  return Math.abs(h);
}

const rewardPoolList = Object.values(allDelveRewardPools);

interface DelveFixedCellOverlayProps {
  midX: number;
  midY: number;
  xStart: number;
  yStart: number;
  tileSize: number;
  gridSim: GridSimulationResult;
  fixedCells: Record<string, FixedGridCell>;
  /** Future nodes from not-yet-unlocked thresholds, shown as dark previews. */
  inactiveFixedCells: Record<string, FixedGridCell>;
  sourcePower: number;
  /** Called when the player clicks the qither source to insert or swap a carried source. */
  onSourceClick: (clientX: number, clientY: number) => void;
}

export const DelveFixedCellOverlay: React.FC<DelveFixedCellOverlayProps> = ({
  midX,
  midY,
  xStart,
  yStart,
  tileSize,
  gridSim,
  fixedCells,
  inactiveFixedCells,
  sourcePower,
  onSourceClick,
}) => {
  return (
    <>
      {/* Future nodes from locked thresholds: dark, non-interactive previews. */}
      {Object.entries(inactiveFixedCells).map(([posKey, cell]) => {
        const parts = posKey.split('-');
        const x = parseInt(parts[0], 10);
        const y = parseInt(parts[1], 10);
        const shard = fixedCellToShard(posKey, cell);
        return (
          <Box
            key={`inactive-fixed-${posKey}`}
            style={{
              left: (x + midX) * tileSize + xStart,
              top: (y + midY) * tileSize + yStart,
              width: inlineDimension(tileSize),
              height: inlineDimension(tileSize),
            }}
            sx={{
              position: 'absolute',
              pointerEvents: 'none',
              zIndex: 9,
              opacity: 0.8,
              filter: 'grayscale(0.85) brightness(0.5)',
            }}
          >
            <PillarShardComponent
              shard={shard}
              size={tileSize}
              rotation={cell.rotation}
              renderArrows={false}
              activated={false}
              lifted={false}
            />
          </Box>
        );
      })}
      {Object.entries(fixedCells).map(([posKey, cell]) => {
        const parts = posKey.split('-');
        const x = parseInt(parts[0], 10);
        const y = parseInt(parts[1], 10);
        const isSource = cell.isSource;
        const activatedEntry = gridSim.activatedShards.find((a) => a.position === posKey);
        const isActivated = !!activatedEntry;

        if (cell.isNode) {
          const shard = fixedCellToShard(posKey, cell);
          const nodeGlowSize = tileSize * 2.0;
          const nodeGlowOffset = (nodeGlowSize - tileSize) / 2;
          const component = (
            <Box
              style={{
                left: (x + midX) * tileSize + xStart,
                top: (y + midY) * tileSize + yStart,
                width: inlineDimension(tileSize),
                height: inlineDimension(tileSize),
              }}
              sx={{
                position: 'absolute',
                pointerEvents: 'auto',
                zIndex: 10,
                overflow: 'visible',
              }}
            >
              {isActivated && (
                <Box
                  style={{
                    left: -nodeGlowOffset,
                    top: -nodeGlowOffset,
                    width: inlineDimension(nodeGlowSize),
                    height: inlineDimension(nodeGlowSize),
                  }}
                  sx={{
                    position: 'absolute',
                    pointerEvents: 'none',
                    zIndex: 0,
                  }}
                >
                  <DelveNodeGlow size={nodeGlowSize} />
                </Box>
              )}
              <Box
                sx={{
                  position: 'relative',
                  zIndex: 1,
                }}
              >
                <PillarShardComponent
                  shard={shard}
                  size={tileSize}
                  rotation={cell.rotation}
                  renderArrows={false}
                  activated={isActivated}
                  lifted={false}
                />
              </Box>
              {isActivated && (activatedEntry?.power ?? 0) > 0 && (
                <Typography
                  sx={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    color: 'white',
                    fontSize: '130%',
                    fontFamily: 'fancyFont',
                    lineHeight: 1,
                    pointerEvents: 'none',
                    zIndex: 30,
                    textShadow:
                      '0 0 4px cyan, 0 0 8px cyan, -1px 1px 0 black, 1px 1px 0 black, 1px -1px 0 black, -1px -1px 0 black',
                  }}
                >
                  {activatedEntry?.power}
                </Typography>
              )}
            </Box>
          );

          return (
            <GameTooltip
              key={`fixed-${posKey}`}
              provider={() => {
                const nodePower = activatedEntry?.power ?? 0;
                const threshold = cell.nodeRoomThreshold;
                const nodePool =
                  threshold !== undefined
                    ? rewardPoolList[hashPosKey(posKey) % rewardPoolList.length]
                    : undefined;
                const nodeRewardUnlocked = threshold !== undefined && nodePower >= threshold;
                return (
                  <>
                    <GameTooltipBox>
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                        }}
                      >
                        <Typography
                          sx={{
                            fontSize: '200%',
                            fontWeight: 600,
                          }}
                        >
                          {t('Shard Node')}
                        </Typography>
                        <TooltipLine
                          sx={{
                            mt: 1,
                          }}
                        >
                          {t(
                            "A fixed point in the shard's structure. All qither that flows through here counts toward soul shard progression on a successful delve.",
                          )}
                        </TooltipLine>
                        {threshold !== undefined && nodePool && (
                          <>
                            <Divider sx={{ my: 1 }} />
                            <Typography>{t('Delve Remnant')}</Typography>
                            <TooltipLine
                              sx={{
                                ml: 1,
                              }}
                            >
                              {parseTooltipLine(
                                nodeRewardUnlocked
                                  ? t('<good>✓ Grants a <name>{pool}</name> remnant.</good>', {
                                      pool: t(nodePool.displayName),
                                    })
                                  : t(
                                      '<bad>✗ Grants a <name>{pool}</name> remnant with <num>{n}</num> or more qither.</bad>',
                                      {
                                        pool: t(nodePool.displayName),
                                        n: threshold,
                                      },
                                    ),
                              )}
                            </TooltipLine>
                          </>
                        )}
                      </Box>
                    </GameTooltipBox>
                  </>
                );
              }}
            >
              {component}
            </GameTooltip>
          );
        }

        if (isSource) {
          const currentPower = sourcePower;
          const glowSize = tileSize * 1.8;
          const glowOffset = (glowSize - tileSize) / 2;
          const tileLeft = (x + midX) * tileSize + xStart;
          const tileTop = (y + midY) * tileSize + yStart;

          const sourceInner = (
            <Box
              role="button"
              tabIndex={0}
              aria-label={t('Source')}
              data-controller-default="true"
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onSourceClick(e.clientX, e.clientY);
              }}
              style={{
                left: tileLeft,
                top: tileTop,
                width: inlineDimension(tileSize),
                height: inlineDimension(tileSize),
              }}
              sx={{
                position: 'absolute',
                pointerEvents: 'auto',
                zIndex: 10,
                overflow: 'visible',
                cursor: 'pointer',
              }}
            >
              <Box
                style={{
                  left: -glowOffset,
                  top: -glowOffset,
                  width: inlineDimension(glowSize),
                  height: inlineDimension(glowSize),
                }}
                sx={{
                  position: 'absolute',
                  pointerEvents: 'none',
                  zIndex: 0,
                }}
              >
                <DelveSourceGlow size={glowSize} />
              </Box>
              <Box
                sx={{
                  position: 'relative',
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '4px',
                  zIndex: 1,
                }}
              >
                <Box
                  component="img"
                  src={cell.icon}
                  style={{
                    opacity: currentPower > 0 ? 1 : 0.35,
                    filter: currentPower > 0 ? undefined : 'grayscale(0.8)',
                  }}
                  sx={{
                    width: '70%',
                    height: '70%',
                    objectFit: 'contain',
                  }}
                />
              </Box>
              <Typography
                sx={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  fontSize: '130%',
                  fontFamily: 'fancyFont',
                  lineHeight: 1,
                  pointerEvents: 'none',
                  zIndex: 30,
                }}
                style={{
                  color: currentPower > 0 ? 'white' : 'rgba(255,80,80,0.9)',
                  textShadow:
                    currentPower > 0
                      ? '0 0 4px cyan, 0 0 8px cyan, -1px 1px 0 black, 1px 1px 0 black, 1px -1px 0 black, -1px -1px 0 black'
                      : '0 0 4px rgba(255,60,60,0.6), -1px 1px 0 black, 1px 1px 0 black, 1px -1px 0 black, -1px -1px 0 black',
                }}
              >
                {currentPower}
              </Typography>
            </Box>
          );

          return (
            <GameTooltip
              key={`fixed-${posKey}`}
              provider={() => (
                <GameTooltipBox>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: '200%',
                        fontWeight: 600,
                      }}
                    >
                      {t('Qither Source')}
                    </Typography>
                    {currentPower > 0 ? (
                      <>
                        <TooltipLine
                          sx={{
                            mt: 1,
                          }}
                        >
                          {parseTooltipLine(
                            t('Power: <num>{power}</num>', {
                              power: currentPower,
                            }),
                          )}
                        </TooltipLine>
                        <TooltipLine
                          sx={{
                            mt: 1,
                          }}
                        >
                          {t('Click to swap the inserted source. Consumed on a successful delve.')}
                        </TooltipLine>
                      </>
                    ) : (
                      <TooltipLine
                        sx={{
                          mt: 1,
                        }}
                      >
                        {t('Empty. Click to insert a carried qither source.')}
                      </TooltipLine>
                    )}
                  </Box>
                </GameTooltipBox>
              )}
            >
              {sourceInner}
            </GameTooltip>
          );
        }

        // Routing fixed cell
        return (
          <Box
            key={`fixed-${posKey}`}
            style={{
              left: (x + midX) * tileSize + xStart,
              top: (y + midY) * tileSize + yStart,
              width: inlineDimension(tileSize),
              height: inlineDimension(tileSize),
            }}
            sx={{
              position: 'absolute',
              pointerEvents: 'none',
              zIndex: 10,
            }}
          >
            <Box
              sx={{
                position: 'relative',
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '4px',
              }}
            >
              <Box
                component="img"
                src={cell.icon}
                style={{
                  opacity: isActivated || isSource ? 1 : 0.4,
                }}
                sx={{
                  width: '70%',
                  height: '70%',
                  objectFit: 'contain',
                }}
              />
            </Box>
          </Box>
        );
      })}
    </>
  );
};
